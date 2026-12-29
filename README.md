# DLMS Mini (DLMS_mini_coustum)

Prosesor audio digital (DSP) 4 output berbasis **ESP32-S3**, dikontrol lewat aplikasi Android via **Bluetooth (BLE)**.
Input stereo (L/R) masuk lewat ADC PCM1808, diproses, lalu keluar ke 4 output lewat 2 modul DAC PCM5102A.
Firmware saat ini: **FINAL-37**.

## Fitur
- 2 input (L/R): trim gain, mute, 1 band EQ, **noise gate input**.
- 4 output yang **berdiri sendiri** (pengaturan satu OUT tidak mempengaruhi OUT lain):
  - HPF dan LPF dengan slope **12, 24, 36, atau 48 dB/oktaf** (Linkwitz-Riley; pasangan 36 dB: balik fase salah satu OUT)
  - EQ parametrik **7 band** (frekuensi, gain, Q) dengan jenis per band: **PEAK, LOW SHELF, HIGH SHELF, NOTCH**
  - Noise gate, kompresor, **limiter look-ahead** (tanpa memotong gelombang)
  - Delay **0–100 ms**, gain, mute, fase 0/180°, routing (L, R, L+R, OFF)
- Perubahan gain, mute, fase, dan volume dihaluskan sehingga tidak ada bunyi "kretek".
- BYPASS ALL hanya melewati EQ, gate, dan kompresor. HPF/LPF dan limiter tetap aktif untuk melindungi speaker.
- Grafik respons gabungan OUT 1–4 di halaman utama.
- Scene (FLAT, BASS, VOCAL, ROCK, EDM, JAZZ) dan preset P1–P4 (bisa diberi nama di aplikasi).
- **Bandingkan P1–P4**: satu grafik dengan 4 kurva, isi dibaca langsung dari ESP32 tanpa mengubah suara.
- Tiap OUT punya halaman penuh: FILTER, EQ, DYNAMICS, DELAY, serta **spektrum per OUT** (29 pita 1/3 oktaf).
- Halaman INPUT layar penuh, tampilan premium.
- Penanda **● BELUM DISIMPAN** saat ada perubahan yang belum disimpan.
- 4 **LED sinyal** per OUT (mati = mute, terang mengikuti musik, clip = menyala terus) dan 4 LED preset.
- Test tone, RTA mikrofon HP, monitor, pemutar YouTube, tampilan beban CPU.
- Audio 24-bit, 48 kHz.

## Perangkat keras
| Komponen | Jumlah | Fungsi |
|---|---|---|
| ESP32-S3 (N16R8) | 1 | Otak DSP + BLE |
| PCM1808 | 1 | ADC input |
| PCM5102A | 2 | DAC output (2 modul = 4 output) |

### Pin (GPIO ESP32-S3)
| Sinyal | GPIO | Ke |
|---|---|---|
| BCK (I2S0) | 4 | PCM1808 BCK dan PCM5102A #1 BCK |
| WS / LRCK (I2S0) | 5 | PCM1808 LRCK dan PCM5102A #1 LCK |
| DIN (dari ADC) | 6 | PCM1808 DOUT |
| DOUT (ke DAC 1) | 7 | PCM5102A #1 DIN |
| MCLK | 18 | PCM1808 SCK (wajib, ADC butuh clock 12,288 MHz) |
| BCK (I2S1) | 15 | PCM5102A #2 BCK |
| WS (I2S1) | 16 | PCM5102A #2 LCK |
| DOUT (ke DAC 2) | 17 | PCM5102A #2 DIN |

Pemetaan output: DAC #1 kiri = **OUT 1**, kanan = **OUT 2**; DAC #2 kiri = **OUT 3**, kanan = **OUT 4**.

Catatan kabel:
- Semua modul harus berbagi **GND** yang sama.
- Pada modul PCM5102A, pin SCK biasanya dihubungkan ke GND. Periksa juga pin FLT, DMP, FMT (GND) dan XSMT (3,3 V) sesuai lembar data modul.
- Beri kapasitor catu (mis. 100 µF + 100 nF) dekat tiap modul. Pakai kabel input pendek dan berpelindung.
- Banyak modul PCM1808 butuh **5 V untuk bagian analog**. Periksa label pin modulmu.

## Memasang firmware (dari HP atau komputer)
1. Buka tab **Releases** di GitHub. Unduh `firmware-merged.bin` dari rilis terbaru (`fw-<nomor>`).
2. Flash ke alamat **0x0** memakai aplikasi flasher ESP32 di HP, atau `esptool` di komputer.
3. Setelah menyala, perangkat muncul di BLE dengan nama **DLMS_CUSTOM**. Versi firmware dan beban CPU tampil di aplikasi.

Build firmware berjalan otomatis (GitHub Actions: *Build DLMS Firmware*) setiap ada perubahan di `src/` atau `platformio.ini`.
Setelah firmware baru dipasang, master volume awal −40 dB bila belum ada setelan tersimpan.

## Memasang aplikasi Android
1. Buka tab **Actions** → *Build Android APK* → build terbaru → unduh artifact `dlms-mini-debug-apk`.
2. Pasang `app-debug.apk` di HP. Izinkan Bluetooth dan mikrofon (mikrofon dipakai fitur RTA).
3. Tekan **CONNECT** lalu pilih DLMS_CUSTOM.

Perangkat tanpa Bluetooth LE (mis. tablet lama) tidak bisa mengontrol ESP32.

### Tanda tangan APK
APK ditandatangani dengan kunci debug **tetap** (`scripts/debug.keystore.b64`), jadi APK baru bisa dipasang menimpa yang lama.
Kunci ini kunci debug standar, cukup untuk pemakaian pribadi. Untuk distribusi publik, ganti dengan kunci rilis di GitHub Secrets.

## Menyimpan pengaturan
**ESP32 adalah sumber utama.** Aplikasi hanya remote: tampilannya disesuaikan dengan isi ESP32 saat tersambung, salinan di HP otomatis mengikuti.
Hanya ada dua cara menyimpan, keduanya tersimpan di ESP32:
1. Tombol **SIMPAN** di halaman OUT atau INPUT (pengaturan utama, NVS `dlms_v11`).
2. Preset **P1–P4** (SAVE di halaman utama, lalu pilih P; ESP32 menyimpan keadaan yang sedang dipakai). Preset ada di partisi NVS khusus `nvs_pre` (64 KB). Menyimpan ke P yang sama menimpa isi lama.

Memanggil preset di aplikasi hanya mengirim satu perintah ke ESP32; ESP32 menerapkannya dengan senyap halus (tanpa klepet) dan mengingat preset aktif untuk saat dinyalakan lagi.
Nama preset hanya tersimpan di aplikasi (tidak ada di ESP32).
Perubahan yang belum disimpan hilang saat ESP32 dimatikan; penanda kuning "BELUM DISIMPAN" mengingatkan.
Cadangan: halaman SYSTEM → **EKSPOR CADANGAN** / **IMPOR CADANGAN** (file `.json` berisi semua pengaturan + P1–P4).

## Tombol fisik dan LED
Papan keypad TV bekas (7 tombol): preset P1–P4 (GPIO 8–11), VOL+ (12), VOL− (13), POWER = mute (14). LED preset di GPIO 40/41/42/47, LED sinyal OUT1–4 di GPIO 1/2/38/46. Bypass dan simpan hanya lewat aplikasi. Wiring lengkap: `Hardware_tombol.md`.

## Struktur repo
```
src/main.cpp          firmware ESP32-S3 (DSP, I2S, BLE, NVS)
platformio.ini        konfigurasi build firmware
partitions.csv        tabel partisi flash (NVS utama + nvs_pre untuk preset)
index.html            kerangka aplikasi
script.js, style.css  logika dan tampilan aplikasi
music.js              pemutar YouTube
native-ble-entry.js   jembatan BLE native untuk Android (Capacitor)
scripts/              skrip bantu build Android + kunci debug tetap
.github/workflows/    build firmware dan APK otomatis
```

## Protokol BLE (ringkas)
Service `0000ffe0-...`, karakteristik `0000ffe1-...`. Aplikasi menulis perintah teks `NAMA,NILAI` (contoh: `OUT1_PEQ4FREQ,2000`, `OUT1_PEQ2TYPE,1`, `PRESET_LOAD,2`).
Firmware membalas lewat notify: `LEVEL:`, `SPECTRUM:`, `SPEC:`, `OSC_OUT1:`, `CPU:`, status `STATUS:`, dan sinkronisasi `ST:<grup>:<kunci>:<nilai>` setelah `GET_STATE,1`. `PRESET_PEEK,n` membaca isi slot preset tanpa menerapkannya (paket `PV:`).
Koneksi sengaja **tanpa PIN**.

## Mengatasi desis dan krepet
- Desis datang dari mixer. Naikkan output mixer, turunkan TRIM input di aplikasi, dan nyalakan **NOISE GATE INPUT**.
- Jika meter INPUT penuh saat musik keras, ADC PCM1808 bisa clip di sisi analog (sebelum masuk firmware): turunkan output mixer atau TRIM sampai puncak sekitar −6 dB.
- Uji dengan mixer langsung ke ampli untuk memastikan sumber desis.
