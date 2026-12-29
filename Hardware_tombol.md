# DLMS Mini — Tombol Fisik + LED (Firmware FINAL-37)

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

Batas master volume: 0 dB (maks) sampai −60 dB.

## LED indikator (4 buah, opsional tapi disarankan)

| LED | GPIO | Menyala saat |
|---|---|---|
| LED P1 | 40 | Preset 1 aktif |
| LED P2 | 41 | Preset 2 aktif |
| LED P3 | 42 | Preset 3 aktif |
| LED P4 | 47 | Preset 4 aktif |

- **Mute aktif:** LED preset aktif berkedip pelan.
- **Bypass aktif (dari aplikasi):** keempat LED menyala terus.
- **Slot preset kosong:** LED slot itu kedip 3x cepat.

## LED sinyal per OUT (4 buah)

| LED | GPIO | Arti |
|---|---|---|
| SINYAL OUT1 | 1 | Mati = OUT di-mute; terang mengikuti irama musik; menyala penuh terus = clip |
| SINYAL OUT2 | 2 | sama |
| SINYAL OUT3 | 38 | sama |
| SINYAL OUT4 | 46 | sama |

- Wiring sama dengan LED preset: `GPIO ──[330 Ω]──►|── GND` (kaki panjang LED ke resistor).
- Kecerahan memakai PWM dan peka sejak sinyal kecil; naik langsung dan turun halus sehingga terlihat berdenyut mengikuti ketukan.
- Clip = puncak lebih dari sekitar −1 dBFS; LED menyala penuh dan ditahan 0,4 detik setelah clip terakhir.
- GPIO 46 adalah pin strapping, tetapi LED ke GND (via 330 Ω) sesuai kondisi bawaan sehingga aman. Jika ESP32 gagal boot setelah LED ini dipasang, lepas dulu LED di GPIO 46.
- Mute OUT (dari aplikasi) atau mute semua (tombol POWER) membuat LED mati.

## Wiring (semua tombol sama)

```
GPIO ESP32 ──── tombol ──── GND
```

- Satu kaki tombol ke GPIO, kaki satunya ke GND. Tidak perlu resistor (pull-up internal ESP32).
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

1. Flash firmware FINAL-37 (file gabungan; tabel partisi ikut berubah) dan tempel `script.js` terbaru, build APK.
2. Di aplikasi: atur suara, tekan **SAVE** lalu **P1–P4**. ESP32 menyimpan keadaan yang sedang dipakainya ke slot itu. Tunggu toast sukses.
   Tekan P1–P4 sekali di aplikasi: toast "Slot di ESP32: P1✓ P2✓ P3✓ P4✓" menunjukkan slot mana yang benar-benar ada di ESP32. Slot ✗ = simpan ulang.
3. Tombol fisik P1–P4 memanggil preset itu tanpa HP. ESP32 mengingat preset terakhir dan memakainya saat dinyalakan lagi (selama pengaturan utama belum disimpan ulang dengan SIMPAN).
4. Aplikasi ikut menyesuaikan tampilan saat tombol ditekan (tombol P aktif, slider volume, lencana MUTE merah).
5. Ganti preset (tombol fisik maupun aplikasi) disertai senyap sangat singkat (sekitar 0,1 detik) agar tidak ada klepet.

## Catatan

- Mute dari tombol POWER **tidak disimpan**: setelah mati-nyala, suara normal lagi.
- Nama preset hanya ada di aplikasi (tidak ada layar di perangkat).
- Perubahan volume dari tombol tidak masuk NVS dan menandai "belum disimpan" di aplikasi. Menyimpan hanya lewat aplikasi (SIMPAN atau SAVE preset). Tombol fisik bypass dan simpan sudah dihapus (GPIO 21 dan 39 kosong).
- Master volume awal −40 dB bila ESP32 belum punya setelan tersimpan.
- Preset disimpan di partisi NVS khusus (`nvs_pre`, 64 KB), terpisah dari pengaturan utama. Simpan ke P1 lagi menimpa isi P1 lama; P2–P4 tidak berubah. Cadangan: EKSPOR CADANGAN di halaman SYSTEM.
- Halaman **BANDINGKAN P1–P4** di aplikasi membaca isi preset dari ESP32 tanpa mengubah suara.
