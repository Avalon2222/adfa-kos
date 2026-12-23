import type { Text } from "../lib/types.ts";
import type { StopId } from "../tour/timeline.ts";
import type { ShotId } from "../tour/shots.ts";
import type { Format } from "../tour/types.ts";
import type { RoomId } from "./rooms.ts";

export type Scene = {
  id: StopId;
  shot: ShotId;
  eyebrow: Text;
  title: Text;
  /** Bagian judul yang dicetak miring. */
  accent?: Text;
  body: Text;
  room?: RoomId;
  alt: Text;
};

/** Teks tiap perhentian tur. Urutannya sama dengan urutan perhentian di timeline. */
export const scenes: Scene[] = [
  {
    id: "bangunan",
    shot: "fasad-pagi",
    eyebrow: { id: "Kos eksklusif · Cipete, Jakarta Selatan", en: "Boutique boarding house · Cipete, South Jakarta" },
    title: { id: "Pulang ke rumah", en: "Come home to" },
    accent: { id: "yang tenang.", en: "somewhere calm." },
    body: {
      id: "24 kamar, tiga tipe, satu taman dalam. Scroll untuk masuk dan menghabiskan satu hari di sini, dari pagi sampai lampu taman menyala.",
      en: "24 rooms, three types, one indoor garden. Scroll to step inside and spend a day here, from morning until the garden lights come on.",
    },
    alt: { id: "Bangunan ADFA Kos tiga lantai dengan kisi kayu, balkon bertanaman, dan pintu kayu besar saat pagi", en: "The three-storey ADFA Kos building with timber slats, planted balconies and a large wooden door in the morning" },
  },
  {
    id: "taman",
    shot: "taman-siang",
    eyebrow: { id: "Taman Dalam", en: "The Indoor Garden" },
    title: { id: "Semua pintu kamar", en: "Every room door" },
    accent: { id: "menghadap taman.", en: "opens onto the garden." },
    body: {
      id: "Ruang duduk cekung, kolam, dan atap kaca yang menyaring matahari. Tempat penghuni saling kenal tanpa harus janjian.",
      en: "A sunken lounge, a pond, and a glass roof that softens the sun. Where residents get to know each other without planning to.",
    },
    alt: { id: "Taman dalam dua lantai dengan ruang duduk cekung, kolam, pakis, dan atap kaca saat siang", en: "A two-storey indoor garden with a sunken lounge, a pond, ferns and a glass roof at midday" },
  },
  {
    id: "cendana",
    shot: "cendana",
    eyebrow: { id: "Tipe 1 dari 3 · Paling lapang", en: "Type 1 of 3 · The largest" },
    title: { id: "Cendana", en: "Cendana" },
    accent: { id: "Suite", en: "Suite" },
    body: { id: "Balkon pribadi, pantry, dan dinding kisi jati di belakang ranjang king.", en: "A private balcony, a pantry, and a teak slat wall behind a king bed." },
    room: "cendana",
    alt: { id: "Kamar Cendana Suite saat sore", en: "The Cendana Suite room in the afternoon" },
  },
  {
    id: "senja",
    shot: "taman-senja",
    eyebrow: { id: "Senja", en: "Dusk" },
    title: { id: "Sore turun", en: "Evenings arrive" },
    accent: { id: "pelan di sini.", en: "slowly here." },
    body: { id: "Cahaya terakhir masuk lewat atap kaca, lalu lampu dinding menyala satu per satu.", en: "The last light comes through the glass roof, then the wall lamps come on one by one." },
    alt: { id: "Taman dalam saat senja dengan cahaya jingga di dinding", en: "The indoor garden at dusk with orange light on the wall" },
  },
  {
    id: "jati",
    shot: "jati",
    eyebrow: { id: "Tipe 2 dari 3 · Paling seimbang", en: "Type 2 of 3 · The balanced one" },
    title: { id: "Jati", en: "Jati" },
    accent: { id: "Deluxe", en: "Deluxe" },
    body: { id: "Window seat menghadap lampu kota, meja kerja panjang, dan lemari kisi.", en: "A window seat facing the city lights, a long work desk, and a slatted wardrobe." },
    room: "jati",
    alt: { id: "Kamar Jati Deluxe saat petang", en: "The Jati Deluxe room at dusk" },
  },
  {
    id: "malam",
    shot: "taman-malam",
    eyebrow: { id: "Malam", en: "Night" },
    title: { id: "Lampu taman menyala,", en: "Garden lights on," },
    accent: { id: "rumah tetap tenang.", en: "the house stays quiet." },
    body: { id: "Akses kartu 24 jam, penjaga malam, dan CCTV di area bersama.", en: "Key-card access around the clock, a night guard, and CCTV in shared areas." },
    alt: { id: "Taman dalam saat malam dengan lampu taman dan lentera di meja", en: "The indoor garden at night with garden lights and a lantern on the table" },
  },
  {
    id: "meranti",
    shot: "meranti",
    eyebrow: { id: "Tipe 3 dari 3 · Paling ringkas", en: "Type 3 of 3 · The compact one" },
    title: { id: "Meranti", en: "Meranti" },
    accent: { id: "Studio", en: "Studio" },
    body: { id: "Ringkas tapi lengkap: meja melayang di bawah jendela, lemari terbuka, kamar mandi dalam.", en: "Compact but complete: a floating desk under the window, an open wardrobe, an en-suite bathroom." },
    room: "meranti",
    alt: { id: "Kamar Meranti Studio saat malam", en: "The Meranti Studio room at night" },
  },
  {
    id: "penutup",
    shot: "fasad-malam",
    eyebrow: { id: "Sampai ketemu di ADFA Kos", en: "See you at ADFA Kos" },
    title: { id: "Tinggal pilih", en: "All that's left" },
    accent: { id: "kamarnya.", en: "is choosing a room." },
    body: { id: "Lihat kamar yang sedang kosong, hitung biayanya, lalu jadwalkan survei.", en: "See which rooms are free, work out the cost, then book a viewing." },
    alt: { id: "Bangunan ADFA Kos saat malam dengan lampu hangat di tiap jendela", en: "The ADFA Kos building at night with warm light in every window" },
  },
];

/** Bab di rel tur. */
export const chapters: { id: StopId; label: Text }[] = [
  { id: "bangunan", label: { id: "Bangunan", en: "Building" } },
  { id: "taman", label: { id: "Taman Dalam", en: "Garden" } },
  { id: "cendana", label: { id: "Cendana", en: "Cendana" } },
  { id: "jati", label: { id: "Jati", en: "Jati" } },
  { id: "meranti", label: { id: "Meranti", en: "Meranti" } },
  { id: "penutup", label: { id: "Malam", en: "Night" } },
];

export type Spot = { stop: StopId; shot: ShotId; label: Text; at: Record<Format, readonly [number, number] | null>; tag?: boolean };

/** Titik keterangan di dalam adegan. Koordinatnya pecahan foto (u dari kiri, v dari atas). */
export const spots: Spot[] = [
  { stop: "taman", shot: "taman-siang", label: { id: "Jati Deluxe", en: "Jati Deluxe" }, at: { wide: [0.337, 0.5], tall: [0.29, 0.535] }, tag: true },
  { stop: "taman", shot: "taman-siang", label: { id: "Cendana Suite", en: "Cendana Suite" }, at: { wide: [0.4996, 0.5], tall: [0.4997, 0.535] }, tag: true },
  { stop: "taman", shot: "taman-siang", label: { id: "Meranti Studio", en: "Meranti Studio" }, at: { wide: [0.662, 0.5], tall: [0.713, 0.535] }, tag: true },
  { stop: "taman", shot: "taman-siang", label: { id: "Ruang duduk cekung", en: "Sunken lounge" }, at: { wide: [0.5, 0.815], tall: [0.5, 0.84] } },
  { stop: "cendana", shot: "cendana", label: { id: "Ranjang king 180 × 200", en: "King bed 180 × 200" }, at: { wide: [0.5, 0.655], tall: [0.488, 0.613] } },
  { stop: "cendana", shot: "cendana", label: { id: "Balkon pribadi", en: "Private balcony" }, at: { wide: [0.118, 0.6], tall: null } },
  { stop: "cendana", shot: "cendana", label: { id: "Pantry dan meja kerja", en: "Pantry and work desk" }, at: { wide: [0.815, 0.5], tall: null } },
  { stop: "cendana", shot: "cendana", label: { id: "Dinding kisi jati", en: "Teak slat wall" }, at: { wide: null, tall: [0.488, 0.4] } },
  { stop: "jati", shot: "jati", label: { id: "Window seat", en: "Window seat" }, at: { wide: [0.502, 0.612], tall: [0.488, 0.547] } },
  { stop: "jati", shot: "jati", label: { id: "Ranjang queen 160 × 200", en: "Queen bed 160 × 200" }, at: { wide: [0.2, 0.73], tall: [0.2, 0.63] } },
  { stop: "jati", shot: "jati", label: { id: "Meja kerja 180 cm", en: "180 cm work desk" }, at: { wide: [0.8, 0.615], tall: [0.83, 0.54] } },
  { stop: "meranti", shot: "meranti", label: { id: "Meja melayang 200 cm", en: "200 cm floating desk" }, at: { wide: [0.46, 0.595], tall: [0.39, 0.505] } },
  { stop: "meranti", shot: "meranti", label: { id: "Lemari terbuka", en: "Open wardrobe" }, at: { wide: [0.06, 0.5], tall: [0.06, 0.47] } },
  { stop: "meranti", shot: "meranti", label: { id: "Ranjang dengan laci", en: "Bed with drawers" }, at: { wide: [0.88, 0.73], tall: [0.84, 0.545] } },
];

/** Sebutan waktu untuk jam tur. */
export function partOfDay(minutes: number): Text {
  if (minutes < 10 * 60) return { id: "Pagi", en: "Morning" };
  if (minutes < 15 * 60) return { id: "Siang", en: "Midday" };
  if (minutes < 17 * 60 + 30) return { id: "Sore", en: "Afternoon" };
  if (minutes < 19 * 60) return { id: "Senja", en: "Dusk" };
  return { id: "Malam", en: "Night" };
}
