import type { Text } from "../lib/types.ts";

export type IconId = "taman" | "dapur" | "kerja" | "atap" | "laundry" | "parkir" | "aman" | "bersih";

export const stats: { value: Text; label: Text }[] = [
  { value: { id: "24", en: "24" }, label: { id: "kamar di tiga lantai", en: "rooms on three floors" } },
  { value: { id: "3", en: "3" }, label: { id: "tipe kamar, semua kamar mandi dalam", en: "room types, all en-suite" } },
  { value: { id: "6 mnt", en: "6 min" }, label: { id: "jalan kaki ke MRT Cipete Raya", en: "walk to Cipete Raya MRT" } },
  { value: { id: "24 jam", en: "24 h" }, label: { id: "akses kartu dan penjaga", en: "key-card access and a guard" } },
];

export const facilities: { id: IconId; name: Text; body: Text }[] = [
  { id: "taman", name: { id: "Taman Dalam", en: "The Indoor Garden" }, body: { id: "Ruang duduk cekung, kolam, dan pohon di bawah atap kaca. Terbuka untuk semua penghuni sepanjang hari.", en: "A sunken lounge, a pond and trees under a glass roof. Open to every resident all day." } },
  { id: "dapur", name: { id: "Dapur bersama", en: "Shared kitchen" }, body: { id: "Kompor induksi, kulkas besar, microwave, dan air minum isi ulang. Rak bumbu dasar selalu terisi.", en: "Induction hobs, a large fridge, a microwave and drinking-water refills. Basic seasonings are always stocked." } },
  { id: "kerja", name: { id: "Ruang kerja", en: "Work room" }, body: { id: "Meja panjang, colokan di tiap kursi, dan dua bilik telepon untuk rapat daring.", en: "A long table, a socket at every seat, and two phone booths for online meetings." } },
  { id: "atap", name: { id: "Teras atap", en: "Roof terrace" }, body: { id: "Area jemur tertutup, kursi santai, dan pemandangan langit Jakarta Selatan saat sore.", en: "A covered drying area, lounge chairs and the South Jakarta sky in the late afternoon." } },
  { id: "laundry", name: { id: "Laundry", en: "Laundry" }, body: { id: "Mesin cuci dan pengering mandiri di lantai atap, atau layanan kiloan yang diantar ke kamar.", en: "Self-service washers and dryers on the roof floor, or a by-weight service returned to your room." } },
  { id: "parkir", name: { id: "Parkir", en: "Parking" }, body: { id: "30 slot motor beratap sudah termasuk sewa. Enam slot mobil tersedia dengan biaya bulanan.", en: "30 covered motorbike slots are included. Six car slots are available for a monthly fee." } },
  { id: "aman", name: { id: "Keamanan", en: "Security" }, body: { id: "Akses kartu di pintu utama, CCTV 16 titik di area bersama, dan penjaga malam.", en: "Key-card access at the main door, 16 CCTV points in shared areas, and a night guard." } },
  { id: "bersih", name: { id: "Kebersihan", en: "Housekeeping" }, body: { id: "Area bersama dibersihkan tiap hari. Kamar dibersihkan dua kali seminggu dan sprei diganti tiap minggu.", en: "Shared areas are cleaned daily. Rooms are cleaned twice a week and linen is changed weekly." } },
];

/** Taman Dalam pada tiga waktu, dipakai penggeser waktu di bagian fasilitas. */
export const moments: { id: "siang" | "senja" | "malam"; src: string; time: Text; line: Text }[] = [
  { id: "siang", src: "/media/taman-siang-wide.webp", time: { id: "11.00", en: "11:00 AM" }, line: { id: "Matahari disaring atap kaca, teduh sepanjang siang.", en: "Sun filtered through the glass roof, shaded all day." } },
  { id: "senja", src: "/media/taman-senja-wide.webp", time: { id: "17.45", en: "5:45 PM" }, line: { id: "Cahaya terakhir jatuh ke dinding, lampu mulai menyala.", en: "The last light lands on the wall as the lamps come on." } },
  { id: "malam", src: "/media/taman-malam-wide.webp", time: { id: "20.00", en: "8:00 PM" }, line: { id: "Lampu taman menyala, rumah tetap tenang.", en: "Garden lights on, the house stays quiet." } },
];

export const rules: { title: Text; body: Text }[] = [
  { title: { id: "Tanpa jam malam", en: "No curfew" }, body: { id: "Penghuni keluar masuk kapan saja dengan kartu akses.", en: "Residents come and go at any hour with a key card." } },
  { title: { id: "Tamu sampai 22.00", en: "Guests until 10 PM" }, body: { id: "Tamu diterima di Taman Dalam atau di kamar pukul 08.00 sampai 22.00. Tamu menginap lapor ke pengelola, paling lama dua malam per bulan.", en: "Guests are welcome in the Indoor Garden or your room from 8 AM to 10 PM. Overnight guests are registered with the manager, two nights a month at most." } },
  { title: { id: "Jam tenang 22.00 sampai 06.00", en: "Quiet hours, 10 PM to 6 AM" }, body: { id: "Musik dan obrolan di area bersama dipelankan supaya semua bisa istirahat.", en: "Music and conversation in shared areas are kept low so everyone can rest." } },
  { title: { id: "Bebas asap di dalam", en: "Smoke-free indoors" }, body: { id: "Merokok hanya di teras atap. Kamar dan Taman Dalam bebas asap rokok.", en: "Smoking is on the roof terrace only. Rooms and the Indoor Garden are smoke-free." } },
  { title: { id: "Masak di dapur bersama", en: "Cook in the shared kitchen" }, body: { id: "Di kamar hanya boleh ketel listrik dan penanak nasi kecil.", en: "Only an electric kettle and a small rice cooker are allowed in rooms." } },
  { title: { id: "Tanpa hewan peliharaan", en: "No pets" }, body: { id: "Demi penghuni yang alergi, hewan peliharaan belum bisa kami terima.", en: "For residents with allergies, we cannot accept pets yet." } },
];

export const faqs: { q: Text; a: Text }[] = [
  {
    q: { id: "Apakah listrik sudah termasuk?", en: "Is electricity included?" },
    a: { id: "Belum. Tiap kamar punya meteran token sendiri, jadi kamu hanya membayar yang kamu pakai. Wi-Fi, air, kebersihan kamar, dan parkir motor sudah termasuk sewa.", en: "Not yet. Each room has its own prepaid meter, so you only pay for what you use. Wi-Fi, water, room cleaning and motorbike parking are included in the rent." },
  },
  {
    q: { id: "Berapa lama minimal sewa?", en: "What is the minimum stay?" },
    a: { id: "Satu bulan. Kontrak 3 bulan mendapat potongan 3%, 6 bulan 6%, dan 12 bulan 10% dari sewa kamar.", en: "One month. A 3-month contract gets 3% off the room rent, 6 months 6%, and 12 months 10%." },
  },
  {
    q: { id: "Bagaimana aturan jaminan?", en: "How does the deposit work?" },
    a: { id: "Jaminan sebesar satu bulan sewa kamar, dibayar bersama bulan pertama. Dikembalikan paling lambat tujuh hari setelah kamu keluar, dikurangi kerusakan kalau ada.", en: "The deposit equals one month of room rent, paid together with the first month. It is returned within seven days of moving out, less any damage." },
  },
  {
    q: { id: "Boleh ditempati berdua?", en: "Can two people share a room?" },
    a: { id: "Cendana Suite dan Jati Deluxe bisa untuk dua orang dengan tambahan Rp 750.000 per bulan. Meranti Studio hanya untuk satu orang.", en: "Cendana Suite and Jati Deluxe can take two people for an extra Rp 750,000 a month. Meranti Studio is for one person only." },
  },
  {
    q: { id: "Bagaimana cara survei?", en: "How do viewings work?" },
    a: { id: "Isi formulir survei, pilih tanggal dan jamnya, lalu kirim lewat WhatsApp. Survei berlangsung sekitar 20 menit dan kamu bisa melihat semua tipe yang sedang kosong.", en: "Fill in the viewing form, pick a date and time, then send it on WhatsApp. A viewing takes about 20 minutes and you can see every type that is currently free." },
  },
  {
    q: { id: "Bagaimana cara membayar sewa?", en: "How do I pay rent?" },
    a: { id: "Lewat transfer bank atau QRIS, tiap bulan pada tanggal kamu masuk. Kuitansi dikirim otomatis ke email.", en: "By bank transfer or QRIS, each month on your move-in date. A receipt is emailed automatically." },
  },
  {
    q: { id: "Kapan bisa mulai masuk?", en: "How soon can I move in?" },
    a: { id: "Kamar yang berstatus tersedia bisa ditempati sehari setelah pembayaran pertama. Kamar berstatus dipesan sedang ditahan calon penghuni lain selama tiga hari.", en: "A room marked available can be occupied the day after the first payment. A reserved room is being held for another applicant for three days." },
  },
];

export type PlaceMode = "jalan" | "motor" | "mrt";
export const modeText: Record<PlaceMode, Text> = {
  jalan: { id: "jalan kaki", en: "on foot" },
  motor: { id: "naik motor", en: "by motorbike" },
  mrt: { id: "naik MRT", en: "by MRT" },
};

/** Titik di peta sederhana. x dan y memakai satuan gambar peta (0 sampai 100). Waktu tempuh adalah perkiraan. */
export const places: { id: string; name: Text; kind: Text; minutes: number; mode: PlaceMode; x: number; y: number }[] = [
  { id: "mrt", name: { id: "MRT Cipete Raya", en: "Cipete Raya MRT" }, kind: { id: "Stasiun", en: "Station" }, minutes: 6, mode: "jalan", x: 62, y: 58 },
  { id: "fatmawati", name: { id: "Jl. RS Fatmawati", en: "Jl. RS Fatmawati" }, kind: { id: "Kafe dan minimarket", en: "Cafes and minimarkets" }, minutes: 4, mode: "jalan", x: 62, y: 70 },
  { id: "rs", name: { id: "RSUP Fatmawati", en: "Fatmawati Hospital" }, kind: { id: "Rumah sakit", en: "Hospital" }, minutes: 7, mode: "motor", x: 58, y: 88 },
  { id: "citos", name: { id: "Cilandak Town Square", en: "Cilandak Town Square" }, kind: { id: "Mal", en: "Mall" }, minutes: 8, mode: "motor", x: 82, y: 90 },
  { id: "simatupang", name: { id: "Perkantoran TB Simatupang", en: "TB Simatupang offices" }, kind: { id: "Kawasan kantor", en: "Office district" }, minutes: 10, mode: "motor", x: 34, y: 94 },
  { id: "kemang", name: { id: "Kemang", en: "Kemang" }, kind: { id: "Kuliner dan kafe", en: "Food and cafes" }, minutes: 12, mode: "motor", x: 90, y: 46 },
  { id: "blokm", name: { id: "Blok M", en: "Blok M" }, kind: { id: "3 stasiun", en: "3 stops" }, minutes: 9, mode: "mrt", x: 62, y: 24 },
  { id: "scbd", name: { id: "Senayan dan SCBD", en: "Senayan and SCBD" }, kind: { id: "6 stasiun", en: "6 stops" }, minutes: 15, mode: "mrt", x: 62, y: 8 },
];

/** Letak ADFA Kos di peta. */
export const home = { x: 44, y: 60 };
