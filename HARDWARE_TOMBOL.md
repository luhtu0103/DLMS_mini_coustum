# DLMS Mini — Tombol Fisik (Firmware FINAL-13)

## Daftar tombol & pin

| Tombol | GPIO | Fungsi |
|---|---|---|
| INPUT (papan TV) | 8 | Panggil preset P1 |
| MENU | 9 | Panggil preset P2 |
| CH− | 10 | Panggil preset P3 |
| CH+ | 11 | Panggil preset P4 |
| VOL+ | 12 | Master volume +1 dB (tahan = naik terus) |
| VOL− | 13 | Master volume −1 dB (tahan = turun terus) |
| POWER | 14 | Mute / unmute semua OUT |
| Push button baru | 21 | Bypass semua DSP (nyala/mati) |
| Push button baru | 39 | SIMPAN ke ESP32 (tahan 3 detik) |

Batas master volume: 0 dB (maks) sampai −60 dB.

## LED indikator (4 buah, opsional tapi disarankan)

| LED | GPIO | Menyala saat |
|---|---|---|
| LED P1 | 40 | Preset 1 aktif |
| LED P2 | 41 | Preset 2 aktif |
| LED P3 | 42 | Preset 3 aktif |
| LED P4 | 47 | Preset 4 aktif |

- **Mute aktif:** LED preset aktif berkedip pelan.
- **Bypass aktif:** keempat LED menyala terus.
- **Simpan berhasil:** keempat LED kedip 3x (gagal: 8x cepat).
- **Slot preset kosong:** LED slot itu kedip 3x cepat.

## Wiring (semua tombol sama)

```
GPIO ESP32 ──── tombol ──── GND
```

- Satu kaki tombol ke GPIO, kaki satunya ke GND. Tidak perlu resistor (pakai pull-up internal ESP32).
- Papan tombol TV: kabel GND bersama papan → GND ESP32. Tiap jalur tombol → GPIO sesuai tabel.
- Hanya 3,3 V. Jangan sambung ke 5 V.

LED:

```
GPIO ──[ resistor 330 Ω ]──►|── GND
                          (LED, kaki panjang ke resistor)
```

## Cek papan TV dulu (multimeter)

Mode continuity (bunyi). Satu probe di GND papan, probe lain ke jalur tiap tombol sambil tombol ditekan.
- Bunyi / 0 Ω → langsung bisa dipakai.
- Terbaca ±1–2 kΩ, beda tiap tombol → papan memakai tangga resistor (satu jalur analog). Wiring-nya beda, kabari.

## Cara pakai

1. Flash firmware FINAL-13 dan tempel script.js baru, build APK.
2. Di aplikasi: atur suara, tekan **SAVE** lalu **P1–P4**. Preset ikut tersimpan di ESP32 (muncul pesan "Preset juga tersimpan di ESP32").
   Preset P1–P4 lama (dari firmware sebelumnya) hanya ada di HP: simpan ulang sekali supaya masuk ke ESP32.
3. Tombol fisik P1–P4 memanggil preset itu tanpa HP. Setelah ganti preset, ESP32 menyimpannya otomatis (2 detik setelah tombol terakhir), jadi saat dinyalakan lagi kembali ke preset terakhir.
4. Aplikasi ikut menyesuaikan tampilan saat tombol ditekan (tombol P aktif, slider volume, lencana MUTE merah).

## Catatan

- Mute dari tombol POWER **tidak disimpan**: setelah mati-nyala, suara normal lagi.
- Nama preset tetap hanya di aplikasi (tidak ada layar di perangkat).
- Perubahan volume dari tombol tidak masuk NVS sampai ditahan SIMPAN (3 detik) atau ganti preset.
