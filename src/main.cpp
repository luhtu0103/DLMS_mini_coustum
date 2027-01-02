/*
 * DLMS Mini - ESP32-S3-N16R8 Firmware FINAL-39
 * 100% Synced with index.html Final V20
 * Fitur: Signal Gen, NVS Save/Load, Compressor, Delay, Global Bypass, FFT, BLE Stabil
 */

#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLESecurity.h>
#include <BLE2902.h>
#include "driver/i2s_std.h"
#include "esp_timer.h"
#include <math.h>
#include "esp_dsp.h"
#include "esp_heap_caps.h"
#include <Preferences.h>
#include "nvs_flash.h"
#include "nvs.h"
#include "esp_partition.h"
#include "freertos/FreeRTOS.h"
#include "freertos/semphr.h"

#define SERVICE_UUID           "0000ffe0-0000-1000-8000-00805f9b34fb"
#define CHARACTERISTIC_UUID    "0000ffe1-0000-1000-8000-00805f9b34fb"

#define I2S0_BCK  4
#define I2S0_WS   5
#define I2S0_DIN  6
#define I2S0_DOUT 7
#define I2S0_MCLK 18   // ke pin SCK modul PCM1808 (wajib: PCM1808 butuh clock 12,288 MHz)
#define I2S1_BCK  15
#define I2S1_WS   16
#define I2S1_DOUT 17

i2s_chan_handle_t rx_handle = NULL;
i2s_chan_handle_t tx0_handle = NULL;
i2s_chan_handle_t tx1_handle = NULL;

#define SAMPLE_RATE 48000.0f
#define FFT_SIZE 1024
#define MAX_DELAY_SAMPLES 4801   // 100 ms @ 48 kHz (+1 untuk posisi tulis)
#define BLOCK_FRAMES 240         // blok olah 5 ms (dulu 10,7 ms)
#define DMA_DESC_NUM 6           // antrean DMA; 4 terlalu kecil (suara bisa kretek)
#define LIM_LOOK 48              // limiter melihat ~1 ms ke depan

typedef struct {
  float b0, b1, b2, a1, a2;
  float x1, x2, y1, y2;
} biquad_t;

#define FIRST_BOOT_MASTER_DB -40.0f   // master volume awal kalau belum ada setelan tersimpan
// Crossover: 12 = 1 tahap, 24 = 2 tahap (LR4), 36 = 3 tahap (LR6), 48 = 4 tahap (LR8)
#define XO_MAX 4
typedef struct {
  float c[XO_MAX][5]; int n;        // koefisien (ditulis saat setelan berubah)
  float sn[XO_MAX][5]; int sn_n;    // salinan per blok
  float st[XO_MAX][4];              // state (x1,x2,y1,y2) tiap tahap
} Xover;

// Kode pengolah suara ditaruh di IRAM (RAM cepat) supaya tidak menunggu flash.
// Fungsi kecil dipaksa menyatu (inline) ke pemanggilnya yang ada di IRAM.
#define HOT static inline __attribute__((always_inline))

#define PEQ_N 7   // jumlah band PEQ per output

typedef struct {
  bool hpf_on; int hpf_slope; float hpf_freq;
  bool lpf_on; int lpf_slope; float lpf_freq;
  float peq_freq[PEQ_N]; float peq_gain[PEQ_N]; float peq_q[PEQ_N];
  uint8_t peq_type[PEQ_N];   // 0 peaking, 1 low shelf, 2 high shelf, 3 notch
  float gain_db; float gain_linear; float delay_ms; bool is_mute; bool phase_180;
  int routing; bool limiter_on; float limiter_thresh; float limiter_linear;
  bool comp_on; float comp_thresh; float comp_ratio;
  float comp_attack_coeff; float comp_release_coeff; float comp_envelope;
  Xover hp; Xover lp; biquad_t peq[PEQ_N];
  float sn_peq[PEQ_N][5];   // salinan koefisien per blok (tanpa lock per sampel)
  float comp_level;               // detektor level kompresor
  bool gate_on; float gate_thresh; float gate_atk_coeff, gate_rel_coeff;   // noise gate
  float gate_level, gate_gain, gate_thr_lin, gate_thr_cached; bool gate_open;
  float comp_thr_lin, comp_thr_cached; // cache ambang linear (hemat log10f)
  bool ds_on; float ds_freq, ds_thresh, ds_amt;          // de-esser: frekuensi (Hz), ambang (dB), reduksi maks (dB)
  float ds_c[5], sn_ds[5], ds_st[4];                     // filter band-pass pendeteksi (koefisien, salinan blok, state)
  float ds_env, ds_gr, ds_thr_lin, ds_thr_cached;        // detektor, reduksi halus (dB), cache ambang linear
} OutputChannel;

OutputChannel out1, out2, out3, out4;

typedef struct {
  float gain_db; bool is_mute;
  float peq_freq; float peq_gain; float gain_linear;
  biquad_t peq;
} InputChannel;

InputChannel inL, inR;

// Noise gate input: satu gerbang untuk kanal L+R (dideteksi dari yang terkeras), berlaku ke semua OUT.
typedef struct {
  bool on; float thresh; float atk_c, rel_c;
  float level, gain, thr_lin, thr_cached; bool open, prev_on;
} InputGate;
InputGate ing = {false, -60.0f, 0.9f, 0.99f, 0.0f, 1.0f, 0.0f, 0.0f, true, false};
float master_volume = 0.0f;
float master_linear_cached = 1.0f;
portMUX_TYPE dspCoeffMux = portMUX_INITIALIZER_UNLOCKED;
bool global_bypass = false;
Preferences preferences;
SemaphoreHandle_t g_nvsMux = NULL;   // satu pemakai NVS pada satu waktu (tombol, BLE, boot)
struct NvsLock {
  NvsLock()  { if (g_nvsMux) xSemaphoreTakeRecursive(g_nvsMux, portMAX_DELAY); }
  ~NvsLock() { if (g_nvsMux) xSemaphoreGiveRecursive(g_nvsMux); }
};

// Penyimpanan preset di partisi NVS khusus "nvs_pre" (64 KB) supaya tidak berebut ruang dengan simpanan utama (NVS bawaan hanya 20 KB).
// Kalau partisi khusus tidak ada (tabel partisi lama), otomatis memakai NVS bawaan.
static const char *g_prePart = "nvs";
struct PreStore {
  nvs_handle_t h = 0; bool opened = false, rw = false;
  bool begin(const char *ns, bool ro) { rw = !ro; opened = (nvs_open_from_partition(g_prePart, ns, ro ? NVS_READONLY : NVS_READWRITE, &h) == ESP_OK); return opened; }
  void end() { if (!opened) return; if (rw) nvs_commit(h); nvs_close(h); opened = false; }
  uint8_t getUChar(const char *k, uint8_t def) { uint8_t v; return nvs_get_u8(h, k, &v) == ESP_OK ? v : def; }
  size_t putUChar(const char *k, uint8_t v) { return nvs_set_u8(h, k, v) == ESP_OK ? 1 : 0; }
  size_t getBytesLength(const char *k) { size_t l = 0; return nvs_get_blob(h, k, nullptr, &l) == ESP_OK ? l : 0; }
  size_t getBytes(const char *k, void *buf, size_t len) { size_t l = len; return nvs_get_blob(h, k, buf, &l) == ESP_OK ? l : 0; }
  size_t putBytes(const char *k, const void *buf, size_t len) { return nvs_set_blob(h, k, buf, len) == ESP_OK ? len : 0; }
};
static PreStore preStore;
static void preStoreInit() {
  if (esp_partition_find_first(ESP_PARTITION_TYPE_DATA, ESP_PARTITION_SUBTYPE_DATA_NVS, "nvs_pre") != nullptr) {
    esp_err_t e = nvs_flash_init_partition("nvs_pre");
    if (e == ESP_ERR_NVS_NO_FREE_PAGES || e == ESP_ERR_NVS_NEW_VERSION_FOUND) { nvs_flash_erase_partition("nvs_pre"); e = nvs_flash_init_partition("nvs_pre"); }
    if (e == ESP_OK) g_prePart = "nvs_pre";
  }
}


float delay_line[4][MAX_DELAY_SAMPLES];
int delay_write_pos[4] = {0, 0, 0, 0};

volatile int gen_type = 0;
float gen_freq = 1000.0;
volatile float gen_level_db = -12.0f;
volatile float gen_level_linear = 0.25118864f;
float gen_phase = 0.0;
float pink_b0=0, pink_b1=0, pink_b2=0, pink_b3=0, pink_b4=0, pink_b5=0, pink_b6=0;

bool deviceConnected = false;
volatile uint8_t g_specOut = 0;   // spektrum halus: 0 = mati, 1..4 = OUT yang dikirim ke aplikasi
// ---- Tombol fisik & preset di ESP32 (FINAL-28) ----
#define EV_STATE   0x01   // kirim ulang seluruh state ke aplikasi
#define EV_MV      0x02   // master volume berubah
#define EV_HM      0x04   // status mute-semua (tombol POWER) berubah
#define EV_BY      0x08   // bypass berubah
#define EV_PS      0x10   // preset aktif berubah
#define EV_SAVED   0x20   // simpan berhasil
#define EV_SAVEERR 0x40   // simpan gagal
#define EV_PEMPTY  0x80   // preset kosong
#define EV_PSAVED  0x100  // preset tersimpan ke slot
#define EV_PMAP    0x200  // kirim peta slot preset terisi
volatile int g_presetMap = 0;
volatile int g_peekReq = 0;   // slot preset yang diminta aplikasi untuk dibaca (tanpa dipanggil)
volatile uint32_t g_ev = 0;
#define EVSET(x) __atomic_fetch_or(&g_ev, (uint32_t)(x), __ATOMIC_SEQ_CST)
volatile bool g_hwMute = false;            // mute semua OUT dari tombol POWER (tidak disimpan ke NVS)
volatile int g_activePreset = 0;           // 0 = belum ada, 1..4
volatile bool g_stateRequested = false;    // permintaan GET_STATE (dilayani di bleTxTask)
volatile bool g_settingsDirty = false;     // ada perubahan yang belum disimpan ke NVS
volatile uint32_t g_lastChangeMs = 0;
volatile float g_duckTarget = 1.0f;        // pengali senyap sementara (1 = normal, 0 = senyap); dipakai saat tulis flash / ganti preset
volatile uint32_t g_duckDeadline = 0;      // batas aman: jika lupa dibuka, otomatis normal lagi
volatile bool g_unsaved = false;           // ada perubahan yang belum disimpan (SIMPAN atau preset)
#define EV_DT      0x400  // status "belum disimpan" berubah
static inline void markSaved() { if (g_unsaved) { g_unsaved = false; EVSET(EV_DT); } }
static inline void markUnsaved() { if (!g_unsaved) { g_unsaved = true; EVSET(EV_DT); } }
// Senyapkan keluaran dengan fade halus, lalu kembalikan saat objek ini selesai.
// Dipakai di sekitar penulisan flash dan penerapan preset supaya tidak terdengar "klepet".
struct DuckGuard {
  DuckGuard() { g_duckDeadline = millis() + 700; g_duckTarget = 0.0f; vTaskDelay(pdMS_TO_TICKS(40)); }
  ~DuckGuard() { g_duckTarget = 1.0f; }
};
BLECharacteristic *g_levelChar = nullptr;
float *fft_buffer = NULL;
float *window = NULL;
float *fft_input = NULL;
volatile int spectrum[7] = {0,0,0,0,0,0,0};
volatile int g_levelL = 0, g_levelR = 0;
volatile int g_cpuAvg = 0, g_cpuPeak = 0;   // beban tugas audio (% dari waktu satu blok), diperbarui tiap ~0,5 detik
volatile int g_levelOut1 = 0, g_levelOut2 = 0, g_levelOut3 = 0, g_levelOut4 = 0;
volatile uint32_t g_clipUntil[4] = {0, 0, 0, 0};   // LED sinyal: OUT dianggap 'hampir clip' sampai waktu ini (ms)
volatile int osc_buffer[50] = {0};
volatile int osc_buffer_out1[50] = {0};
volatile int osc_buffer_out2[50] = {0};
volatile int osc_buffer_out3[50] = {0};
volatile int osc_buffer_out4[50] = {0};
int fft_sample_count = 0;
// Spektrum dihitung oleh analysisTask (core 0). Tugas audio hanya mengisi buffer lalu memberi tanda.
static volatile bool g_anBusy = false;
static TaskHandle_t g_anTask = NULL;
// --- Diagnostik I2S input (dicetak tiap detik di loop) ---
// Split-slot diagnostics: peak magnitude of signed upper/lower 16-bit halves, even/odd I2S slots.

// ==========================================
// FUNGSI FILTER & DSP
// ==========================================
void publishBiquadCoefficients(biquad_t *dst, const biquad_t *src) {
  portENTER_CRITICAL(&dspCoeffMux);
  dst->b0=src->b0; dst->b1=src->b1; dst->b2=src->b2; dst->a1=src->a1; dst->a2=src->a2;
  portEXIT_CRITICAL(&dspCoeffMux);
}
void calcBiquadPEQ(biquad_t *f, float freq, float gain_db, float Q) {
  if(freq<20.0f)freq=20.0f; if(freq>20000.0f)freq=20000.0f;
  const float A=powf(10.0f,gain_db/40.0f), w0=2.0f*(float)M_PI*freq/SAMPLE_RATE, alpha=sinf(w0)/(2.0f*Q), cw=cosf(w0), a0=1.0f+alpha/A;
  biquad_t n={}; n.b0=(1.0f+alpha*A)/a0; n.b1=(-2.0f*cw)/a0; n.b2=(1.0f-alpha*A)/a0; n.a1=(-2.0f*cw)/a0; n.a2=(1.0f-alpha/A)/a0;
  publishBiquadCoefficients(f,&n);
}

// Band PEQ dengan jenis: 0 peaking, 1 low shelf, 2 high shelf, 3 notch (rumus RBJ)
void calcBiquadPEQT(biquad_t *f, int type, float freq, float gain_db, float Q) {
  if (type == 0 || type > 3) { calcBiquadPEQ(f, freq, gain_db, Q); return; }
  if(freq<20.0f)freq=20.0f; if(freq>20000.0f)freq=20000.0f;
  const float w0=2.0f*(float)M_PI*freq/SAMPLE_RATE, cw=cosf(w0), sw=sinf(w0), alpha=sw/(2.0f*Q);
  biquad_t n={}; float b0,b1,b2,a0,a1,a2;
  if (type == 3) {
    b0=1.0f; b1=-2.0f*cw; b2=1.0f; a0=1.0f+alpha; a1=-2.0f*cw; a2=1.0f-alpha;
  } else {
    const float A=powf(10.0f,gain_db/40.0f), t=2.0f*sqrtf(A)*alpha;
    if (type == 1) {
      b0=A*((A+1.0f)-(A-1.0f)*cw+t); b1=2.0f*A*((A-1.0f)-(A+1.0f)*cw); b2=A*((A+1.0f)-(A-1.0f)*cw-t);
      a0=(A+1.0f)+(A-1.0f)*cw+t; a1=-2.0f*((A-1.0f)+(A+1.0f)*cw); a2=(A+1.0f)+(A-1.0f)*cw-t;
    } else {
      b0=A*((A+1.0f)+(A-1.0f)*cw+t); b1=-2.0f*A*((A-1.0f)+(A+1.0f)*cw); b2=A*((A+1.0f)+(A-1.0f)*cw-t);
      a0=(A+1.0f)-(A-1.0f)*cw+t; a1=2.0f*((A-1.0f)-(A+1.0f)*cw); a2=(A+1.0f)-(A-1.0f)*cw-t;
    }
  }
  n.b0=b0/a0; n.b1=b1/a0; n.b2=b2/a0; n.a1=a1/a0; n.a2=a2/a0;
  publishBiquadCoefficients(f,&n);
}

static int xoSlope(int s) { return (s == 12 || s == 36 || s == 48) ? s : 24; }
static void calcXover(Xover *x, bool highpass, float freq, int slope) {
  // Q tiap tahap (Linkwitz-Riley untuk 24/36/48; 12 dB tetap seperti versi lama)
  static const float Q12[1] = {0.7071f}, Q24[2] = {0.7071f, 0.7071f}, Q36[3] = {0.5f, 1.0f, 1.0f},
                     Q48[4] = {0.5412f, 1.3066f, 0.5412f, 1.3066f};
  const float *q = slope == 12 ? Q12 : slope == 36 ? Q36 : slope == 48 ? Q48 : Q24;
  const int n = xoSlope(slope) / 12;
  if (freq < 20.0f) freq = 20.0f; if (freq > 20000.0f) freq = 20000.0f;
  const float w0 = 2.0f * (float)M_PI * freq / SAMPLE_RATE, cw = cosf(w0), sw = sinf(w0);
  float c[XO_MAX][5];
  for (int i = 0; i < n; ++i) {
    const float alpha = sw / (2.0f * q[i]), a0 = 1.0f + alpha;
    const float b1 = highpass ? -(1.0f + cw) : (1.0f - cw);
    c[i][0] = c[i][2] = fabsf(b1) * 0.5f / a0; c[i][1] = b1 / a0;
    c[i][3] = (-2.0f * cw) / a0; c[i][4] = (1.0f - alpha) / a0;
  }
  portENTER_CRITICAL(&dspCoeffMux);
  memcpy(x->c, c, n * sizeof(c[0])); x->n = n;
  portEXIT_CRITICAL(&dspCoeffMux);
}
static void updateXover(OutputChannel *o) {
  calcXover(&o->hp, true, o->hpf_freq, o->hpf_slope);
  calcXover(&o->lp, false, o->lpf_freq, o->lpf_slope);
}

HOT float processBiquad(float input, biquad_t *f) {
  float b0,b1,b2,a1,a2;
  portENTER_CRITICAL(&dspCoeffMux); b0=f->b0; b1=f->b1; b2=f->b2; a1=f->a1; a2=f->a2; portEXIT_CRITICAL(&dspCoeffMux);
  float y = (b0 * input) + (b1 * f->x1) + (b2 * f->x2) - (a1 * f->y1) - (a2 * f->y2);
  f->x2 = f->x1; f->x1 = input; f->y2 = f->y1; f->y1 = y; 
  return y;
}

// Biquad dengan koefisien dari 'f' tetapi state sendiri (untuk tahap ke-2 filter 24 dB).
float processBiquadSt(float input, biquad_t *f, float *st) {
  float b0,b1,b2,a1,a2;
  portENTER_CRITICAL(&dspCoeffMux); b0=f->b0; b1=f->b1; b2=f->b2; a1=f->a1; a2=f->a2; portEXIT_CRITICAL(&dspCoeffMux);
  float y = (b0 * input) + (b1 * st[0]) + (b2 * st[1]) - (a1 * st[2]) - (a2 * st[3]);
  st[1] = st[0]; st[0] = input; st[3] = st[2]; st[2] = y;
  return y;
}

// De-esser: band-pass (RBJ, puncak 0 dB, Q 1.4) di frekuensi desis. Dipakai sebagai pendeteksi sekaligus pemisah pita.
void calcDeEss(OutputChannel *o) {
  float f = o->ds_freq; if (f < 2000.0f) f = 2000.0f; if (f > 12000.0f) f = 12000.0f;
  const float w0 = 2.0f*(float)M_PI*f/SAMPLE_RATE, al = sinf(w0)/(2.0f*1.4f), cw = cosf(w0), a0 = 1.0f + al;
  float c[5] = { al/a0, 0.0f, -al/a0, (-2.0f*cw)/a0, (1.0f-al)/a0 };
  portENTER_CRITICAL(&dspCoeffMux);
  for (int i = 0; i < 5; ++i) o->ds_c[i] = c[i];
  portEXIT_CRITICAL(&dspCoeffMux);
}
// Salin koefisien sekali per blok (satu critical section) -> proses per sampel tanpa lock.
void IRAM_ATTR snapshotCoeffs(OutputChannel *o) {
  portENTER_CRITICAL(&dspCoeffMux);
  memcpy(o->hp.sn, o->hp.c, sizeof(o->hp.c)); o->hp.sn_n = o->hp.n;
  memcpy(o->lp.sn, o->lp.c, sizeof(o->lp.c)); o->lp.sn_n = o->lp.n;
  for (int j = 0; j < PEQ_N; ++j) {
    const biquad_t *q = &o->peq[j];
    o->sn_peq[j][0]=q->b0; o->sn_peq[j][1]=q->b1; o->sn_peq[j][2]=q->b2; o->sn_peq[j][3]=q->a1; o->sn_peq[j][4]=q->a2;
  }
  for (int i = 0; i < 5; ++i) o->sn_ds[i] = o->ds_c[i];
  portEXIT_CRITICAL(&dspCoeffMux);
}
HOT float bqC(float x, const float *c, biquad_t *f) {
  float y = c[0]*x + c[1]*f->x1 + c[2]*f->x2 - c[3]*f->y1 - c[4]*f->y2;
  f->x2 = f->x1; f->x1 = x; f->y2 = f->y1; f->y1 = y;
  return y;
}
HOT float bqStC(float x, const float *c, float *st) {
  float y = c[0]*x + c[1]*st[0] + c[2]*st[1] - c[3]*st[2] - c[4]*st[3];
  st[1] = st[0]; st[0] = x; st[3] = st[2]; st[2] = y;
  return y;
}

HOT float xoverRun(float x, Xover *f) {
  for (int i = 0; i < f->sn_n; ++i) x = bqStC(x, f->sn[i], f->st[i]);
  return x;
}

// Noise gate: di bawah ambang suara ditutup (dengan fade halus, tanpa klik); histeresis 3 dB.
HOT float processGate(float x, OutputChannel *o) {
  if (!o->gate_on) return x;
  const float a = fabsf(x);
  o->gate_level = (a > o->gate_level) ? a : o->gate_level * 0.9995f;
  if (o->gate_thr_lin <= 0.0f || o->gate_thresh != o->gate_thr_cached) {
    o->gate_thr_cached = o->gate_thresh;
    o->gate_thr_lin = powf(10.0f, o->gate_thresh / 20.0f);
  }
  if (!o->gate_open) { if (o->gate_level > o->gate_thr_lin) o->gate_open = true; }
  else if (o->gate_level < o->gate_thr_lin * 0.708f) o->gate_open = false;
  const float tgt = o->gate_open ? 1.0f : 0.0f;
  const float c = (tgt > o->gate_gain) ? o->gate_atk_coeff : o->gate_rel_coeff;
  o->gate_gain = c * o->gate_gain + (1.0f - c) * tgt;
  return x * o->gate_gain;
}

HOT void processInputGate(float &l, float &r) {
  if (!ing.on) { ing.prev_on = false; return; }
  const float a = fmaxf(fabsf(l), fabsf(r));
  if (!ing.prev_on) { ing.prev_on = true; ing.gain = 1.0f; ing.open = true; ing.level = a; }
  ing.level = (a > ing.level) ? a : ing.level * 0.9995f;
  if (ing.thr_lin <= 0.0f || ing.thresh != ing.thr_cached) {
    ing.thr_cached = ing.thresh;
    ing.thr_lin = powf(10.0f, ing.thresh / 20.0f);
  }
  if (!ing.open) { if (ing.level > ing.thr_lin) ing.open = true; }
  else if (ing.level < ing.thr_lin * 0.708f) ing.open = false;
  const float tgt = ing.open ? 1.0f : 0.0f;
  const float c = (tgt > ing.gain) ? ing.atk_c : ing.rel_c;
  ing.gain = c * ing.gain + (1.0f - c) * tgt;
  l *= ing.gain; r *= ing.gain;
}

HOT float processCompressor(float input, OutputChannel *out) {
  if (!out->comp_on) return input;
  // Detektor puncak: naik instan, turun pelan (~40 ms) supaya penguatan tidak
  // berubah di frekuensi audio (penyebab distorsi/kresek).
  const float a = fabsf(input);
  out->comp_level = (a > out->comp_level) ? a : out->comp_level * 0.9995f;
  if (out->comp_thr_lin <= 0.0f || out->comp_thresh != out->comp_thr_cached) {
    out->comp_thr_cached = out->comp_thresh;
    out->comp_thr_lin = powf(10.0f, out->comp_thresh / 20.0f);
  }
  float gr_db = 0.0f;
  if (out->comp_level > out->comp_thr_lin) {   // log10f hanya dihitung saat di atas ambang
    const float input_db = 20.0f * log10f(out->comp_level + 1e-6f);
    gr_db = (input_db - out->comp_thresh) * (1.0f - (1.0f / out->comp_ratio));
  }
  float coeff = (gr_db > out->comp_envelope) ? out->comp_attack_coeff : out->comp_release_coeff;
  out->comp_envelope = coeff * out->comp_envelope + (1.0f - coeff) * gr_db;
  if (out->comp_envelope < 0.01f) return input;   // reduksi < 0,01 dB: lewati expf
  return input * expf(-out->comp_envelope * 0.11512925465f);
}

// De-esser (pemisah pita): ukur desis lewat band-pass, kurangi HANYA pita itu saat melewati ambang.
HOT float processDeEss(float x, OutputChannel *out) {
  const float s = bqStC(x, out->sn_ds, out->ds_st);
  const float a = fabsf(s);
  out->ds_env = (a > out->ds_env) ? a : out->ds_env * 0.998f;      // naik instan, turun ~10 ms
  if (out->ds_thr_lin <= 0.0f || out->ds_thresh != out->ds_thr_cached) {
    out->ds_thr_cached = out->ds_thresh;
    out->ds_thr_lin = powf(10.0f, out->ds_thresh / 20.0f);
  }
  float gr = 0.0f;
  if (out->ds_env > out->ds_thr_lin) {                              // log10f hanya di atas ambang
    gr = (20.0f * log10f(out->ds_env + 1e-6f) - out->ds_thresh) * 0.75f;   // rasio 4:1
    if (gr > out->ds_amt) gr = out->ds_amt;
  }
  out->ds_gr = (gr > out->ds_gr) ? 0.95f * out->ds_gr + 0.05f * gr : 0.999f * out->ds_gr + 0.001f * gr;
  if (out->ds_gr < 0.01f) return x;
  return x - (1.0f - expf(-out->ds_gr * 0.11512925465f)) * s;
}

// Tahap PEQ: kalau gain 0 dB filter bersifat identitas, lewati hitungan (hemat CPU)
// dan jaga state tetap mengikuti sinyal supaya tidak ada lonjakan saat gain dinaikkan.
HOT float peqStage(float x, biquad_t *f, float gain_db) {
  if (gain_db == 0.0f) { f->x1 = f->x2 = f->y1 = f->y2 = x; return x; }
  return processBiquad(x, f);
}
HOT float peqStageC(float x, biquad_t *f, const float *c, float gain_db) {
  if (gain_db == 0.0f) { f->x1 = f->x2 = f->y1 = f->y2 = x; return x; }
  return bqC(x, c, f);
}

// Limiter dengan look-ahead: gain sudah turun SEBELUM puncak tiba, jadi tidak ada lompatan mendadak.
// Keluaran selalu tertunda LIM_LOOK-1 sampel (limiter nyala atau mati) supaya semua OUT tetap sejajar.
#define LIM_ONE 16777216   // gain 1,0 dalam bilangan bulat (jumlah berjalan tidak bergeser)
typedef struct {
  float x[LIM_LOOK];                                   // sinyal yang ditunda
  float dqv[LIM_LOOK]; uint32_t dqn[LIM_LOOK];         // antrean nilai minimum
  int head, count, pos;
  int32_t avg[LIM_LOOK], sum;
  uint32_t n; float rel; bool ready;
} Limiter;
static Limiter limiters[4];

HOT float limiterStep(Limiter &m, float in, bool on, float lim) {
  if (!m.ready) { m.ready = true; m.rel = 1.0f; for (int i = 0; i < LIM_LOOK; ++i) m.avg[i] = LIM_ONE; m.sum = LIM_ONE * LIM_LOOK; }
  const float a = fabsf(in);
  const float need = (on && a > lim) ? lim / a : 1.0f;
  // Jalur cepat: tidak ada yang perlu dibatasi -> cukup tunda sinyalnya.
  if (need >= 1.0f && m.rel >= 1.0f && m.sum == LIM_ONE * LIM_LOOK) {
    m.count = 0; m.n++;
    m.x[m.pos] = in;
    if (++m.pos >= LIM_LOOK) m.pos = 0;
    return m.x[m.pos];
  }
  while (m.count && m.dqv[(m.head + m.count - 1) % LIM_LOOK] >= need) m.count--;
  if (m.count && m.n - m.dqn[m.head] >= LIM_LOOK) { m.head = (m.head + 1) % LIM_LOOK; m.count--; }
  { const int t = (m.head + m.count) % LIM_LOOK; m.dqv[t] = need; m.dqn[t] = m.n; m.count++; }
  m.n++;
  const float low = m.dqv[m.head];                     // gain terkecil dalam jendela
  m.rel += (1.0f - m.rel) * 0.0004f;                   // lepas pelan (~50 ms)
  if (low < m.rel) m.rel = low;
  if (m.rel > 0.999f && low >= 1.0f) m.rel = 1.0f;
  const int32_t q = (int32_t)(m.rel * (float)LIM_ONE);
  m.sum += q - m.avg[m.pos]; m.avg[m.pos] = q;         // rata-rata = serangan halus
  m.x[m.pos] = in;
  m.pos = (m.pos + 1) % LIM_LOOK;
  static const float kInv = 1.0f / ((float)LIM_ONE * LIM_LOOK);   // kali, bukan bagi (bagi float lambat di ESP32-S3)
  return m.x[m.pos] * ((float)m.sum * kInv);
}

// Geser nilai gain sedikit demi sedikit tiap sampel (~10 ms) supaya tidak "kretek" saat diubah.
HOT float glide(float &cur, float target) {
  cur += (target - cur) * 0.002f;
  if (fabsf(target - cur) < 0.0002f) cur = target;
  return cur;
}
static float smGain[4], smOut[4];   // gain OUT dan mute/fase yang sudah dihaluskan (mulai 0 = fade-in saat menyala)

float IRAM_ATTR __attribute__((noinline)) processOutputChannel(OutputChannel *out, float sigL, float sigR, float master_linear, int ch_idx) {
  // Routing NONE must be silent, including filter and delay-line tails.
  if (out->routing == 3) return 0.0f;
  float o = 0;
  if (out->routing == 0) o = sigL;
  else if (out->routing == 1) o = sigR;
  else if (out->routing == 2) o = (sigL + sigR) * 0.5f;
  else o = 0.0f; // routing 3 = none/silence
  
  o *= glide(smGain[ch_idx], out->gain_linear);
  
  // BYPASS hanya mematikan PEQ, noise gate, dan kompresor. HPF, LPF, dan limiter TETAP aktif (pelindung speaker).
  {
    const bool fx = !global_bypass;
    const bool gateOn = fx && out->gate_on, compOn = fx && out->comp_on;
    // Saat filter/kompresor baru dinyalakan, isi state dengan nilai tunak agar tidak ada "krek".
    static bool prevComp[4], prevGate[4], prevDs[4];
    static int prevHp[4], prevLp[4];   // 0 = mati, selain itu slope yang sedang dipakai
    const int hpNow = out->hpf_on ? out->hpf_slope : 0, lpNow = out->lpf_on ? out->lpf_slope : 0;
    if (hpNow && hpNow != prevHp[ch_idx]) {       // baru dinyalakan / slope diganti
      memset(out->hp.st, 0, sizeof(out->hp.st));
      out->hp.st[0][0] = out->hp.st[0][1] = o;
    }
    if (lpNow && lpNow != prevLp[ch_idx]) {
      for (int k = 0; k < XO_MAX; ++k) for (int m = 0; m < 4; ++m) out->lp.st[k][m] = o;
    }
    if (compOn && !prevComp[ch_idx]) { out->comp_envelope = 0.0f; out->comp_level = fabsf(o); }
    if (gateOn && !prevGate[ch_idx]) { out->gate_gain = 1.0f; out->gate_open = true; out->gate_level = fabsf(o); }
    const bool dsOn = fx && out->ds_on;
    if (dsOn && !prevDs[ch_idx]) { memset(out->ds_st, 0, sizeof(out->ds_st)); out->ds_env = 0.0f; out->ds_gr = 0.0f; }
    prevDs[ch_idx] = dsOn;
    prevGate[ch_idx] = gateOn;
    prevHp[ch_idx] = hpNow; prevLp[ch_idx] = lpNow; prevComp[ch_idx] = compOn;

    if (out->hpf_on) o = xoverRun(o, &out->hp);
    if (out->lpf_on) o = xoverRun(o, &out->lp);
    for (int j = 0; j < PEQ_N; ++j) o = peqStageC(o, &out->peq[j], out->sn_peq[j], !fx ? 0.0f : (out->peq_type[j] == 3 ? 1.0f : out->peq_gain[j]));
    if (fx) { o = processGate(o, out); o = processCompressor(o, out); if (dsOn) o = processDeEss(o, out); }
  }
  
  o = limiterStep(limiters[ch_idx], o, out->limiter_on, out->limiter_linear);

  // Delay maks 100 ms. Buffer selalu terisi supaya tidak ada suara lama saat delay dinaikkan.
  {
    int &wp = delay_write_pos[ch_idx];
    delay_line[ch_idx][wp] = o;
    int delay_samples = (int)(out->delay_ms * 48.0f + 0.5f);
    if (delay_samples > MAX_DELAY_SAMPLES - 1) delay_samples = MAX_DELAY_SAMPLES - 1;
    if (delay_samples > 0) {
      int rp = wp - delay_samples; if (rp < 0) rp += MAX_DELAY_SAMPLES;
      o = delay_line[ch_idx][rp];
    }
    if (++wp >= MAX_DELAY_SAMPLES) wp = 0;
  }
  
  o *= glide(smOut[ch_idx], out->is_mute ? 0.0f : (out->phase_180 ? -1.0f : 1.0f));   // mute & fase juga halus
  o *= master_linear;
  return constrain(o, -4.0f, 4.0f);   // lewat 1,0 dibulatkan halus oleh softClip di tahap keluaran (bukan dipotong rata)
}

// ==========================================
// NVS SAVE / LOAD
// ==========================================
// Guard persisted floating-point values before they reach DSP calculations.
static float safeNvsFloat(float value, float fallback, float minValue, float maxValue) {
  if (!isfinite(value)) value = fallback;
  return fminf(maxValue, fmaxf(minValue, value));
}

bool saveToNVS() {
  NvsLock nvsLock;
  DuckGuard duck;
  if (!preferences.begin("dlms_v11", false)) {
    Serial.println("❌ NVS open for write failed");
    return false;
  }
  preferences.putFloat("m_vol", master_volume);
  preferences.putBool("bypass", global_bypass);
  for (int i = 1; i <= 4; i++) {
    OutputChannel *out = (i == 1) ? &out1 : (i == 2) ? &out2 : (i == 3) ? &out3 : &out4;
    String p = "o" + String(i) + "_";
    preferences.putBool((p + "mute").c_str(), out->is_mute);
    preferences.putBool((p + "phase").c_str(), out->phase_180);
    preferences.putFloat((p + "gain").c_str(), out->gain_db);
    preferences.putFloat((p + "delay").c_str(), out->delay_ms);
    preferences.putInt((p + "routing").c_str(), out->routing);
    preferences.putBool((p + "lim_on").c_str(), out->limiter_on);
    preferences.putFloat((p + "lim_t").c_str(), out->limiter_thresh);
    preferences.putBool((p + "hpf_on").c_str(), out->hpf_on);
    preferences.putFloat((p + "hpf_f").c_str(), out->hpf_freq);
    preferences.putInt((p + "hpf_slope").c_str(), out->hpf_slope);
    preferences.putBool((p + "lpf_on").c_str(), out->lpf_on);
    preferences.putFloat((p + "lpf_f").c_str(), out->lpf_freq);
    preferences.putInt((p + "lpf_slope").c_str(), out->lpf_slope);
    { uint16_t pk = 0; for (int j = 0; j < PEQ_N; j++) pk |= (uint16_t)(out->peq_type[j] & 3) << (2 * j); preferences.putUShort((p + "pety").c_str(), pk); }
    for (int j = 0; j < PEQ_N; j++) {
      String k = String(j + 1);
      preferences.putFloat((p + "peqf" + k).c_str(), out->peq_freq[j]);
      preferences.putFloat((p + "pegg" + k).c_str(), out->peq_gain[j]);
      preferences.putFloat((p + "peqq" + k).c_str(), out->peq_q[j]);
    }
    preferences.putBool((p + "comp_on").c_str(), out->comp_on);
    preferences.putFloat((p + "comp_t").c_str(), out->comp_thresh);
    preferences.putFloat((p + "comp_r").c_str(), out->comp_ratio);
    preferences.putFloat((p + "comp_a").c_str(), out->comp_attack_coeff);
    preferences.putFloat((p + "comp_rel").c_str(), out->comp_release_coeff);
    preferences.putBool((p + "ds_on").c_str(), out->ds_on);
    preferences.putFloat((p + "ds_f").c_str(), out->ds_freq);
    preferences.putFloat((p + "ds_t").c_str(), out->ds_thresh);
    preferences.putFloat((p + "ds_a").c_str(), out->ds_amt);
    preferences.putBool((p + "gate_on").c_str(), out->gate_on);
    preferences.putFloat((p + "gate_t").c_str(), out->gate_thresh);
    preferences.putFloat((p + "gate_a").c_str(), out->gate_atk_coeff);
    preferences.putFloat((p + "gate_rel").c_str(), out->gate_rel_coeff);
  }
  preferences.putFloat("inL_gain", inL.gain_db);
  preferences.putBool("inL_mute", inL.is_mute);
  preferences.putFloat("inL_peqf", inL.peq_freq);
  preferences.putFloat("inL_peqg", inL.peq_gain);
  preferences.putFloat("inR_gain", inR.gain_db);
  preferences.putBool("inR_mute", inR.is_mute);
  preferences.putFloat("inR_peqf", inR.peq_freq);
  preferences.putFloat("inR_peqg", inR.peq_gain);
  preferences.putBool("ig_on", ing.on);
  preferences.putFloat("ig_t", ing.thresh);
  preferences.putFloat("ig_a", ing.atk_c);
  preferences.putFloat("ig_r", ing.rel_c);
  preferences.end();
  if (preStore.begin("dlms_pre", false)) { if (preStore.getUChar("fresh", 0) != 0) preStore.putUChar("fresh", 0); preStore.end(); }
  Serial.println("💾 Full DSP state saved to NVS");
  markSaved();
  return true;
}

bool loadFromNVS() {
  NvsLock nvsLock;
  if (!preferences.begin("dlms_v11", true)) {
    Serial.println("❌ NVS open for read failed");
    return false;
  }
  if (!preferences.isKey("m_vol")) {
    preferences.end();
    Serial.println("⚠️ No saved DSP state found in NVS");
    return false;
  }
  if (preferences.isKey("m_vol")) {
    master_volume = safeNvsFloat(preferences.getFloat("m_vol", 0.0f), 0.0f, -60.0f, 0.0f);
    master_linear_cached = powf(10.0f, master_volume / 20.0f);
    global_bypass = preferences.getBool("bypass", false);
    for (int i = 1; i <= 4; i++) {
      OutputChannel *out = (i == 1) ? &out1 : (i == 2) ? &out2 : (i == 3) ? &out3 : &out4;
      String p = "o" + String(i) + "_";
      out->is_mute = preferences.getBool((p + "mute").c_str(), out->is_mute);
      out->phase_180 = preferences.getBool((p + "phase").c_str(), out->phase_180);
      out->gain_db = safeNvsFloat(preferences.getFloat((p + "gain").c_str(), out->gain_db), out->gain_db, -60.0f, 12.0f);
      out->gain_linear = powf(10.0f, out->gain_db / 20.0f);
      out->delay_ms = safeNvsFloat(preferences.getFloat((p + "delay").c_str(), out->delay_ms), out->delay_ms, 0.0f, 100.0f);
      out->routing = constrain(preferences.getInt((p + "routing").c_str(), out->routing), 0, 3);
      out->limiter_on = preferences.getBool((p + "lim_on").c_str(), out->limiter_on);
      out->limiter_thresh = safeNvsFloat(preferences.getFloat((p + "lim_t").c_str(), out->limiter_thresh), out->limiter_thresh, -20.0f, 0.0f);
      out->limiter_linear = powf(10.0f, out->limiter_thresh / 20.0f);
      out->hpf_on = preferences.getBool((p + "hpf_on").c_str(), out->hpf_on);
      out->hpf_freq = safeNvsFloat(preferences.getFloat((p + "hpf_f").c_str(), out->hpf_freq), out->hpf_freq, 20.0f, 20000.0f);
      { int slope = preferences.getInt((p + "hpf_slope").c_str(), out->hpf_slope); out->hpf_slope = xoSlope(slope); }
      out->lpf_on = preferences.getBool((p + "lpf_on").c_str(), out->lpf_on);
      out->lpf_freq = safeNvsFloat(preferences.getFloat((p + "lpf_f").c_str(), out->lpf_freq), out->lpf_freq, 20.0f, 20000.0f);
      { int slope = preferences.getInt((p + "lpf_slope").c_str(), out->lpf_slope); out->lpf_slope = xoSlope(slope); }
      { uint16_t pk = preferences.getUShort((p + "pety").c_str(), 0); for (int j = 0; j < PEQ_N; j++) out->peq_type[j] = (pk >> (2 * j)) & 3; }
      for (int j = 0; j < PEQ_N; j++) {
        String k = String(j + 1);
        out->peq_freq[j] = safeNvsFloat(preferences.getFloat((p + "peqf" + k).c_str(), out->peq_freq[j]), out->peq_freq[j], 20.0f, 20000.0f);
        out->peq_gain[j] = safeNvsFloat(preferences.getFloat((p + "pegg" + k).c_str(), out->peq_gain[j]), out->peq_gain[j], -15.0f, 15.0f);
        out->peq_q[j] = safeNvsFloat(preferences.getFloat((p + "peqq" + k).c_str(), out->peq_q[j]), out->peq_q[j], 0.3f, 10.0f);
        calcBiquadPEQT(&out->peq[j], out->peq_type[j], out->peq_freq[j], out->peq_gain[j], out->peq_q[j]);
      }
      updateXover(out);
      out->comp_on = preferences.getBool((p + "comp_on").c_str(), out->comp_on);
      out->comp_thresh = safeNvsFloat(preferences.getFloat((p + "comp_t").c_str(), out->comp_thresh), out->comp_thresh, -60.0f, 0.0f);
      out->comp_ratio = safeNvsFloat(preferences.getFloat((p + "comp_r").c_str(), out->comp_ratio), out->comp_ratio, 1.0f, 20.0f);
      out->comp_attack_coeff = safeNvsFloat(preferences.getFloat((p + "comp_a").c_str(), out->comp_attack_coeff), out->comp_attack_coeff, 0.0f, 1.0f);
      out->comp_release_coeff = safeNvsFloat(preferences.getFloat((p + "comp_rel").c_str(), out->comp_release_coeff), out->comp_release_coeff, 0.0f, 1.0f);
      out->comp_envelope = 0.0f;
      out->ds_on = preferences.getBool((p + "ds_on").c_str(), out->ds_on);
      out->ds_freq = safeNvsFloat(preferences.getFloat((p + "ds_f").c_str(), out->ds_freq), out->ds_freq, 2000.0f, 12000.0f);
      out->ds_thresh = safeNvsFloat(preferences.getFloat((p + "ds_t").c_str(), out->ds_thresh), out->ds_thresh, -60.0f, -5.0f);
      out->ds_amt = safeNvsFloat(preferences.getFloat((p + "ds_a").c_str(), out->ds_amt), out->ds_amt, 0.0f, 18.0f);
      calcDeEss(out); out->ds_thr_lin = 0.0f;
      out->gate_on = preferences.getBool((p + "gate_on").c_str(), out->gate_on);
      out->gate_thresh = safeNvsFloat(preferences.getFloat((p + "gate_t").c_str(), out->gate_thresh), out->gate_thresh, -80.0f, -20.0f);
      out->gate_atk_coeff = safeNvsFloat(preferences.getFloat((p + "gate_a").c_str(), out->gate_atk_coeff), out->gate_atk_coeff, 0.0f, 1.0f);
      out->gate_rel_coeff = safeNvsFloat(preferences.getFloat((p + "gate_rel").c_str(), out->gate_rel_coeff), out->gate_rel_coeff, 0.0f, 1.0f);
      out->gate_gain = 1.0f; out->gate_open = true; out->gate_level = 0.0f; out->gate_thr_lin = 0.0f;
    }
    inL.gain_db = safeNvsFloat(preferences.getFloat("inL_gain", inL.gain_db), inL.gain_db, -20.0f, 20.0f);
    inL.gain_linear = powf(10.0f, inL.gain_db / 20.0f);
    inL.is_mute = preferences.getBool("inL_mute", inL.is_mute);
    inL.peq_freq = safeNvsFloat(preferences.getFloat("inL_peqf", inL.peq_freq), inL.peq_freq, 20.0f, 20000.0f);
    inL.peq_gain = safeNvsFloat(preferences.getFloat("inL_peqg", inL.peq_gain), inL.peq_gain, -20.0f, 20.0f);
    calcBiquadPEQ(&inL.peq, inL.peq_freq, inL.peq_gain, 1.0f);
    inR.gain_db = safeNvsFloat(preferences.getFloat("inR_gain", inR.gain_db), inR.gain_db, -20.0f, 20.0f);
    inR.gain_linear = powf(10.0f, inR.gain_db / 20.0f);
    inR.is_mute = preferences.getBool("inR_mute", inR.is_mute);
    inR.peq_freq = safeNvsFloat(preferences.getFloat("inR_peqf", inR.peq_freq), inR.peq_freq, 20.0f, 20000.0f);
    inR.peq_gain = safeNvsFloat(preferences.getFloat("inR_peqg", inR.peq_gain), inR.peq_gain, -20.0f, 20.0f);
    ing.on = preferences.getBool("ig_on", ing.on);
    ing.thresh = safeNvsFloat(preferences.getFloat("ig_t", ing.thresh), ing.thresh, -80.0f, -20.0f);
    ing.atk_c = safeNvsFloat(preferences.getFloat("ig_a", ing.atk_c), ing.atk_c, 0.0f, 1.0f);
    ing.rel_c = safeNvsFloat(preferences.getFloat("ig_r", ing.rel_c), ing.rel_c, 0.0f, 1.0f);
    ing.gain = 1.0f; ing.open = true; ing.level = 0.0f; ing.thr_lin = 0.0f; ing.prev_on = false;
    calcBiquadPEQ(&inR.peq, inR.peq_freq, inR.peq_gain, 1.0f);
    Serial.println("📂 Full DSP state loaded from NVS");
  }
  preferences.end();
  return true;
}

// ==========================================
// PRESET P1-P4 DI ESP32 (blob NVS kecil, namespace "dlms_pre")
// ==========================================
#define PRESET_MAGIC 0xD1A50C01u
typedef struct {
  float gain, delay, lim_t, hpf_f, lpf_f;
  float peqf[PEQ_N], peqg[PEQ_N], peqq[PEQ_N];
  float comp_t, comp_r, comp_a, comp_rel, gate_t, gate_a, gate_rel;
  int8_t hpf_slope, lpf_slope, routing;
  uint8_t flags;   // b0 mute, b1 phase, b2 limiter, b3 hpf, b4 lpf, b5 comp, b6 gate
} PresetOut;
typedef struct {
  uint32_t magic;
  float master; uint8_t bypass, inL_mute, inR_mute, ig_on;
  PresetOut o[4];
  float inL_gain, inL_pf, inL_pg, inR_gain, inR_pf, inR_pg;
  float ig_t, ig_a, ig_r;
  uint16_t ptypes[4];   // jenis band PEQ per OUT (2 bit per band); blob lama (tanpa ini) tetap bisa dibaca
  uint8_t ds_on[4];     // de-esser per OUT; blob lama (tanpa ini) tetap bisa dibaca
  float ds_f[4], ds_t[4], ds_a[4];
} PresetBlob;
#define PRESET_LEGACY_SIZE offsetof(PresetBlob, ptypes)     // tanpa jenis band & de-esser
#define PRESET_MID_SIZE offsetof(PresetBlob, ds_on)         // tanpa de-esser
static inline bool presetSizeOk(size_t l) { return l == sizeof(PresetBlob) || l == PRESET_MID_SIZE || l == PRESET_LEGACY_SIZE; }
static void presetBlobDefaults(PresetBlob &b) {   // nilai de-esser untuk blob lama yang tidak memilikinya
  memset(&b, 0, sizeof(b));
  for (int i = 0; i < 4; i++) { b.ds_f[i] = 6500.0f; b.ds_t[i] = -28.0f; b.ds_a[i] = 8.0f; }
}

static OutputChannel *outPtr(int i) { return (i == 1) ? &out1 : (i == 2) ? &out2 : (i == 3) ? &out3 : &out4; }

static void presetCapture(PresetBlob &b) {
  memset(&b, 0, sizeof(b));
  b.magic = PRESET_MAGIC; b.master = master_volume; b.bypass = global_bypass ? 1 : 0;
  for (int i = 0; i < 4; i++) {
    OutputChannel *o = outPtr(i + 1); PresetOut &p = b.o[i];
    p.gain = o->gain_db; p.delay = o->delay_ms; p.lim_t = o->limiter_thresh; p.hpf_f = o->hpf_freq; p.lpf_f = o->lpf_freq;
    for (int j = 0; j < PEQ_N; j++) { p.peqf[j] = o->peq_freq[j]; p.peqg[j] = o->peq_gain[j]; p.peqq[j] = o->peq_q[j]; }
    p.comp_t = o->comp_thresh; p.comp_r = o->comp_ratio; p.comp_a = o->comp_attack_coeff; p.comp_rel = o->comp_release_coeff;
    p.gate_t = o->gate_thresh; p.gate_a = o->gate_atk_coeff; p.gate_rel = o->gate_rel_coeff;
    p.hpf_slope = o->hpf_slope; p.lpf_slope = o->lpf_slope; p.routing = o->routing;
    p.flags = (o->is_mute ? 1 : 0) | (o->phase_180 ? 2 : 0) | (o->limiter_on ? 4 : 0) | (o->hpf_on ? 8 : 0) |
              (o->lpf_on ? 16 : 0) | (o->comp_on ? 32 : 0) | (o->gate_on ? 64 : 0);
  }
  b.inL_gain = inL.gain_db; b.inL_pf = inL.peq_freq; b.inL_pg = inL.peq_gain; b.inL_mute = inL.is_mute ? 1 : 0;
  b.inR_gain = inR.gain_db; b.inR_pf = inR.peq_freq; b.inR_pg = inR.peq_gain; b.inR_mute = inR.is_mute ? 1 : 0;
  for (int i = 0; i < 4; i++) { OutputChannel *o = outPtr(i + 1); b.ds_on[i] = o->ds_on ? 1 : 0; b.ds_f[i] = o->ds_freq; b.ds_t[i] = o->ds_thresh; b.ds_a[i] = o->ds_amt; }
  b.ig_on = ing.on ? 1 : 0; b.ig_t = ing.thresh; b.ig_a = ing.atk_c; b.ig_r = ing.rel_c;
  for (int i = 0; i < 4; i++) { OutputChannel *o = outPtr(i + 1); uint16_t pk = 0; for (int j = 0; j < PEQ_N; j++) pk |= (uint16_t)(o->peq_type[j] & 3) << (2 * j); b.ptypes[i] = pk; }
}

static void presetApply(const PresetBlob &b) {
  master_volume = safeNvsFloat(b.master, 0.0f, -60.0f, 0.0f);
  master_linear_cached = powf(10.0f, master_volume / 20.0f);
  global_bypass = (b.bypass != 0);
  for (int i = 0; i < 4; i++) {
    OutputChannel *o = outPtr(i + 1); const PresetOut &p = b.o[i];
    o->is_mute = p.flags & 1; o->phase_180 = p.flags & 2; o->limiter_on = p.flags & 4;
    o->hpf_on = p.flags & 8; o->lpf_on = p.flags & 16; o->comp_on = p.flags & 32; o->gate_on = p.flags & 64;
    o->gain_db = safeNvsFloat(p.gain, o->gain_db, -60.0f, 12.0f); o->gain_linear = powf(10.0f, o->gain_db / 20.0f);
    o->delay_ms = safeNvsFloat(p.delay, o->delay_ms, 0.0f, 100.0f);
    o->routing = constrain((int)p.routing, 0, 3);
    o->limiter_thresh = safeNvsFloat(p.lim_t, o->limiter_thresh, -20.0f, 0.0f); o->limiter_linear = powf(10.0f, o->limiter_thresh / 20.0f);
    o->hpf_freq = safeNvsFloat(p.hpf_f, o->hpf_freq, 20.0f, 20000.0f); o->hpf_slope = xoSlope(p.hpf_slope);
    o->lpf_freq = safeNvsFloat(p.lpf_f, o->lpf_freq, 20.0f, 20000.0f); o->lpf_slope = xoSlope(p.lpf_slope);
    for (int j = 0; j < PEQ_N; j++) o->peq_type[j] = (b.ptypes[i] >> (2 * j)) & 3;
    for (int j = 0; j < PEQ_N; j++) {
      o->peq_freq[j] = safeNvsFloat(p.peqf[j], o->peq_freq[j], 20.0f, 20000.0f);
      o->peq_gain[j] = safeNvsFloat(p.peqg[j], o->peq_gain[j], -15.0f, 15.0f);
      o->peq_q[j] = safeNvsFloat(p.peqq[j], o->peq_q[j], 0.3f, 10.0f);
      calcBiquadPEQT(&o->peq[j], o->peq_type[j], o->peq_freq[j], o->peq_gain[j], o->peq_q[j]);
    }
    updateXover(o);
    o->comp_thresh = safeNvsFloat(p.comp_t, o->comp_thresh, -60.0f, 0.0f);
    o->comp_ratio = safeNvsFloat(p.comp_r, o->comp_ratio, 1.0f, 20.0f);
    o->comp_attack_coeff = safeNvsFloat(p.comp_a, o->comp_attack_coeff, 0.0f, 1.0f);
    o->comp_release_coeff = safeNvsFloat(p.comp_rel, o->comp_release_coeff, 0.0f, 1.0f);
    o->comp_envelope = 0.0f;
    o->ds_on = b.ds_on[i] != 0;
    o->ds_freq = safeNvsFloat(b.ds_f[i], o->ds_freq, 2000.0f, 12000.0f);
    o->ds_thresh = safeNvsFloat(b.ds_t[i], o->ds_thresh, -60.0f, -5.0f);
    o->ds_amt = safeNvsFloat(b.ds_a[i], o->ds_amt, 0.0f, 18.0f);
    calcDeEss(o); o->ds_thr_lin = 0.0f;
    o->gate_thresh = safeNvsFloat(p.gate_t, o->gate_thresh, -80.0f, -20.0f);
    o->gate_atk_coeff = safeNvsFloat(p.gate_a, o->gate_atk_coeff, 0.0f, 1.0f);
    o->gate_rel_coeff = safeNvsFloat(p.gate_rel, o->gate_rel_coeff, 0.0f, 1.0f);
    o->gate_gain = 1.0f; o->gate_open = true; o->gate_level = 0.0f; o->gate_thr_lin = 0.0f;
  }
  inL.gain_db = safeNvsFloat(b.inL_gain, inL.gain_db, -20.0f, 20.0f); inL.gain_linear = powf(10.0f, inL.gain_db / 20.0f);
  inL.is_mute = b.inL_mute != 0;
  inL.peq_freq = safeNvsFloat(b.inL_pf, inL.peq_freq, 20.0f, 20000.0f); inL.peq_gain = safeNvsFloat(b.inL_pg, inL.peq_gain, -20.0f, 20.0f);
  calcBiquadPEQ(&inL.peq, inL.peq_freq, inL.peq_gain, 1.0f);
  inR.gain_db = safeNvsFloat(b.inR_gain, inR.gain_db, -20.0f, 20.0f); inR.gain_linear = powf(10.0f, inR.gain_db / 20.0f);
  inR.is_mute = b.inR_mute != 0;
  inR.peq_freq = safeNvsFloat(b.inR_pf, inR.peq_freq, 20.0f, 20000.0f); inR.peq_gain = safeNvsFloat(b.inR_pg, inR.peq_gain, -20.0f, 20.0f);
  calcBiquadPEQ(&inR.peq, inR.peq_freq, inR.peq_gain, 1.0f);
  ing.on = b.ig_on != 0;
  ing.thresh = safeNvsFloat(b.ig_t, ing.thresh, -80.0f, -20.0f);
  ing.atk_c = safeNvsFloat(b.ig_a, ing.atk_c, 0.0f, 1.0f); ing.rel_c = safeNvsFloat(b.ig_r, ing.rel_c, 0.0f, 1.0f);
  ing.gain = 1.0f; ing.open = true; ing.level = 0.0f; ing.thr_lin = 0.0f; ing.prev_on = false;
}

static void setActivePreset(int n) {
  NvsLock nvsLock;
  g_activePreset = n;
  if (preStore.begin("dlms_pre", false)) {
    if (preStore.getUChar("act", 255) != (uint8_t)n) preStore.putUChar("act", (uint8_t)n);
    if (preStore.getUChar("fresh", 0) != 1) preStore.putUChar("fresh", 1);   // preset lebih baru dari simpanan utama
    preStore.end();
  }
  EVSET(EV_PS);
}

// Simpan keadaan DSP sekarang ke slot n (1..4).
bool presetSaveSlot(int n) {
  if (n < 1 || n > 4) return false;
  NvsLock nvsLock;
  static PresetBlob b;
  presetCapture(b);
  DuckGuard duck;
  if (!preStore.begin("dlms_pre", false)) return false;
  char key[4]; snprintf(key, sizeof(key), "p%d", n);
  size_t w = preStore.putBytes(key, &b, sizeof(b));
  preStore.end();
  if (w != sizeof(b)) return false;
  setActivePreset(n);
  markSaved();
  return true;
}

// Peta slot terisi: bit0=P1 ... bit3=P4
int presetMap() {
  NvsLock nvsLock;
  int m = 0;
  if (!preStore.begin("dlms_pre", true)) return 0;
  for (int n = 1; n <= 4; n++) { char key[4]; snprintf(key, sizeof(key), "p%d", n); { size_t l = preStore.getBytesLength(key); if (presetSizeOk(l)) m |= (1 << (n - 1)); } }
  preStore.end();
  return m;
}

// Panggil preset dari slot n. return: 1 ok, 0 kosong/rusak.
int presetLoadSlot(int n) {
  if (n < 1 || n > 4) return 0;
  NvsLock nvsLock;
  static PresetBlob b;
  presetBlobDefaults(b);   // blob lama: jenis band 0 (peaking), de-esser mati
  if (!preStore.begin("dlms_pre", true)) return 0;
  char key[4]; snprintf(key, sizeof(key), "p%d", n);
  size_t have = preStore.getBytesLength(key);
  size_t got = presetSizeOk(have) ? preStore.getBytes(key, &b, have) : 0;
  preStore.end();
  if (got == 0 || got != have || b.magic != PRESET_MAGIC) return 0;
  {
    DuckGuard duck;          // senyap sebentar: nilai berubah dan flash ditulis tanpa suara "klepet"
    presetApply(b);
    setActivePreset(n);
  }
  markSaved();               // preset aktif diingat ESP32, jadi bukan perubahan yang hilang
  return 1;
}

// Kirim isi slot preset n ke aplikasi TANPA menerapkannya (untuk halaman bandingkan).
// Paket per OUT: PV:n:o:hon,hf,hs,lon,lf,ls,gain,mute;f,g,q,t;(x7)
void presetPeekSend(int n) {
  if (n < 1 || n > 4 || g_levelChar == nullptr || !deviceConnected) return;
  static PresetBlob b;
  memset(&b, 0, sizeof(b));
  size_t got = 0, have = 0;
  {
    NvsLock nvsLock;
    if (preStore.begin("dlms_pre", true)) {
      char key[4]; snprintf(key, sizeof(key), "p%d", n);
      have = preStore.getBytesLength(key);
      got = presetSizeOk(have) ? preStore.getBytes(key, &b, have) : 0;
      preStore.end();
    }
  }
  char pk[250];
  if (got == 0 || got != have || b.magic != PRESET_MAGIC) {
    snprintf(pk, sizeof(pk), "STATUS:PV_EMPTY%d", n);
    g_levelChar->setValue(pk); g_levelChar->notify(); vTaskDelay(pdMS_TO_TICKS(20));
    return;
  }
  for (int i = 0; i < 4; i++) {
    const PresetOut &p = b.o[i];
    int len = snprintf(pk, sizeof(pk), "PV:%d:%d:%d,%.0f,%d,%d,%.0f,%d,%.1f,%d",
                       n, i + 1, (p.flags & 8) ? 1 : 0, p.hpf_f, (int)p.hpf_slope,
                       (p.flags & 16) ? 1 : 0, p.lpf_f, (int)p.lpf_slope, p.gain, (p.flags & 1) ? 1 : 0);
    for (int j = 0; j < PEQ_N && len > 0 && len < (int)sizeof(pk) - 32; j++) {
      len += snprintf(pk + len, sizeof(pk) - len, ";%.0f,%.1f,%.1f,%d", p.peqf[j], p.peqg[j], p.peqq[j], (int)((b.ptypes[i] >> (2 * j)) & 3));
    }
    g_levelChar->setValue(pk); g_levelChar->notify(); vTaskDelay(pdMS_TO_TICKS(25));
  }
  snprintf(pk, sizeof(pk), "STATUS:PV_DONE%d", n);
  g_levelChar->setValue(pk); g_levelChar->notify(); vTaskDelay(pdMS_TO_TICKS(20));
}

// Emit compact state packets so each notification fits the default BLE MTU.
void notifyStatePacket(const char *group, const char *key, float value) {
  if (g_levelChar == nullptr || !deviceConnected) return;
  char packet[24];
  snprintf(packet, sizeof(packet), "ST:%s:%s:%.2f", group, key, value);
  g_levelChar->setValue(packet);
  g_levelChar->notify();
  vTaskDelay(pdMS_TO_TICKS(18));
}
void notifyCurrentState() {
  if (g_levelChar == nullptr || !deviceConnected) return;
  OutputChannel *outs[4] = {&out1, &out2, &out3, &out4};
  for (int i = 0; i < 4; i++) {
    OutputChannel *o = outs[i]; char group[4]; snprintf(group, sizeof(group), "O%d", i + 1);
    notifyStatePacket(group,"HO",o->hpf_on); notifyStatePacket(group,"HF",o->hpf_freq); notifyStatePacket(group,"HS",o->hpf_slope);
    notifyStatePacket(group,"LO",o->lpf_on); notifyStatePacket(group,"LF",o->lpf_freq); notifyStatePacket(group,"LS",o->lpf_slope);
    for (int j = 0; j < PEQ_N; j++) { char kf[4], kg[4]; snprintf(kf,sizeof(kf),"P%dF",j+1); snprintf(kg,sizeof(kg),"P%dG",j+1); notifyStatePacket(group,kf,o->peq_freq[j]); notifyStatePacket(group,kg,o->peq_gain[j]); char kq[4]; snprintf(kq,sizeof(kq),"P%dQ",j+1); notifyStatePacket(group,kq,o->peq_q[j]); char kt[4]; snprintf(kt,sizeof(kt),"P%dT",j+1); notifyStatePacket(group,kt,o->peq_type[j]); }
    notifyStatePacket(group,"GF",o->gain_db); notifyStatePacket(group,"DY",o->delay_ms);
    notifyStatePacket(group,"LM",o->limiter_on); notifyStatePacket(group,"LT",o->limiter_thresh);
    notifyStatePacket(group,"CO",o->comp_on); notifyStatePacket(group,"CT",o->comp_thresh); notifyStatePacket(group,"CR",o->comp_ratio);
    notifyStatePacket(group,"DSO",o->ds_on); notifyStatePacket(group,"DSF",o->ds_freq); notifyStatePacket(group,"DST",o->ds_thresh); notifyStatePacket(group,"DSA",o->ds_amt);
    // Convert stored coefficients back to approximate milliseconds for UI display.
    float atk = o->comp_attack_coeff > 0.0f && o->comp_attack_coeff < 1.0f ? -1.0f/(logf(o->comp_attack_coeff)*48.0f) : 10.0f;
    float rel = o->comp_release_coeff > 0.0f && o->comp_release_coeff < 1.0f ? -1.0f/(logf(o->comp_release_coeff)*48.0f) : 200.0f;
    notifyStatePacket(group,"CA",constrain((int)lroundf(atk),1,100)); notifyStatePacket(group,"CE",constrain((int)lroundf(rel),50,1000));
    notifyStatePacket(group,"GO",o->gate_on); notifyStatePacket(group,"GT",o->gate_thresh);
    { float ga = o->gate_atk_coeff > 0.0f && o->gate_atk_coeff < 1.0f ? -1.0f/(logf(o->gate_atk_coeff)*48.0f) : 5.0f;
      float gr = o->gate_rel_coeff > 0.0f && o->gate_rel_coeff < 1.0f ? -1.0f/(logf(o->gate_rel_coeff)*48.0f) : 150.0f;
      notifyStatePacket(group,"GA",constrain((int)lroundf(ga),1,50)); notifyStatePacket(group,"GE",constrain((int)lroundf(gr),20,1000)); }
    notifyStatePacket(group,"MU",o->is_mute); notifyStatePacket(group,"PH",o->phase_180); notifyStatePacket(group,"RT",o->routing);
  }
  notifyStatePacket("IL","GF",inL.gain_db); notifyStatePacket("IL","PF",inL.peq_freq); notifyStatePacket("IL","PG",inL.peq_gain); notifyStatePacket("IL","MU",inL.is_mute);
  notifyStatePacket("IR","GF",inR.gain_db); notifyStatePacket("IR","PF",inR.peq_freq); notifyStatePacket("IR","PG",inR.peq_gain); notifyStatePacket("IR","MU",inR.is_mute);
  notifyStatePacket("SYS","MV",master_volume); notifyStatePacket("SYS","BY",global_bypass ? 1 : 0);
  notifyStatePacket("SYS","DT",g_unsaved ? 1 : 0); notifyStatePacket("SYS","HM",g_hwMute ? 1 : 0); notifyStatePacket("SYS","PS",g_activePreset);
  notifyStatePacket("SYS","IGO",ing.on); notifyStatePacket("SYS","IGT",ing.thresh);
  { float ia = ing.atk_c > 0.0f && ing.atk_c < 1.0f ? -1.0f/(logf(ing.atk_c)*48.0f) : 3.0f;
    float ir = ing.rel_c > 0.0f && ing.rel_c < 1.0f ? -1.0f/(logf(ing.rel_c)*48.0f) : 250.0f;
    notifyStatePacket("SYS","IGA",constrain((int)lroundf(ia),1,50)); notifyStatePacket("SYS","IGE",constrain((int)lroundf(ir),20,1000)); }
}

// ==========================================
// BLE CALLBACKS
// ==========================================
class MyServerCallbacks: public BLEServerCallbacks {
  void onConnect(BLEServer* pServer) { deviceConnected = true; Serial.println("✅ BLE Connected"); }
  void onConnect(BLEServer* pServer, esp_ble_gatts_cb_param_t *param) {
    // Interval 20-40 ms, tanpa slave latency, supervision timeout 6 detik: koneksi lebih tahan gangguan.
    pServer->updateConnParams(param->connect.remote_bda, 0x10, 0x20, 0, 600);
  }
  void onDisconnect(BLEServer* pServer) { deviceConnected = false; g_specOut = 0; gen_type = 0; pServer->startAdvertising(); Serial.println("❌ BLE Disconnected; signal generator stopped"); }
};

class MyCallbacks: public BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic *pCharacteristic) {
    String data = pCharacteristic->getValue().c_str();
    // The web UI appends LF; some BLE stacks/devices deliver CRLF.
    // Strip framing whitespace before splitting and parsing the numeric value.
    data.trim();
    if (data.length() == 0) return;

    int comma = data.indexOf(',');
    if (comma <= 0 || comma >= data.length() - 1) return;

    String cmd = data.substring(0, comma);
    String valueText = data.substring(comma + 1);
    cmd.trim();
    valueText.trim();
    if (cmd.length() == 0 || valueText.length() == 0) return;

    char *endPtr = nullptr;
    float val = strtof(valueText.c_str(), &endPtr);
    // Reject malformed, NaN and infinite numbers before any DSP/state change.
    if (endPtr == valueText.c_str() || *endPtr != '\0' || !isfinite(val)) return;

    if (cmd == "SIG_GEN") { if (val != 0 && val != 1 && val != 2) return; gen_type = (int)val; if(gen_type==2) gen_phase=0.0; }
    else if (cmd == "SIG_FREQ") { if (val < 20 || val > 20000) return; gen_freq = val; gen_phase = 0.0; }
    else if (cmd == "TONE_LEVEL") { if (val < -60 || val > 0) return; gen_level_db = val; gen_level_linear = powf(10.0f, val / 20.0f); }
    else if (cmd == "INFO") {
      if (val != 1) return;
      if (g_levelChar != nullptr) {
        g_levelChar->setValue("INFO:FW=FINAL-39;SR=48000");
        g_levelChar->notify();
      }
    }
    else if (cmd == "SAVE_TO_NVS") {
      if (val != 1) return;
      bool ok = saveToNVS();
      if (g_levelChar != nullptr) { g_levelChar->setValue(ok ? "STATUS:SAVE_OK" : "STATUS:SAVE_FAIL"); g_levelChar->notify(); }
    }
    else if (cmd == "LOAD_FROM_NVS") {
      if (val != 1) return;
      bool ok = loadFromNVS();
      if (g_levelChar != nullptr) { g_levelChar->setValue(ok ? "STATUS:LOAD_OK" : "STATUS:LOAD_FAIL"); g_levelChar->notify(); }
    }
    else if (cmd == "GET_STATE") {
      if (val != 1) return;
      g_stateRequested = true;   // dikirim dari bleTxTask, jangan menahan tugas BLE di callback ini
    }
    else if (cmd == "PRESET_SAVE") {
      int n = (int)val; if (n < 1 || n > 4) return;
      EVSET(presetSaveSlot(n) ? EV_PSAVED : EV_SAVEERR);
    }
    else if (cmd == "PRESET_LOAD") {
      int n = (int)val; if (n < 1 || n > 4) return;
      if (presetLoadSlot(n)) EVSET(EV_STATE); else EVSET(EV_PEMPTY);
    }
    else if (cmd == "PRESET_ACTIVE") {
      int n = (int)val; if (n < 0 || n > 4) return;
      setActivePreset(n);
    }
    else if (cmd == "PRESET_INFO") { g_presetMap = presetMap(); EVSET(EV_PMAP); }
    else if (cmd == "PRESET_PEEK") { int n = (int)val; if (n < 1 || n > 4) return; __atomic_store_n(&g_peekReq, n, __ATOMIC_SEQ_CST); }
    else if (cmd == "SPEC_OUT") { int n = (int)val; g_specOut = (n >= 1 && n <= 4) ? (uint8_t)n : 0; }
    else if (cmd == "HW_MUTE") { g_hwMute = (val > 0); EVSET(EV_HM); }
    else if (cmd == "MASTER") { if (val < -60 || val > 0) return; master_volume = val; master_linear_cached = powf(10.0f, val / 20.0f); }
    else if (cmd == "ALL_BYPASS") { global_bypass = (val > 0); }
    else if (cmd.startsWith("IN_GATE_")) {
      if (cmd == "IN_GATE_ON") { if (val != 0 && val != 1) return; ing.on = (val > 0); }
      else if (cmd == "IN_GATE_THRESH") { if (val < -80 || val > -20) return; ing.thresh = val; }
      else if (cmd == "IN_GATE_ATK") { if (val < 1 || val > 50) return; ing.atk_c = expf(-1.0f / (val * 48.0f)); }
      else if (cmd == "IN_GATE_REL") { if (val < 20 || val > 1000) return; ing.rel_c = expf(-1.0f / (val * 48.0f)); }
    }
    else if (cmd.startsWith("IN_")) {
      if ((cmd.endsWith("_GAIN") || cmd.endsWith("_PEQGAIN")) && (val < -20 || val > 20)) return;
      if (cmd.endsWith("_PEQFREQ") && (val < 20 || val > 20000)) return;
      if (cmd.endsWith("_MUTE") && val != 0 && val != 1) return;
      if (cmd == "IN_L_GAIN") { inL.gain_db = val; inL.gain_linear = powf(10.0f, val / 20.0f); }
      else if (cmd == "IN_L_PEQFREQ") { inL.peq_freq = val; calcBiquadPEQ(&inL.peq, val, inL.peq_gain, 1.0); }
      else if (cmd == "IN_L_PEQGAIN") { inL.peq_gain = val; calcBiquadPEQ(&inL.peq, inL.peq_freq, val, 1.0); }
      else if (cmd == "IN_L_MUTE") inL.is_mute = (val > 0);
      else if (cmd == "IN_R_GAIN") { inR.gain_db = val; inR.gain_linear = powf(10.0f, val / 20.0f); }
      else if (cmd == "IN_R_PEQFREQ") { inR.peq_freq = val; calcBiquadPEQ(&inR.peq, val, inR.peq_gain, 1.0); }
      else if (cmd == "IN_R_PEQGAIN") { inR.peq_gain = val; calcBiquadPEQ(&inR.peq, inR.peq_freq, val, 1.0); }
      else if (cmd == "IN_R_MUTE") inR.is_mute = (val > 0);
    }
    else if (cmd.startsWith("OUT")) {
      int ch = cmd.substring(3,4).toInt();
      if (ch < 1 || ch > 4) return;
      OutputChannel *out = (ch==1)?&out1:(ch==2)?&out2:(ch==3)?&out3:&out4;
      String p = cmd.substring(5);
      // Enforce physical/UI ranges on every output parameter.
      if (p == "GAIN" && (val < -60 || val > 12)) return;
      if (p == "DELAY" && (val < 0 || val > 100)) return;
      if ((p.endsWith("FREQ")) && (val < 20 || val > 20000)) return;
      if ((p.startsWith("PEQ") && p.endsWith("GAIN")) && (val < -15 || val > 15)) return;
      if (p == "GATE_THRESH" && (val < -80 || val > -20)) return;
      if ((p == "GATE_ATK" && (val < 1 || val > 50)) || (p == "GATE_REL" && (val < 20 || val > 1000))) return;
      if (p == "COMP_THRESH" && (val < -60 || val > 0)) return;
      if (p == "COMP_RATIO" && (val < 1 || val > 20)) return;
      if ((p == "COMP_ATK" && (val < 1 || val > 100)) || (p == "COMP_REL" && (val < 50 || val > 1000))) return;
      if (p == "LIMIT" && (val < -20 || val > 0)) return;
      if ((p == "HPF_ON" || p == "LPF_ON" || p == "COMP_ON" || p == "GATE_ON" || p == "LIMIT_ON" || p == "MUTE" || p == "PHASE") && val != 0 && val != 1) return;
      if (p == "ROUTING" && (val < 0 || val > 3 || floorf(val) != val)) return;

      if (p == "GAIN") { out->gain_db = val; out->gain_linear = powf(10.0f, val / 20.0f); }
      else if (p == "DELAY") out->delay_ms = val;
      else if (p == "MUTE") out->is_mute = (val > 0);
      else if (p == "PHASE") out->phase_180 = (val > 0);
      else if (p == "HPF_ON") out->hpf_on = (val > 0);
       else if (p == "HPFSLOPE") { out->hpf_slope = xoSlope((int)val); updateXover(out); }
      else if (p == "HPFFREQ") { out->hpf_freq = val; updateXover(out); }
      else if (p == "LPF_ON") out->lpf_on = (val > 0);
       else if (p == "LPFSLOPE") { out->lpf_slope = xoSlope((int)val); updateXover(out); }
      else if (p == "LPFFREQ") { out->lpf_freq = val; updateXover(out); }
      else if (p.startsWith("PEQ") && p.length() == 8 && p[3] >= '1' && p[3] < '1' + PEQ_N && (p.endsWith("FREQ") || p.endsWith("GAIN"))) {
        const int j = p[3] - '1';
        if (p.endsWith("FREQ")) out->peq_freq[j] = val; else out->peq_gain[j] = val;
        calcBiquadPEQT(&out->peq[j], out->peq_type[j], out->peq_freq[j], out->peq_gain[j], out->peq_q[j]);
      }
      else if (p.startsWith("PEQ") && p.length() == 8 && p.endsWith("TYPE") && p[3] >= '1' && p[3] < '1' + PEQ_N) {
        if (val < 0 || val > 3) return;
        const int j = p[3] - '1';
        out->peq_type[j] = (uint8_t)val;
        calcBiquadPEQT(&out->peq[j], out->peq_type[j], out->peq_freq[j], out->peq_gain[j], out->peq_q[j]);
      }
      else if (p.startsWith("PEQ") && p.length() == 5 && p[4] == 'Q' && p[3] >= '1' && p[3] < '1' + PEQ_N) {
        if (val < 0.3f || val > 10.0f) return;
        const int j = p[3] - '1';
        out->peq_q[j] = val;
        calcBiquadPEQT(&out->peq[j], out->peq_type[j], out->peq_freq[j], out->peq_gain[j], out->peq_q[j]);
      }
      else if (p == "GATE_ON") out->gate_on = (val > 0);
      else if (p == "GATE_THRESH") out->gate_thresh = val;
      else if (p == "GATE_ATK") out->gate_atk_coeff = expf(-1.0f / (val * 48.0f));
      else if (p == "GATE_REL") out->gate_rel_coeff = expf(-1.0f / (val * 48.0f));
      else if (p == "DS_ON") out->ds_on = (val > 0);
      else if (p == "DS_FREQ") { out->ds_freq = constrain(val, 2000.0f, 12000.0f); calcDeEss(out); }
      else if (p == "DS_THRESH") out->ds_thresh = constrain(val, -60.0f, -5.0f);
      else if (p == "DS_AMT") out->ds_amt = constrain(val, 0.0f, 18.0f);
      else if (p == "COMP_ON") out->comp_on = (val > 0);
      else if (p == "COMP_THRESH") out->comp_thresh = val;
      else if (p == "COMP_RATIO") out->comp_ratio = val;
      else if (p == "COMP_ATK") out->comp_attack_coeff = expf(-1.0f / (val * 48.0f));
      else if (p == "COMP_REL") out->comp_release_coeff = expf(-1.0f / (val * 48.0f));
      else if (p == "LIMIT_ON") out->limiter_on = (val > 0);
      else if (p == "LIMIT") { out->limiter_thresh = val; out->limiter_linear = powf(10.0f, val / 20.0f); }
       else if (p == "ROUTING") out->routing = constrain((int)val, 0, 3);
    }
    else if (cmd.startsWith("ROUTING_OUT")) {
      int ch = cmd.substring(11,12).toInt();
      if (ch < 1 || ch > 4) return;
      OutputChannel *out = (ch==1)?&out1:(ch==2)?&out2:(ch==3)?&out3:&out4;
      if(cmd.endsWith("_L")) {
          if (val > 0) { if (out->routing == 1) out->routing = 2; else out->routing = 0; }
          else { if (out->routing == 0) out->routing = 3; else if (out->routing == 2) out->routing = 1; }
      }
      if(cmd.endsWith("_R")) {
          if (val > 0) { if (out->routing == 0) out->routing = 2; else out->routing = 1; }
          else { if (out->routing == 1) out->routing = 3; else if (out->routing == 2) out->routing = 0; }
      }
    }
    // Simpan otomatis ke NVS (ditunda) untuk semua perubahan pengaturan.
    if (cmd != "SIG_GEN" && cmd != "SIG_FREQ" && cmd != "TONE_LEVEL" && cmd != "INFO" &&
        cmd != "SAVE_TO_NVS" && cmd != "LOAD_FROM_NVS" && cmd != "GET_STATE" &&
        cmd != "PRESET_SAVE" && cmd != "PRESET_LOAD" && cmd != "PRESET_ACTIVE" && cmd != "PRESET_INFO" && cmd != "PRESET_PEEK" && cmd != "HW_MUTE" && cmd != "SPEC_OUT") {
      g_lastChangeMs = millis(); g_settingsDirty = true; markUnsaved();
    }
  }
};

// ==========================================
// FFT & AUDIO TASK
// ==========================================
void processFFT() {
  for (int i = 0; i < FFT_SIZE; i++) { fft_input[i*2] = fft_buffer[i] * window[i]; fft_input[i*2+1] = 0.0f; }
  dsps_fft2r_fc32(fft_input, FFT_SIZE);
  dsps_bit_rev_fc32(fft_input, FFT_SIZE);
  int band_bins[8] = {0, 4, 8, 12, 24, 52, 128, 320};   // rentang frekuensi sama seperti FFT 256, skala x4
  for (int b = 0; b < 7; b++) {
    float sum = 0; int count = 0;
    for (int i = band_bins[b]; i <= band_bins[b+1] && i < FFT_SIZE/2; i++) {
      sum += sqrtf(fft_input[i*2]*fft_input[i*2] + fft_input[i*2+1]*fft_input[i*2+1]); count++;
    }
    float mag = count > 0 ? (sum / count) / (FFT_SIZE / 256.0f) : 0.0f;   // normalisasi supaya level sama dgn FFT 256
    spectrum[b] = (mag > 0.001f) ? constrain((int)(20.0f * log10f(mag) + 50.0f), 0, 100) : 0;
  }
}

// ---- Spektrum 4 output: 7 pita (60,150,400,1k,2.4k,6k,15k Hz), skala 0-100 = -60..+10 dBFS ----
static float (*outFftBuf)[FFT_SIZE] = NULL;   // 4 x FFT_SIZE, di PSRAM (hemat RAM internal)
volatile int spectrumOut[4][7] = {{0}};
static const int OUT_BAND_EDGE_HZ[8] = {20, 95, 245, 632, 1549, 3795, 9487, 20000};

// ---- Spektrum halus per OUT: 29 pita 1/3 oktaf (20 Hz .. 12,5 kHz), hanya dikirim untuk OUT yang diminta aplikasi ----
#define SPEC_N 29
static const float SPEC_FC[SPEC_N] = {20,25,31.5f,40,50,63,80,100,125,160,200,250,315,400,500,630,800,1000,1250,1600,2000,2500,3150,4000,5000,6300,8000,10000,12500};
static uint8_t g_spec29[4][SPEC_N];

void processOutputSpectra() {
  const float binHz = SAMPLE_RATE / FFT_SIZE;
  for (int ch = 0; ch < 4; ch++) {
    for (int i = 0; i < FFT_SIZE; i++) { fft_input[i*2] = outFftBuf[ch][i] * window[i]; fft_input[i*2+1] = 0.0f; }
    dsps_fft2r_fc32(fft_input, FFT_SIZE);
    dsps_bit_rev_fc32(fft_input, FFT_SIZE);
    for (int b = 0; b < 7; b++) {
      int k0 = (b == 0) ? 1 : (int)(OUT_BAND_EDGE_HZ[b] / binHz) + 1;
      int k1 = (int)(OUT_BAND_EDGE_HZ[b+1] / binHz);
      if (k1 > FFT_SIZE/2 - 1) k1 = FFT_SIZE/2 - 1;
      if (k1 < k0) k1 = k0;
      float pw = 0.0f;
      for (int k = k0; k <= k1; k++) pw += fft_input[k*2]*fft_input[k*2] + fft_input[k*2+1]*fft_input[k*2+1];
      // Parseval untuk jendela Hann (U=0.375), sisi positif saja -> rata-rata kuadrat sinyal pita ini.
      const float meanSq = 2.0f * pw / ((float)FFT_SIZE * (float)FFT_SIZE * 0.375f);
      const float db = 10.0f * log10f(meanSq + 1e-12f);
      spectrumOut[ch][b] = constrain((int)((db + 60.0f) * (100.0f / 70.0f)), 0, 100);
    }
    if (g_specOut == ch + 1) {   // pita 1/3 oktaf hanya untuk OUT yang sedang dilihat (hemat CPU)
      for (int b = 0; b < SPEC_N; b++) {
        int k0 = (int)ceilf(SPEC_FC[b] / 1.12246f / binHz);
        int k1 = (int)floorf(SPEC_FC[b] * 1.12246f / binHz);
        if (k1 < k0) { k0 = k1 = (int)lroundf(SPEC_FC[b] / binHz); }   // pita lebih sempit dari satu bin FFT: pakai bin terdekat
        if (k0 < 1) k0 = 1;
        if (k1 > FFT_SIZE/2 - 1) k1 = FFT_SIZE/2 - 1;
        if (k1 < k0) k1 = k0;
        float pw = 0.0f;
        for (int k = k0; k <= k1; k++) pw += fft_input[k*2]*fft_input[k*2] + fft_input[k*2+1]*fft_input[k*2+1];
        { // pita sempit (bass) memakai bin yang lebih lebar dari pita itu: skalakan agar derau merata (pink noise tampil datar)
          const float bw = SPEC_FC[b] * (1.12246f - 1.0f / 1.12246f);
          const float cover = (float)(k1 - k0 + 1) * binHz;
          if (cover > bw) pw *= bw / cover;
        }
        const float meanSq = 2.0f * pw / ((float)FFT_SIZE * (float)FFT_SIZE * 0.375f);
        const float db = 10.0f * log10f(meanSq + 1e-12f);
        g_spec29[ch][b] = (uint8_t)constrain((int)((db + 60.0f) * (100.0f / 70.0f)), 0, 100);
      }
    }
  }
}

// Soft-clip: float di atas 0.89 dilengkungkan halus (bukan wrap / potong keras).
// Dulu float di-cast ke int16 SEBELUM dibatasi sehingga puncak > 1.0 "membungkus" (krek-krek).
HOT float softClip(float x) {
  const float KNEE = 0.89f;
  float ax = fabsf(x);
  if (ax > KNEE) {
    const float over = (ax - KNEE) * (1.0f / (1.0f - KNEE));
    const float t = (over > 6.0f) ? 1.0f : tanhf(over);
    ax = KNEE + (0.9995f - KNEE) * t;
    return (x < 0.0f) ? -ax : ax;
  }
  return x;
}
HOT int16_t toPcm16(float x) {           // hanya untuk meter / osiloskop
  int v = (int)(softClip(x) * 32767.0f);
  if (v > 32767) v = 32767; if (v < -32768) v = -32768;
  return (int16_t)v;
}
HOT int32_t toPcm32(float x) {           // resolusi 24-bit penuh ke DAC (kiri-rata di slot 32 bit)
  int32_t v = (int32_t)(softClip(x) * 8388607.0f);
  if (v > 8388607) v = 8388607; if (v < -8388608) v = -8388608;
  return (int32_t)((uint32_t)v << 8);
}

// Hitungan FFT berat: dijalankan di core 0 dengan prioritas rendah supaya tidak mengganggu audio.
void analysisTask(void *parameter) {
  while (true) {
    ulTaskNotifyTake(pdTRUE, portMAX_DELAY);
    processFFT();
    processOutputSpectra();
    __atomic_store_n(&g_anBusy, false, __ATOMIC_RELEASE);
  }
}

void IRAM_ATTR audioProcessingTask(void *parameter) {
  // PCM1808 emits 24-bit audio in 32-bit I2S slots. Read full slots first,
  // then convert the left-justified sample to signed PCM16 for the DSP.
  int32_t rx_raw_buf[BLOCK_FRAMES * 2];
  int16_t rx_buf[512 * 2], tx0_buf[512 * 2], tx1_buf[512 * 2];
  size_t bytes_read, bytes_written;
  static int32_t tx0_32[512 * 2], tx1_32[512 * 2];

  while (true) {
    const esp_err_t readResult = i2s_channel_read(rx_handle, rx_raw_buf, sizeof(rx_raw_buf), &bytes_read, portMAX_DELAY);
    if (readResult != ESP_OK || bytes_read < 100 * 2 * sizeof(int32_t) || bytes_read > sizeof(rx_raw_buf)) {
      vTaskDelay(pdMS_TO_TICKS(1));
      continue;
    }

    const int64_t tStart = esp_timer_get_time();   // ukur lama olah blok (tanpa waktu menunggu I2S)
    int rawSamples = (int)(bytes_read / sizeof(int32_t));

    // Count 32-bit channel slots, retain complete L/R pairs, then down-convert.
    int samples = rawSamples;
    samples &= ~1;
    if (samples < 100 || samples > (int)(sizeof(rx_buf) / sizeof(rx_buf[0]))) {
      vTaskDelay(pdMS_TO_TICKS(1));
      continue;
    }
    // PCM1808: 24 bit rata-kiri di slot 32 bit -> ambil 16 bit teratas.
    for (int i = 0; i < samples; ++i) rx_buf[i] = (int16_t)((uint32_t)rx_raw_buf[i] >> 16);
    const size_t validBytes = (size_t)samples * sizeof(int16_t);
    static float s_muteGain = 1.0f;   // fade mute-semua supaya tidak "krek"
    { float tgt = g_hwMute ? 0.0f : 1.0f; s_muteGain += (tgt - s_muteGain) * 0.2f; if (fabsf(tgt - s_muteGain) < 0.001f) s_muteGain = tgt; }
    const float masterTarget = master_linear_cached * s_muteGain;
    static float smMaster = 0.0f, smInL = 0.0f, smInR = 0.0f;
    // Senyap sementara (tulis flash / ganti preset): ramp halus per sampel, turun cepat, naik pelan.
    static float s_duck = 1.0f;
    if (g_duckTarget < 1.0f && (int32_t)(millis() - g_duckDeadline) > 0) g_duckTarget = 1.0f;
    float duckEnd = s_duck + constrain(g_duckTarget - s_duck, -0.5f, 0.34f);
    const float duckStart = s_duck, duckInv = 1.0f / (float)samples;
    
    int64_t sumL = 0, sumR = 0;
    for (int i = 0; i < samples; i += 2) {
      sumL += (int64_t)rx_buf[i]*rx_buf[i]; sumR += (int64_t)rx_buf[i+1]*rx_buf[i+1];
    }
    float rmsL = sqrt((float)sumL / (samples/2)) / 32768.0f;
    float rmsR = sqrt((float)sumR / (samples/2)) / 32768.0f;
    g_levelL = (rmsL > 0.001) ? constrain((int)(20 * log10(rmsL) + 60), 0, 100) : 0;
    g_levelR = (rmsR > 0.001) ? constrain((int)(20 * log10(rmsR) + 60), 0, 100) : 0;
    
    for(int j=0; j<50; j++) osc_buffer[j] = map(rx_buf[j * (samples / 50)], -32768, 32767, 100, 0);
    
    snapshotCoeffs(&out1); snapshotCoeffs(&out2); snapshotCoeffs(&out3); snapshotCoeffs(&out4);
    int64_t sumO1=0, sumO2=0, sumO3=0, sumO4=0;
    int pk[4] = {0, 0, 0, 0};
    for (int i = 0; i < samples; i += 2) {
      // Resolusi penuh 24-bit dari PCM1808 (sebelumnya dipotong ke 16-bit -> desis/kasar di volume kecil).
      float rawL = (float)(rx_raw_buf[i] >> 8) * (1.0f / 8388608.0f);
      float rawR = (float)(rx_raw_buf[i+1] >> 8) * (1.0f / 8388608.0f);
      
      if (gen_type == 1) {
        float white = (random(0, 65535) / 32767.5f) - 1.0f;
        pink_b0 = 0.99886f*pink_b0 + white*0.0555179f; pink_b1 = 0.99332f*pink_b1 + white*0.0750759f;
        pink_b2 = 0.96900f*pink_b2 + white*0.1538520f; pink_b3 = 0.86650f*pink_b3 + white*0.3104856f;
        pink_b4 = 0.55000f*pink_b4 + white*0.5329522f; pink_b5 = -0.7616f*pink_b5 - white*0.0168980f;
        float pink = pink_b0+pink_b1+pink_b2+pink_b3+pink_b4+pink_b5+pink_b6 + white*0.5362f;
        pink_b6 = white * 0.115926f;
        rawL = pink * 0.5f; rawR = pink * 0.5f;
      } else if (gen_type == 2) {
        float sine = sinf(gen_phase) * 0.5f;
        rawL = sine; rawR = sine;
        gen_phase += (2.0f * M_PI * gen_freq) / SAMPLE_RATE;
        if (gen_phase >= 2.0f * M_PI) gen_phase -= 2.0f * M_PI;
      }
      
      if (gen_type != 0) { const float toneScale = gen_level_linear; rawL *= toneScale; rawR *= toneScale; }

      float sampL = peqStage(rawL * glide(smInL, inL.is_mute ? 0.0f : inL.gain_linear), &inL.peq, inL.peq_gain);
      float sampR = peqStage(rawR * glide(smInR, inR.is_mute ? 0.0f : inR.gain_linear), &inR.peq, inR.peq_gain);
      processInputGate(sampL, sampR);
      
      const float ml = glide(smMaster, masterTarget) * (duckStart + (duckEnd - duckStart) * ((float)i * duckInv));
      float o1 = processOutputChannel(&out1, sampL, sampR, ml, 0);
      float o2 = processOutputChannel(&out2, sampL, sampR, ml, 1);
      float o3 = processOutputChannel(&out3, sampL, sampR, ml, 2);
      float o4 = processOutputChannel(&out4, sampL, sampR, ml, 3);
      
      // Kumpulkan sampel untuk spektrum (hanya saat aplikasi tersambung dan analisis sebelumnya selesai).
      if (deviceConnected && g_anTask && !__atomic_load_n(&g_anBusy, __ATOMIC_ACQUIRE)) {
        const int n = fft_sample_count;
        fft_buffer[n] = (rawL + rawR) * 0.5f;
        outFftBuf[0][n] = o1; outFftBuf[1][n] = o2; outFftBuf[2][n] = o3; outFftBuf[3][n] = o4;
        if (++fft_sample_count >= FFT_SIZE) {
          fft_sample_count = 0;
          __atomic_store_n(&g_anBusy, true, __ATOMIC_RELEASE);
          xTaskNotifyGive(g_anTask);
        }
      }

      tx0_buf[i] = toPcm16(o1);
      tx0_buf[i+1] = toPcm16(o2);
      tx1_buf[i] = toPcm16(o3);
      tx1_buf[i+1] = toPcm16(o4);
      tx0_32[i] = toPcm32(o1); tx0_32[i+1] = toPcm32(o2);
      tx1_32[i] = toPcm32(o3); tx1_32[i+1] = toPcm32(o4);
      
      sumO1 += (int64_t)tx0_buf[i]*tx0_buf[i]; sumO2 += (int64_t)tx0_buf[i+1]*tx0_buf[i+1];
      sumO3 += (int64_t)tx1_buf[i]*tx1_buf[i]; sumO4 += (int64_t)tx1_buf[i+1]*tx1_buf[i+1];
      { int a0 = abs((int)tx0_buf[i]), a1 = abs((int)tx0_buf[i+1]), a2 = abs((int)tx1_buf[i]), a3 = abs((int)tx1_buf[i+1]);
        if (a0 > pk[0]) pk[0] = a0; if (a1 > pk[1]) pk[1] = a1; if (a2 > pk[2]) pk[2] = a2; if (a3 > pk[3]) pk[3] = a3; }
    }
    
    s_duck = duckEnd;
    g_levelOut1 = (sqrt((float)sumO1/(samples/2))/32768.0f > 0.001) ? constrain((int)(20*log10(sqrt((float)sumO1/(samples/2))/32768.0f)+60), 0, 100) : 0;
    g_levelOut2 = (sqrt((float)sumO2/(samples/2))/32768.0f > 0.001) ? constrain((int)(20*log10(sqrt((float)sumO2/(samples/2))/32768.0f)+60), 0, 100) : 0;
    g_levelOut3 = (sqrt((float)sumO3/(samples/2))/32768.0f > 0.001) ? constrain((int)(20*log10(sqrt((float)sumO3/(samples/2))/32768.0f)+60), 0, 100) : 0;
    g_levelOut4 = (sqrt((float)sumO4/(samples/2))/32768.0f > 0.001) ? constrain((int)(20*log10(sqrt((float)sumO4/(samples/2))/32768.0f)+60), 0, 100) : 0;

    { uint32_t nowMs = millis(); for (int c = 0; c < 4; c++) if (pk[c] >= 29000) g_clipUntil[c] = nowMs + 400; }   // puncak >= ~ -1 dBFS

    // Ambil 50 sampel merata dari setiap output stereo setelah DSP selesai.
    // Indeks selalu genap agar pasangan kanal tidak melewati batas buffer.
    if (samples >= 100) {
      for (int j = 0; j < 50; j++) {
        int sampleIndex = ((j * (samples / 2)) / 50) * 2;
        osc_buffer_out1[j] = map(tx0_buf[sampleIndex], -32768, 32767, 100, 0);
        osc_buffer_out2[j] = map(tx0_buf[sampleIndex + 1], -32768, 32767, 100, 0);
        osc_buffer_out3[j] = map(tx1_buf[sampleIndex], -32768, 32767, 100, 0);
        osc_buffer_out4[j] = map(tx1_buf[sampleIndex + 1], -32768, 32767, 100, 0);
      }
    }

    {
      static float cpuSum = 0.0f, cpuMax = 0.0f; static int cpuN = 0;
      const float blockUs = (float)(samples / 2) * 1000000.0f / SAMPLE_RATE;
      const float load = (float)(esp_timer_get_time() - tStart) * 100.0f / blockUs;
      cpuSum += load; if (load > cpuMax) cpuMax = load;
      if (++cpuN >= 100) { g_cpuAvg = (int)(cpuSum / cpuN + 0.5f); g_cpuPeak = (int)(cpuMax + 0.5f); cpuSum = cpuMax = 0.0f; cpuN = 0; }
    }

    const size_t txBytes = (size_t)samples * sizeof(int32_t);
    i2s_channel_write(tx0_handle, tx0_32, txBytes, &bytes_written, portMAX_DELAY);
    i2s_channel_write(tx1_handle, tx1_32, txBytes, &bytes_written, portMAX_DELAY);
  }
}

void bleTxTask(void *parameter) {
  char buf[256];
  while (true) {
    {
      uint32_t ev = __atomic_exchange_n(&g_ev, (uint32_t)0, __ATOMIC_SEQ_CST);
      if (ev && deviceConnected && g_levelChar) {
        char pk[24];
        if (ev & EV_PSAVED)  { g_levelChar->setValue("STATUS:PRESET_SAVED"); g_levelChar->notify(); vTaskDelay(20); }
        if (ev & EV_PMAP)    { char mp[24]; snprintf(mp, sizeof(mp), "STATUS:PMAP%d", (int)g_presetMap); g_levelChar->setValue(mp); g_levelChar->notify(); vTaskDelay(20); }
        if (ev & EV_PEMPTY)  { g_levelChar->setValue("STATUS:PRESET_EMPTY"); g_levelChar->notify(); vTaskDelay(20); }
        if (ev & EV_SAVED)   { g_levelChar->setValue("STATUS:SAVE_OK");      g_levelChar->notify(); vTaskDelay(20); }
        if (ev & EV_SAVEERR) { g_levelChar->setValue("STATUS:SAVE_FAIL");    g_levelChar->notify(); vTaskDelay(20); }
        if (ev & EV_STATE)   { notifyCurrentState(); g_levelChar->setValue("STATUS:STATE_DONE"); g_levelChar->notify(); vTaskDelay(20); }
        else {
          if (ev & EV_MV) notifyStatePacket("SYS", "MV", master_volume);
          if (ev & EV_BY) notifyStatePacket("SYS", "BY", global_bypass ? 1 : 0);
          if (ev & EV_HM) notifyStatePacket("SYS", "HM", g_hwMute ? 1 : 0);
          if (ev & EV_PS) notifyStatePacket("SYS", "PS", g_activePreset);
          if (ev & EV_DT) notifyStatePacket("SYS", "DT", g_unsaved ? 1 : 0);
        }
        (void)pk;
      }
    }
    {
      int pkReq = __atomic_exchange_n(&g_peekReq, 0, __ATOMIC_SEQ_CST);
      if (pkReq && deviceConnected && g_levelChar) presetPeekSend(pkReq);
    }
    if (g_stateRequested) {
      g_stateRequested = false;
      if (deviceConnected && g_levelChar) {
        notifyCurrentState();
        g_levelChar->setValue("STATUS:STATE_DONE"); g_levelChar->notify();
      }
    }
    if (deviceConnected && g_levelChar) {
      snprintf(buf, sizeof(buf), "LEVEL:IN_L:%d", g_levelL); g_levelChar->setValue(buf); g_levelChar->notify(); vTaskDelay(2);
      snprintf(buf, sizeof(buf), "LEVEL:IN_R:%d", g_levelR); g_levelChar->setValue(buf); g_levelChar->notify(); vTaskDelay(2);
      snprintf(buf, sizeof(buf), "LEVEL:OUT1:%d", g_levelOut1); g_levelChar->setValue(buf); g_levelChar->notify(); vTaskDelay(2);
      snprintf(buf, sizeof(buf), "LEVEL:OUT2:%d", g_levelOut2); g_levelChar->setValue(buf); g_levelChar->notify(); vTaskDelay(2);
      snprintf(buf, sizeof(buf), "LEVEL:OUT3:%d", g_levelOut3); g_levelChar->setValue(buf); g_levelChar->notify(); vTaskDelay(2);
      snprintf(buf, sizeof(buf), "LEVEL:OUT4:%d", g_levelOut4); g_levelChar->setValue(buf); g_levelChar->notify(); vTaskDelay(2);
      
      snprintf(buf, sizeof(buf), "SPECTRUM:%d,%d,%d,%d,%d,%d,%d", spectrum[0],spectrum[1],spectrum[2],spectrum[3],spectrum[4],spectrum[5],spectrum[6]);
      g_levelChar->setValue(buf); g_levelChar->notify(); vTaskDelay(2);
      
      {
        char sp4[160]; int sp = snprintf(sp4, sizeof(sp4), "SPECTRUM4:");
        for (int ch = 0; ch < 4; ch++) {
          for (int b = 0; b < 7; b++) sp += snprintf(sp4 + sp, sizeof(sp4) - sp, b == 6 ? "%d" : "%d,", (int)spectrumOut[ch][b]);
          if (ch < 3) sp += snprintf(sp4 + sp, sizeof(sp4) - sp, "|");
        }
        g_levelChar->setValue(sp4); g_levelChar->notify(); vTaskDelay(2);
      }

      {
        uint8_t so = g_specOut;
        if (so >= 1 && so <= 4) {
          char sb[160]; int sp = snprintf(sb, sizeof(sb), "SPEC:%d:", so);
          for (int b = 0; b < SPEC_N; b++) sp += snprintf(sb + sp, sizeof(sb) - sp, b == SPEC_N - 1 ? "%d" : "%d,", (int)g_spec29[so - 1][b]);
          g_levelChar->setValue(sb); g_levelChar->notify(); vTaskDelay(2);
        }
      }

      static uint8_t oscDiv = 0;
      if ((oscDiv++ & 3) == 0) {   // osiloskop hanya tiap 4 putaran: beban BLE lebih ringan
      snprintf(buf, sizeof(buf), "CPU:%d:%d", g_cpuAvg, g_cpuPeak); g_levelChar->setValue(buf); g_levelChar->notify(); vTaskDelay(2);
      char osc_str[300] = "OSC:"; int pos = 4;
      for(int j=0; j<50; j++) { pos += snprintf(osc_str+pos, sizeof(osc_str)-pos, "%d,", osc_buffer[j]); if(pos >= (int)sizeof(osc_str)-10) break; }
      if(pos > 4) osc_str[pos-1] = '\0';
      g_levelChar->setValue(osc_str); g_levelChar->notify(); vTaskDelay(2);

      // Kirim empat kanal OSC terpisah agar setiap notifikasi BLE tetap kecil.
      char osc_out_str[256];
      for (int channel = 1; channel <= 4; channel++) {
        const volatile int *data = channel == 1 ? osc_buffer_out1 :
                                   channel == 2 ? osc_buffer_out2 :
                                   channel == 3 ? osc_buffer_out3 : osc_buffer_out4;
        int outPos = snprintf(osc_out_str, sizeof(osc_out_str), "OSC_OUT%d:", channel);
        for (int j = 0; j < 50 && outPos < (int)sizeof(osc_out_str) - 8; j++) {
          outPos += snprintf(osc_out_str + outPos, sizeof(osc_out_str) - outPos,
                             j == 49 ? "%d" : "%d,", data[j]);
        }
        if (outPos > 0 && outPos < (int)sizeof(osc_out_str)) {
          g_levelChar->setValue(osc_out_str);
          g_levelChar->notify();
        }
        vTaskDelay(2);
      }
      }   // akhir blok OSC
    }
    vTaskDelay(50);
  }
}

// ==========================================
// TOMBOL FISIK + LED (FINAL-28)
// Semua tombol: satu kaki ke GPIO, kaki lain ke GND (pakai pull-up internal).
// ==========================================
enum { B_P1, B_P2, B_P3, B_P4, B_VUP, B_VDN, B_MUTE, B_COUNT };
static const uint8_t BTN_PIN[B_COUNT] = {8, 9, 10, 11, 12, 13, 14};
static const uint8_t LED_PIN[4] = {40, 41, 42, 47};
static const uint8_t SIG_LED_PIN[4] = {1, 2, 38, 46};   // LED sinyal OUT1..OUT4
#define VOL_STEP_DB 1.0f
#define VOL_REPEAT_FIRST_MS 400
#define VOL_REPEAT_MS 100

static void hwStepMaster(float d) {
  float v = master_volume + d;
  if (v > 0.0f) v = 0.0f;
  if (v < -60.0f) v = -60.0f;
  if (v == master_volume) return;
  master_volume = v;
  master_linear_cached = powf(10.0f, v / 20.0f);
  markUnsaved();
  EVSET(EV_MV);
}

static void hwPresetPress(int n) {
  if (presetLoadSlot(n)) {
    EVSET(EV_STATE);   // tidak menulis banyak data ke flash (anti-klepet); preset terakhir dipulihkan saat boot
  } else {
    EVSET(EV_PEMPTY);
    // kedip cepat 3x pada LED slot yang kosong
    for (int k = 0; k < 3; k++) { digitalWrite(LED_PIN[n - 1], HIGH); vTaskDelay(pdMS_TO_TICKS(90)); digitalWrite(LED_PIN[n - 1], LOW); vTaskDelay(pdMS_TO_TICKS(90)); }
  }
}

void buttonTask(void *parameter) {
  for (int i = 0; i < B_COUNT; i++) pinMode(BTN_PIN[i], INPUT_PULLUP);
  for (int i = 0; i < 4; i++) { pinMode(LED_PIN[i], OUTPUT); digitalWrite(LED_PIN[i], LOW); }
  for (int i = 0; i < 4; i++) { ledcAttach(SIG_LED_PIN[i], 5000, 8); ledcWrite(SIG_LED_PIN[i], 0); }   // PWM: kecerahan mengikuti level musik
  float sigEnv[4] = {0, 0, 0, 0}, sigAvg[4] = {0, 0, 0, 0};
  bool stable[B_COUNT] = {false}, cand[B_COUNT] = {false};
  uint8_t cnt[B_COUNT] = {0};
  uint32_t pressedAt[B_COUNT] = {0}, lastRepeat[B_COUNT] = {0};
  while (true) {
    uint32_t now = millis();
    for (int i = 0; i < B_COUNT; i++) {
      bool raw = (digitalRead(BTN_PIN[i]) == LOW);
      if (raw == cand[i]) { if (cnt[i] < 255) cnt[i]++; } else { cand[i] = raw; cnt[i] = 0; }
      if (cnt[i] >= 6 && stable[i] != cand[i]) {     // stabil 30 ms = sah
        stable[i] = cand[i];
        if (stable[i]) {                               // baru ditekan
          pressedAt[i] = now; lastRepeat[i] = now;
          if (i <= B_P4) hwPresetPress(i + 1);
          else if (i == B_VUP) hwStepMaster(+VOL_STEP_DB);
          else if (i == B_VDN) hwStepMaster(-VOL_STEP_DB);
          else if (i == B_MUTE) { g_hwMute = !g_hwMute; EVSET(EV_HM); }
        }
      }
      // tahan tombol volume = naik/turun terus
      if (stable[i] && (i == B_VUP || i == B_VDN) && now - pressedAt[i] > VOL_REPEAT_FIRST_MS && now - lastRepeat[i] >= VOL_REPEAT_MS) {
        lastRepeat[i] = now; hwStepMaster(i == B_VUP ? +VOL_STEP_DB : -VOL_STEP_DB);
      }
    }

    // LED: bypass = 4 LED menyala; mute = LED preset aktif berkedip pelan; normal = LED preset aktif menyala
    bool blinkOn = ((now / 400) % 2) == 0;
    for (int i = 0; i < 4; i++) {
      bool on;
      if (global_bypass) on = true;
      else if (g_hwMute) on = (g_activePreset == i + 1) && blinkOn;
      else on = (g_activePreset == i + 1);
      digitalWrite(LED_PIN[i], on ? HIGH : LOW);
    }
    // LED sinyal per OUT: mati = OUT di-mute; terang mengikuti irama musik; clip = menyala penuh terus
    {
      int lv[4] = {g_levelOut1, g_levelOut2, g_levelOut3, g_levelOut4};
      bool mu[4] = {out1.is_mute, out2.is_mute, out3.is_mute, out4.is_mute};
      for (int i = 0; i < 4; i++) {
        uint32_t duty;
        if (mu[i] || g_hwMute) { sigEnv[i] = 0; duty = 0; }
        else if ((int32_t)(g_clipUntil[i] - now) > 0) { sigEnv[i] = 1.0f; duty = 255; }
        else {
          // Mode "ramai": terang = level sekarang dibanding rata-rata ~2 detik terakhir (ikut ketukan, apa pun volumenya).
          if (sigAvg[i] < 1.0f) sigAvg[i] = (float)lv[i];
          sigAvg[i] += 0.0025f * ((float)lv[i] - sigAvg[i]);
          float t = 0.45f + ((float)lv[i] - sigAvg[i]) / 14.0f;   // sama dengan rata-rata = setengah terang; +/-7 dB = penuh / redup
          t = t < 0 ? 0 : (t > 1 ? 1 : t);
          float gate = ((float)lv[i] - 12.0f) / 10.0f;            // di bawah -48 dBFS gelap, penuh mulai -38 dBFS (noise tidak berkedip)
          gate = gate < 0 ? 0 : (gate > 1 ? 1 : gate);
          t *= gate;
          if (t > sigEnv[i]) sigEnv[i] = t; else sigEnv[i] = sigEnv[i] * 0.90f + t * 0.10f;   // naik langsung, turun cepat (~0,05 dtk)
          duty = (sigEnv[i] > 0.02f) ? (uint32_t)(255.0f * powf(sigEnv[i], 0.85f)) : 0;
        }
        ledcWrite(SIG_LED_PIN[i], duty);
      }
    }
    vTaskDelay(pdMS_TO_TICKS(5));
  }
}

// Buffer analisis spektrum ditaruh di PSRAM; kalau PSRAM tidak ada, pakai RAM biasa.
static void *bigAlloc(size_t n) {
  void *p = heap_caps_malloc(n, MALLOC_CAP_SPIRAM | MALLOC_CAP_8BIT);
  return p ? p : malloc(n);
}

void setup() {
  Serial.begin(115200);
  g_nvsMux = xSemaphoreCreateRecursiveMutex();
  preStoreInit();
  fft_buffer = (float*)bigAlloc(sizeof(float)*FFT_SIZE);
  fft_input = (float*)bigAlloc(sizeof(float)*FFT_SIZE*2);
  window = (float*)bigAlloc(sizeof(float)*FFT_SIZE);
  outFftBuf = (float (*)[FFT_SIZE])bigAlloc(sizeof(float) * 4 * FFT_SIZE);
  dsps_wind_hann_f32(window, FFT_SIZE);
  dsps_fft2r_init_fc32(NULL, FFT_SIZE);
  
  for(int i=0; i<4; i++) { for(int j=0; j<MAX_DELAY_SAMPLES; j++) delay_line[i][j] = 0.0f; delay_write_pos[i] = 0; }
  
  i2s_chan_config_t cfg0 = I2S_CHANNEL_DEFAULT_CONFIG(I2S_NUM_0, I2S_ROLE_MASTER);
  cfg0.dma_desc_num = DMA_DESC_NUM; cfg0.dma_frame_num = 240;   // antrean DMA kecil = latensi rendah (karaoke)
  esp_err_t i2s0_new_err = i2s_new_channel(&cfg0, &tx0_handle, &rx_handle);
  i2s_std_config_t std0_rx = { .clk_cfg = I2S_STD_CLK_DEFAULT_CONFIG(48000), .slot_cfg = I2S_STD_PHILIPS_SLOT_DEFAULT_CONFIG(I2S_DATA_BIT_WIDTH_32BIT, I2S_SLOT_MODE_STEREO),
    .gpio_cfg = { .mclk = (gpio_num_t)I2S0_MCLK, .bclk = (gpio_num_t)I2S0_BCK, .ws = (gpio_num_t)I2S0_WS, .dout = (gpio_num_t)I2S0_DOUT, .din = (gpio_num_t)I2S0_DIN } };
  i2s_std_config_t std0_tx = { .clk_cfg = I2S_STD_CLK_DEFAULT_CONFIG(48000), .slot_cfg = I2S_STD_PHILIPS_SLOT_DEFAULT_CONFIG(I2S_DATA_BIT_WIDTH_32BIT, I2S_SLOT_MODE_STEREO),
    .gpio_cfg = { .mclk = I2S_GPIO_UNUSED, .bclk = (gpio_num_t)I2S0_BCK, .ws = (gpio_num_t)I2S0_WS, .dout = (gpio_num_t)I2S0_DOUT, .din = (gpio_num_t)I2S0_DIN } };
  // RX/TX share I2S0 clocks. Log every init/enable result rather than silently continuing.
  std0_rx.slot_cfg.slot_bit_width = I2S_SLOT_BIT_WIDTH_32BIT;
  std0_tx.slot_cfg.slot_bit_width = I2S_SLOT_BIT_WIDTH_32BIT;
  esp_err_t i2s0_rx_init_err = i2s0_new_err == ESP_OK ? i2s_channel_init_std_mode(rx_handle, &std0_rx) : i2s0_new_err;
  esp_err_t i2s0_tx_init_err = i2s0_new_err == ESP_OK ? i2s_channel_init_std_mode(tx0_handle, &std0_tx) : i2s0_new_err;
  i2s_chan_config_t cfg1 = I2S_CHANNEL_DEFAULT_CONFIG(I2S_NUM_1, I2S_ROLE_MASTER);
  cfg1.dma_desc_num = DMA_DESC_NUM; cfg1.dma_frame_num = 240;
  i2s_new_channel(&cfg1, &tx1_handle, NULL);
  i2s_std_config_t std1 = { .clk_cfg = I2S_STD_CLK_DEFAULT_CONFIG(48000), .slot_cfg = I2S_STD_PHILIPS_SLOT_DEFAULT_CONFIG(I2S_DATA_BIT_WIDTH_32BIT, I2S_SLOT_MODE_STEREO),
    .gpio_cfg = { .mclk = I2S_GPIO_UNUSED, .bclk = (gpio_num_t)I2S1_BCK, .ws = (gpio_num_t)I2S1_WS, .dout = (gpio_num_t)I2S1_DOUT, .din = I2S_GPIO_UNUSED } };
  std1.slot_cfg.slot_bit_width = I2S_SLOT_BIT_WIDTH_32BIT;
  esp_err_t i2s1_init_err = i2s_channel_init_std_mode(tx1_handle, &std1);

  // Semua jalur disiapkan dulu, lalu dinyalakan berurutan TANPA jeda (tanpa print di antaranya)
  // supaya OUT 1-2 dan OUT 3-4 mulai hampir bersamaan.
  esp_err_t i2s0_rx_enable_err = i2s0_rx_init_err == ESP_OK ? i2s_channel_enable(rx_handle) : i2s0_rx_init_err;
  esp_err_t i2s0_tx_enable_err = i2s0_tx_init_err == ESP_OK ? i2s_channel_enable(tx0_handle) : i2s0_tx_init_err;
  esp_err_t i2s1_tx_enable_err = i2s1_init_err == ESP_OK ? i2s_channel_enable(tx1_handle) : i2s1_init_err;
  Serial.printf("[I2S INIT] new=%s rx_init=%s tx_init=%s tx1_init=%s rx_enable=%s tx_enable=%s tx1_enable=%s\n",
    esp_err_to_name(i2s0_new_err), esp_err_to_name(i2s0_rx_init_err), esp_err_to_name(i2s0_tx_init_err), esp_err_to_name(i2s1_init_err),
    esp_err_to_name(i2s0_rx_enable_err), esp_err_to_name(i2s0_tx_enable_err), esp_err_to_name(i2s1_tx_enable_err));
  
  BLEDevice::init("DLMS_CUSTOM");
  BLEDevice::setMTU(247);
  // agar notifikasi panjang (OSC/LEVEL) tidak terpotong
  // Keamanan BLE sengaja dimatikan: koneksi tanpa PIN/password (permintaan pengguna).
  BLEServer *pServer = BLEDevice::createServer();
  pServer->setCallbacks(new MyServerCallbacks());
  BLEService *pService = pServer->createService(SERVICE_UUID);
  BLECharacteristic *pChar = pService->createCharacteristic(CHARACTERISTIC_UUID, BLECharacteristic::PROPERTY_READ | BLECharacteristic::PROPERTY_WRITE | BLECharacteristic::PROPERTY_NOTIFY);
  pChar->addDescriptor(new BLE2902());
  pChar->setCallbacks(new MyCallbacks());
  g_levelChar = pChar;
  pService->start();
  BLEDevice::getAdvertising()->addServiceUUID(SERVICE_UUID);
  BLEDevice::startAdvertising();
  
  for(int i=1; i<=4; i++) {
    OutputChannel *out = (i==1)?&out1:(i==2)?&out2:(i==3)?&out3:&out4;
    out->delay_ms = 0.0f; out->hpf_slope = 24; out->lpf_slope = 24; out->comp_on = false; out->comp_thresh = -20.0f; out->comp_ratio = 4.0f;
    out->ds_on = false; out->ds_freq = 6500.0f; out->ds_thresh = -28.0f; out->ds_amt = 8.0f; out->ds_env = 0.0f; out->ds_gr = 0.0f; out->ds_thr_lin = 0.0f; out->ds_thr_cached = 0.0f; memset(out->ds_st, 0, sizeof(out->ds_st)); calcDeEss(out);
    out->gain_db = 0.0f; out->gain_linear = 1.0f; out->limiter_thresh = 0.0f; out->limiter_linear = 1.0f;
    out->gate_on = false; out->gate_thresh = -60.0f; out->gate_atk_coeff = expf(-1.0f / (5.0f * 48.0f)); out->gate_rel_coeff = expf(-1.0f / (150.0f * 48.0f)); out->gate_gain = 1.0f; out->gate_open = true; out->gate_level = 0.0f; out->gate_thr_lin = 0.0f; out->gate_thr_cached = 0.0f;
    out->comp_attack_coeff = expf(-1.0f / (10.0 * 48.0f)); out->comp_release_coeff = expf(-1.0f / (200.0 * 48.0f));
    out->hpf_freq = 20.0f; out->lpf_freq = 20000.0f; updateXover(out);
    { const float df[PEQ_N] = {100.0f, 1000.0f, 5000.0f, 250.0f, 2000.0f, 8000.0f, 12000.0f}; for (int j = 0; j < PEQ_N; ++j) out->peq_freq[j] = df[j]; }
    for(int j=0; j<PEQ_N; j++) { out->peq_type[j] = 0; out->peq_gain[j] = 0.0f; out->peq_q[j] = 1.0f; calcBiquadPEQT(&out->peq[j], out->peq_type[j], out->peq_freq[j], out->peq_gain[j], out->peq_q[j]); }
  }
  ing.on = false; ing.thresh = -60.0f; ing.atk_c = expf(-1.0f / (3.0f * 48.0f)); ing.rel_c = expf(-1.0f / (250.0f * 48.0f));
  inL.gain_db = 0.0f; inL.gain_linear = 1.0f; inL.is_mute = false; inL.peq_freq = 1000.0f; inL.peq_gain = 0.0f;
  inR.gain_db = 0.0f; inR.gain_linear = 1.0f; inR.is_mute = false; inR.peq_freq = 1000.0f; inR.peq_gain = 0.0f;
  calcBiquadPEQ(&inL.peq, inL.peq_freq, inL.peq_gain, 1.0f);
  calcBiquadPEQ(&inR.peq, inR.peq_freq, inR.peq_gain, 1.0f);

  preferences.begin("dlms_v11", false); preferences.end();  // buat namespace NVS di boot pertama
  // Belum ada setelan tersimpan (ESP32 baru / terhapus): mulai pelan. Crossover belum aktif, jadi jangan langsung keras.
  if (!loadFromNVS()) {
    master_volume = FIRST_BOOT_MASTER_DB;
    master_linear_cached = powf(10.0f, master_volume / 20.0f);
  }
  {
    int act = 0, fresh = 0;
    if (preStore.begin("dlms_pre", false)) { act = constrain((int)preStore.getUChar("act", 0), 0, 4); fresh = preStore.getUChar("fresh", 0); preStore.end(); }
    g_activePreset = act;
    if (fresh == 1 && act >= 1) presetLoadSlot(act);   // pulihkan preset terakhir yang dipanggil
    g_hwMute = false;
  }

  // Yang penting dibuat dulu; analisis spektrum terakhir (kalau RAM kurang, hanya spektrum yang hilang).
  const BaseType_t okAudio = xTaskCreatePinnedToCore(audioProcessingTask, "Audio", 16384, NULL, 5, NULL, 1);
  const BaseType_t okBle = xTaskCreatePinnedToCore(bleTxTask, "BleTx", 8192, NULL, 3, NULL, 0);
  const BaseType_t okBtn = xTaskCreatePinnedToCore(buttonTask, "Buttons", 6144, NULL, 2, NULL, 0);
  const BaseType_t okAn = xTaskCreatePinnedToCore(analysisTask, "Analysis", 6144, NULL, 1, &g_anTask, 0);
  Serial.printf("[TASK] audio=%d ble=%d tombol=%d analisis=%d  RAM internal bebas=%u\n", (int)okAudio, (int)okBle, (int)okBtn, (int)okAn,
                (unsigned)heap_caps_get_free_size(MALLOC_CAP_INTERNAL));
  Serial.println("🚀 Firmware FINAL-39 siap.");
  Serial.println("🔧 BUILD: FINAL-39 (audio di IRAM)");
}

void loop() {
  vTaskDelay(pdMS_TO_TICKS(500));
  // Simpan otomatis DIMATIKAN: penyimpanan ke NVS hanya lewat tombol SIMPAN di aplikasi (perintah SAVE_TO_NVS).
  g_settingsDirty = false;
}
