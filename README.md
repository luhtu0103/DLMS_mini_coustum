# DLMS Mini (DLMS_mini_coustum)

Prosesor audio digital (DSP) 4 output berbasis **ESP32-S3**, dikontrol lewat aplikasi Android via **Bluetooth (BLE)**.
Input stereo (L/R) masuk lewat ADC PCM1808, diproses, lalu keluar ke 4 output lewat 2 modul DAC PCM5102A.

## Fitur
- 2 input (L/R): trim gain, mute, 1 band EQ, **noise gate input**.
- 4 output yang **berdiri sendiri** (pengaturan satu OUT tidak mempengaruhi OUT lain):
  - HPF dan LPF (slope 12 atau 24 dB; 24 dB = setara Linkwitz-Riley)
  - EQ parametrik **7 band** (frekuensi, gain, Q)
  - Noise gate, kompresor, limiter
  - Delay 0–50 ms, gain, mute, fase 0/180°, routing (L, R, L+R, OFF)
- Grafik respons gabungan OUT 1–4 di halaman utama.
- Scene (FLAT, BASS, VOCAL, ROCK, EDM, JAZZ) dan preset P1–P4 (bisa diberi nama).
- Test tone (pink noise / sinus), RTA mikrofon HP, monitor, spektrum.
- Pemutar YouTube (tombol YOUTUBE di dashboard): musik tetap berputar saat pindah halaman; audio lewat keluaran HP (mis. Bluetooth ke mixer).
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
- Beri kapasitor catu (misalnya 100 µF + 100 nF) dekat tiap modul. Pakai kabel input pendek dan berpelindung.
- Banyak modul PCM1808 butuh **5 V untuk bagian analog**. Periksa label pin modulmu.

## Memasang firmware (dari HP atau komputer)
1. Buka tab **Releases** di GitHub. Unduh `firmware-merged.bin` dari rilis terbaru (`fw-<nomor>`).
2. Flash ke alamat **0x0** memakai aplikasi flasher ESP32 di HP, atau `esptool` di komputer.
3. Setelah menyala, perangkat muncul di BLE dengan nama **DLMS_CUSTOM**. Versi firmware tampil di halaman SYSTEM aplikasi.

Build firmware berjalan otomatis (GitHub Actions: *Build DLMS Firmware*) setiap ada perubahan di `src/` atau `platformio.ini`.

## Memasang aplikasi Android
1. Buka tab **Actions** → *Build Android APK* → build terbaru → unduh artifact `dlms-mini-debug-apk`.
2. Pasang `app-debug.apk` di HP. Izinkan Bluetooth dan mikrofon (mikrofon dipakai fitur RTA).
3. Tekan **CONNECT** lalu pilih DLMS_CUSTOM.

### Tanda tangan APK
APK ditandatangani dengan kunci debug **tetap** (`scripts/debug.keystore.b64`), jadi APK baru bisa dipasang menimpa yang lama tanpa menghapus aplikasi.
Kunci ini kunci debug standar (bukan rahasia), cukup untuk pemakaian pribadi. Untuk distribusi publik, ganti dengan kunci rilis yang disimpan di GitHub Secrets.

## Menyimpan pengaturan
Hanya ada dua cara, dan keduanya tersimpan di aplikasi **dan** di ESP32:
1. Tombol **SIMPAN** di halaman OUT atau INPUT.
2. Preset **P1–P4** (SAVE di halaman utama, lalu pilih P). Tekan lama tombol P untuk memberi nama.

Perubahan yang belum disimpan hilang saat ESP32 dimatikan.

## Struktur repo
```
src/main.cpp          firmware ESP32-S3 (DSP, I2S, BLE, NVS)
platformio.ini        konfigurasi build firmware
index.html            kerangka aplikasi
script.js, style.css  logika dan tampilan aplikasi
music.js              pemutar YouTube (terpisah dari script.js)
native-ble-entry.js   jembatan BLE native untuk Android (Capacitor)
scripts/              skrip bantu build Android + kunci debug tetap
.github/workflows/    build firmware dan APK otomatis
```

## Protokol BLE (ringkas)
Service `0000ffe0-...`, karakteristik `0000ffe1-...`. Aplikasi menulis perintah teks `NAMA,NILAI` (contoh: `OUT1_PEQ4FREQ,2000`).
Firmware membalas lewat notify: `LEVEL:`, `SPECTRUM:`, `OSC_OUT1:`, status `STATUS:`, dan sinkronisasi `ST:<grup>:<kunci>:<nilai>` setelah perintah `GET_STATE,1`.
Koneksi sengaja **tanpa PIN**.

## Mengatasi desis (noise)
- Atur level: naikkan output mixer, turunkan TRIM input di aplikasi.
- Nyalakan **NOISE GATE INPUT** dan naikkan THR sampai desis hilang saat musik jeda.
- Uji dengan mixer langsung ke ampli untuk memastikan sumber desis.
