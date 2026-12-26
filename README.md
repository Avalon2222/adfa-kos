# ADFA Kos

**Scroll to step inside.** Website untuk satu kos eksklusif, bukan marketplace. Halaman dibuka dari depan bangunan, lalu scroll membawa kamera masuk lewat pintu utama ke Taman Dalam, keluar masuk tiga tipe kamar, dan kembali ke depan bangunan saat lampu sudah menyala. Satu kali scroll sama dengan satu hari di kos ini, dari 06.30 sampai 22.30.

> **Proyek konsep** rancangan [ADFA STONES](https://adfastones.com/?ref=adfa-kos). ADFA Kos adalah nama rekaan. Alamat, kontak, harga, dan ketersediaan kamar di dalamnya adalah data contoh untuk memperlihatkan cara kerja situsnya.

Demo: [kos.adfastones.com](https://kos.adfastones.com)

![Beranda](docs/screenshots/beranda.jpg)

## 🇬🇧 In English

A concept website for a single boutique boarding house (a *kos*), not a listings marketplace. "ADFA Kos" is a made-up name, and every address, price and availability figure is sample data; the page says so itself.

The opening is a scroll-driven walkthrough rendered in the browser. You start in front of the building in the morning, the main door swings open and the camera walks through it into a glass-roofed indoor garden with a sunken lounge. From there it enters the largest room through the middle door, steps back out to find the garden at sunset, goes into the second room, comes out at night, visits the third, and finally backs out of the main door to the lit facade. A clock in the corner runs from 06:30 to 22:30 as you scroll.

There is no video and no 3D model. Each stage is one still image mapped onto a simple box room, and a doorway is a hole in the far wall through which the next image is drawn in correct perspective, so the room is already visible before the camera crosses the threshold. The whole walkthrough weighs about 4 MB on desktop.

Below it: the three room types with photo galleries, a clickable floor plan of all 24 rooms with live sample availability, a day-to-night slider for the shared garden, a rent calculator with contract discounts and a shareable link, a small neighbourhood map, house rules and FAQ, and a viewing form that writes the WhatsApp message for you. The chat assistant turns "Jati for 6 months, two people, with laundry" into a cost card that fills in the calculator, and "which rooms are free on floor 2?" into a list that opens the floor plan. Figures always come from the pricing engine, never from the language model.

Indonesian by default, English with one click. No trackers, no third-party requests, self-hosted fonts.

## Tur scroll

| | |
| --- | --- |
| ![Pintu utama terbuka](docs/screenshots/pintu-utama.jpg) | ![Taman Dalam](docs/screenshots/taman.jpg) |
| **Masuk lewat pintu utama.** Dua daun pintu berputar pada engselnya, dan Taman Dalam sudah terlihat sebelum kamera melewati ambang. | **Taman Dalam.** Ruang duduk cekung, kolam, dan tiga pintu kamar di dinding seberang. Dari sinilah kamera masuk ke tiap tipe kamar. |
| ![Masuk ke Cendana](docs/screenshots/pintu-kamar.jpg) | ![Cendana Suite](docs/screenshots/cendana.jpg) |
| **Masuk ke kamar.** Kamera mendekati pintu, daunnya terbuka, dan kamar tampak dengan perspektif yang benar dari balik kusen. | **Di dalam kamar.** Nama tipe, ukuran, ranjang, dan harga muncul bersama titik keterangan yang menempel pada isi kamar. |
| ![Taman saat senja](docs/screenshots/senja.jpg) | ![Bangunan malam hari](docs/screenshots/malam.jpg) |
| **Keluar ke waktu yang berbeda.** Tiap kali kamera keluar dari kamar, Taman Dalam sudah berganti cahaya: siang, senja, lalu malam. | **Penutup.** Kamera mundur keluar dari pintu utama dan berhenti di depan bangunan pada malam hari. |

Urutannya: bangunan pagi → Taman Dalam → **Cendana Suite** → taman saat senja → **Jati Deluxe** → taman malam → **Meranti Studio** → taman malam → bangunan malam.

Cara kerjanya:

- Tiap tempat hanya memakai satu foto. Foto itu dipasang pada ruang kotak sederhana (dinding belakang, lantai, langit-langit, dua dinding samping) yang ukurannya dibaca dari titik hilang fotonya, jadi kamera bisa benar-benar maju dan bergeser tanpa foto terlihat datar.
- Pintu adalah lubang di dinding belakang. Sinar pandang yang lolos dari lubang itu diteruskan ke ruang berikutnya, sehingga dua foto tersambung dengan perspektif yang sama. Daun pintu dan kusennya digambar sebagai bidang tiga dimensi yang berputar pada engsel.
- Semuanya dikerjakan satu shader WebGL tanpa pustaka tambahan. Tidak ada video dan tidak ada model 3D.
- Foto Taman Dalam siang, senja, dan malam diambil dari sudut yang persis sama, jadi pergantian waktu terasa seperti tempat yang sama, bukan foto lain.
- Di layar tegak (HP), tur memakai foto berformat tegak dengan ukuran ruang tersendiri.
- Foto ukuran kecil dimuat lebih dulu, lalu versi tajam hanya untuk adegan yang sedang dan akan dilihat.
- Tanpa WebGL, atau saat *reduce motion* aktif, tur berubah menjadi deretan foto dengan teks yang sama. Ada tautan "Lewati tur" di pojok.

## Fitur

- **Tiga tipe kamar.** Cendana Suite, Jati Deluxe, dan Meranti Studio, masing-masing dengan empat foto, isi kamar lengkap, harga, dan jumlah kamar yang tersedia. Tombol "Putar di tur" membawa pengunjung kembali ke adegan kamar itu.
- **Denah 24 kamar.** Tiga lantai, delapan kamar per lantai mengelilingi Taman Dalam. Tekan sebuah kamar untuk melihat tipe, arah hadap, status, dan tanggal kosong berikutnya. Bisa disaring per tipe atau hanya yang tersedia, dan bisa dijalankan dengan keyboard.
- **Penggeser waktu.** Geser dari 11.00 ke 20.00 untuk melihat Taman Dalam berganti cahaya.
- **Kalkulator sewa.** Tipe, lama kontrak (1, 3, 6, 12 bulan dengan potongan), jumlah penghuni, dan tambahan bulanan. Hasilnya biaya per bulan, jaminan, pembayaran pertama, dan total kontrak. Tautannya bisa disalin.
- **Tanya jawab "Kinan".** Tulis "Jati 6 bulan berdua plus laundry berapa?" dan asisten menampilkan kartu rincian dengan tombol yang langsung mengisi kalkulator. Bisa juga "kamar kosong di lantai 3 apa aja?", "kamar 204 masih kosong?", atau "budget 4 juta dapat tipe apa?". Obrolan sebelumnya diingat. Bekerja tanpa kunci API; dengan `GROQ_API_KEY`, kalimatnya ditulis model bahasa.
- **Angka tidak pernah dari model.** Biaya dan ketersediaan selalu dihitung mesin, dan jawaban model yang menyebut nominal di luar data ditolak otomatis.
- **Peta sekitar, aturan rumah, dan formulir survei** yang menyusun pesan WhatsApp di perangkat pengunjung. Isian tidak dikirim ke server mana pun.
- **Dua bahasa**, Indonesia dan Inggris. Tanpa pelacak, tanpa cookie pihak ketiga, font di-host sendiri.

| Tipe kamar | Denah dan ketersediaan |
| --- | --- |
| ![Tipe kamar](docs/screenshots/kamar.jpg) | ![Denah](docs/screenshots/denah.jpg) |

| Kalkulator sewa | Tanya jawab |
| --- | --- |
| ![Kalkulator](docs/screenshots/biaya.jpg) | ![Tanya jawab](docs/screenshots/obrolan.jpg) |

Tampilan HP:

<img src="docs/screenshots/hp-beranda.jpg" width="230" alt="Beranda di HP"> <img src="docs/screenshots/hp-pintu.jpg" width="230" alt="Pintu kamar di HP"> <img src="docs/screenshots/hp-kamar.jpg" width="230" alt="Kamar di HP">

## Mode demo dan mode resmi

Satu sakelar di `src/data/site.ts` menentukan perilaku situs:

```ts
official: false,
```

| | `official: false` (sekarang) | `official: true` |
| --- | --- | --- |
| Keterangan "Proyek konsep" | Tampil di halaman dan footer | Hilang |
| Tombol WhatsApp | Membuka WhatsApp tanpa nomor tujuan | Langsung ke nomor pengelola |
| Mesin pencari | Diminta tidak mengindeks | Boleh mengindeks |

Untuk memakainya di kos sungguhan, isi nama, alamat, dan nomor pengelola di `site.ts`, ganti data di `src/data/`, lalu ubah satu baris itu.

## Data

Semua isi halaman tinggal di berkas data dan mudah diganti:

- `src/data/site.ts`: nama, alamat, kontak.
- `src/data/rooms.ts`: tiga tipe kamar, susunan kamar per lantai, dan status tiap kamar.
- `src/data/content.ts`: fasilitas, aturan rumah, tanya jawab, dan tempat di sekitar.
- `src/data/tur.ts`: teks tiap adegan tur dan titik keterangan di foto.
- `src/lib/price.ts`: potongan kontrak, biaya penghuni kedua, dan tambahan bulanan.
- `src/tour/shots.ts`: ukuran ruang tiap foto (dinding belakang, titik hilang, letak pintu). Mengganti foto berarti mengukur ulang angka di sini.

## Menjalankan

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`. Beberapa parameter berguna untuk demo:

- `?lang=en` membuka versi bahasa Inggris.
- `?tur=0.3` menahan tur pada satu posisi (0 sampai 1), berguna untuk memeriksa satu adegan.
- `?tipe=jati&durasi=6&penghuni=2&tambah=laundry#biaya` langsung mengisi kalkulator.
- `?kamar=204#denah` langsung membuka kamar tersebut di denah.

```bash
npm test          # 47 tes untuk mesin tur, harga, tanya jawab, dan konsistensi data
npm run typecheck
npm run build
```

Tanya jawab berjalan tanpa konfigurasi. Untuk jawaban dari model bahasa, isi `GROQ_API_KEY` (lihat `.env.example`); faktanya tetap dibatasi pada data di `src/data/`. Setiap permintaan menulis satu baris `[chat]` di log server berisi mode dan model yang dipakai, tanpa isi percakapan.

## Struktur

```
src/tour/        mesin tur: hitungan ruang, shader, urutan adegan, pengait ke posisi scroll
src/components/  tampilan tiap bagian halaman
src/data/        isi: kos, tipe kamar, denah, fasilitas, teks tur
src/lib/         mesin: harga, format, tanya jawab
src/app/         halaman, gaya, dan rute /api/chat
public/media/    foto tur (lebar dan tegak) dan foto detail kamar
tests/           tes mesin dan konsistensi data
```

Dibangun dengan Next.js 16, React 19, TypeScript, WebGL, dan CSS biasa.

## Kredit

- Semua gambar bangunan, Taman Dalam, dan kamar adalah render ilustrasi untuk proyek konsep ini, bukan foto tempat nyata.
- Font: Cormorant Garamond dan Plus Jakarta Sans (SIL Open Font License).

## Lisensi

Hak cipta dilindungi, bukan open source. Lihat [LICENSE](LICENSE).
