import type { Text } from "../lib/types.ts";

export type RoomId = "cendana" | "jati" | "meranti";
export const roomIds: RoomId[] = ["cendana", "jati", "meranti"];

export type Detail = { src: string; alt: Text; caption: Text };

export type Room = {
  id: RoomId;
  name: string;
  /** Urutan dari yang paling lapang. */
  rank: Text;
  size: number;
  bed: Text;
  bedSize: string;
  /** Sewa per bulan untuk satu penghuni. */
  price: number;
  maxPeople: 1 | 2;
  /** Jam yang cocok dengan cahaya di fotonya. */
  mood: Text;
  line: Text;
  body: Text;
  /** Empat hal yang paling membedakan tipe ini. */
  highlights: Text[];
  /** Isi kamar selengkapnya. */
  items: Text[];
  photo: { wide: string; tall: string; alt: Text };
  details: Detail[];
};

export const rooms: Record<RoomId, Room> = {
  cendana: {
    id: "cendana",
    name: "Cendana Suite",
    rank: { id: "Paling lapang", en: "The largest" },
    size: 35,
    bed: { id: "King bed", en: "King bed" },
    bedSize: "180 × 200 cm",
    price: 6_500_000,
    maxPeople: 2,
    mood: { id: "Sore, 16.30", en: "Afternoon, 4:30 PM" },
    line: { id: "Balkon pribadi, pantry, dan dinding kisi jati di belakang ranjang.", en: "A private balcony, a pantry, and a teak slat wall behind the bed." },
    body: {
      id: "Tipe terbesar di rumah ini. Pintu geser kaca membuka ke balkon dengan pohon palem, jadi kamar terang sepanjang hari tanpa perlu menyalakan lampu. Ada sudut pantry untuk membuat kopi sendiri dan kursi baca di dekat jendela.",
      en: "The largest type in the house. Glass sliding doors open onto a balcony with palms, so the room stays bright all day without switching a light on. There is a pantry corner for making your own coffee and a reading chair by the window.",
    },
    highlights: [
      { id: "Balkon pribadi", en: "Private balcony" },
      { id: "Pantry dengan kulkas mini", en: "Pantry with mini fridge" },
      { id: "Rain shower dan water heater", en: "Rain shower and water heater" },
      { id: "Bisa untuk 2 orang", en: "Fits two people" },
    ],
    items: [
      { id: "Ranjang king 180 × 200 cm dengan sprei hotel", en: "King bed 180 × 200 cm with hotel linen" },
      { id: "Kamar mandi dalam, rain shower, water heater", en: "En-suite bathroom, rain shower, water heater" },
      { id: "AC inverter dan kipas plafon", en: "Inverter AC and ceiling fan" },
      { id: "Smart TV 43 inci", en: "43-inch smart TV" },
      { id: "Pantry: kulkas mini, ketel, wastafel", en: "Pantry: mini fridge, kettle, sink" },
      { id: "Meja kerja, kursi ergonomis, kursi baca", en: "Work desk, ergonomic chair, reading chair" },
      { id: "Lemari tanam tiga pintu", en: "Built-in three-door wardrobe" },
      { id: "Balkon dengan kursi rotan", en: "Balcony with a rattan chair" },
    ],
    photo: {
      wide: "/media/cendana-wide.webp",
      tall: "/media/cendana-tall.webp",
      alt: { id: "Kamar Cendana Suite dengan ranjang king, dinding kisi kayu, dan balkon berpohon palem saat sore", en: "Cendana Suite room with a king bed, a wooden slat wall, and a balcony with palms in the afternoon" },
    },
    details: [
      { src: "/media/detail-cendana-1.webp", alt: { id: "Ranjang king dengan lampu gantung kuningan", en: "King bed with brass pendant lamps" }, caption: { id: "Ranjang king dan dinding kisi jati", en: "King bed and teak slat wall" } },
      { src: "/media/detail-cendana-2.webp", alt: { id: "Balkon dengan kursi rotan dan pohon palem", en: "Balcony with a rattan chair and palms" }, caption: { id: "Balkon pribadi", en: "Private balcony" } },
      { src: "/media/detail-cendana-3.webp", alt: { id: "Sudut pantry dengan ketel tembaga dan meja kerja", en: "Pantry corner with a copper kettle and work desk" }, caption: { id: "Pantry dan meja kerja", en: "Pantry and work desk" } },
    ],
  },
  jati: {
    id: "jati",
    name: "Jati Deluxe",
    rank: { id: "Paling seimbang", en: "The balanced one" },
    size: 24,
    bed: { id: "Queen bed", en: "Queen bed" },
    bedSize: "160 × 200 cm",
    price: 4_800_000,
    maxPeople: 2,
    mood: { id: "Petang, 18.30", en: "Dusk, 6:30 PM" },
    line: { id: "Window seat menghadap lampu kota, meja kerja panjang, lemari kisi.", en: "A window seat facing the city lights, a long work desk, a slatted wardrobe." },
    body: {
      id: "Pilihan paling banyak diminati. Jendela lebar dengan bangku empuk di bawahnya jadi tempat favorit untuk membaca atau sekadar melihat langit berubah warna. Meja kerjanya cukup panjang untuk laptop dan monitor tambahan.",
      en: "The type most people ask for. A wide window with a cushioned bench under it becomes the favourite spot for reading or just watching the sky change colour. The desk is long enough for a laptop and a second monitor.",
    },
    highlights: [
      { id: "Window seat", en: "Window seat" },
      { id: "Meja kerja 180 cm", en: "180 cm work desk" },
      { id: "Kamar mandi dalam", en: "En-suite bathroom" },
      { id: "Bisa untuk 2 orang", en: "Fits two people" },
    ],
    items: [
      { id: "Ranjang queen 160 × 200 cm dengan sprei hotel", en: "Queen bed 160 × 200 cm with hotel linen" },
      { id: "Kamar mandi dalam dengan water heater", en: "En-suite bathroom with water heater" },
      { id: "AC inverter", en: "Inverter AC" },
      { id: "Smart TV 32 inci", en: "32-inch smart TV" },
      { id: "Window seat dengan laci simpan", en: "Window seat with storage drawers" },
      { id: "Meja kerja 180 cm dan rak dinding", en: "180 cm work desk and wall shelves" },
      { id: "Lemari kisi dua pintu", en: "Two-door slatted wardrobe" },
    ],
    photo: {
      wide: "/media/jati-wide.webp",
      tall: "/media/jati-tall.webp",
      alt: { id: "Kamar Jati Deluxe dengan ranjang queen, window seat, dan pemandangan kota saat petang", en: "Jati Deluxe room with a queen bed, a window seat, and a city view at dusk" },
    },
    details: [
      { src: "/media/detail-jati-1.webp", alt: { id: "Window seat dengan bantal dan langit biru petang", en: "Window seat with cushions and a blue dusk sky" }, caption: { id: "Window seat", en: "Window seat" } },
      { src: "/media/detail-jati-2.webp", alt: { id: "Ranjang queen dengan lampu dinding", en: "Queen bed with wall lamps" }, caption: { id: "Ranjang queen", en: "Queen bed" } },
      { src: "/media/detail-jati-3.webp", alt: { id: "Meja kerja kayu dengan lampu baca dan rak dinding", en: "Wooden work desk with a reading lamp and wall shelves" }, caption: { id: "Meja kerja dan rak", en: "Work desk and shelves" } },
    ],
  },
  meranti: {
    id: "meranti",
    name: "Meranti Studio",
    rank: { id: "Paling ringkas", en: "The compact one" },
    size: 16,
    bed: { id: "Super single", en: "Super single" },
    bedSize: "120 × 200 cm",
    price: 3_600_000,
    maxPeople: 1,
    mood: { id: "Malam, 21.00", en: "Night, 9:00 PM" },
    line: { id: "Ringkas tapi lengkap: meja belajar melayang, lemari terbuka, kamar mandi dalam.", en: "Compact but complete: a floating desk, an open wardrobe, an en-suite bathroom." },
    body: {
      id: "Dirancang untuk satu orang yang butuh kamar rapi dan fokus. Meja melayang memanjang di bawah jendela, papan pasak di dinding menampung barang kecil, dan laci di bawah ranjang menambah ruang simpan.",
      en: "Designed for one person who wants a tidy, focused room. A floating desk runs under the window, a pegboard keeps small things in place, and drawers under the bed add storage.",
    },
    highlights: [
      { id: "Meja belajar melayang", en: "Floating desk" },
      { id: "Laci di bawah ranjang", en: "Drawers under the bed" },
      { id: "Kamar mandi dalam", en: "En-suite bathroom" },
      { id: "Untuk 1 orang", en: "For one person" },
    ],
    items: [
      { id: "Ranjang super single 120 × 200 cm dengan laci", en: "Super single bed 120 × 200 cm with drawers" },
      { id: "Kamar mandi dalam dengan water heater", en: "En-suite bathroom with water heater" },
      { id: "AC inverter", en: "Inverter AC" },
      { id: "Meja melayang 200 cm dan papan pasak", en: "200 cm floating desk and pegboard" },
      { id: "Lemari terbuka dan cermin berdiri", en: "Open wardrobe and standing mirror" },
      { id: "Lampu gantung rotan", en: "Rattan pendant lamp" },
    ],
    photo: {
      wide: "/media/meranti-wide.webp",
      tall: "/media/meranti-tall.webp",
      alt: { id: "Kamar Meranti Studio dengan meja melayang di bawah jendela, lemari terbuka, dan lampu rotan saat malam", en: "Meranti Studio room with a floating desk under the window, an open wardrobe, and a rattan lamp at night" },
    },
    details: [
      { src: "/media/detail-meranti-1.webp", alt: { id: "Meja melayang dengan laptop dan papan pasak", en: "Floating desk with a laptop and pegboard" }, caption: { id: "Meja belajar dan papan pasak", en: "Desk and pegboard" } },
      { src: "/media/detail-meranti-2.webp", alt: { id: "Lemari terbuka dengan handuk dan cermin berdiri", en: "Open wardrobe with towels and a standing mirror" }, caption: { id: "Lemari terbuka", en: "Open wardrobe" } },
      { src: "/media/detail-meranti-3.webp", alt: { id: "Ranjang super single dengan selimut terakota", en: "Super single bed with a terracotta throw" }, caption: { id: "Ranjang dengan laci", en: "Bed with drawers" } },
    ],
  },
};

/** Sudah termasuk di harga sewa semua tipe. */
export const included: Text[] = [
  { id: "Wi-Fi 100 Mbps", en: "100 Mbps Wi-Fi" },
  { id: "Air bersih", en: "Water" },
  { id: "Kebersihan kamar 2 kali seminggu", en: "Room cleaning twice a week" },
  { id: "Ganti sprei tiap minggu", en: "Fresh linen every week" },
  { id: "Parkir motor", en: "Motorbike parking" },
  { id: "Dapur dan ruang kerja bersama", en: "Shared kitchen and work room" },
];

export type Side = "utara" | "timur" | "selatan" | "barat";
export type Status = "tersedia" | "dipesan" | "terisi";

export type Unit = {
  /** Nomor kamar: lantai diikuti urutan searah jarum jam dari sudut barat laut. */
  no: number;
  floor: 1 | 2 | 3;
  slot: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  type: RoomId;
  side: Side;
  status: Status;
  /** Untuk kamar terisi yang kontraknya segera habis: tanggal kamar kosong lagi (YYYY-MM-DD). */
  freeFrom?: string;
};

export const sideText: Record<Side, Text> = {
  utara: { id: "Sisi utara, jendela ke taman belakang", en: "North side, window to the back garden" },
  timur: { id: "Sisi timur, dapat matahari pagi", en: "East side, gets the morning sun" },
  selatan: { id: "Sisi selatan, menghadap jalan depan", en: "South side, facing the street" },
  barat: { id: "Sisi barat, dapat cahaya sore", en: "West side, gets the afternoon light" },
};

export const statusText: Record<Status, Text> = {
  tersedia: { id: "Tersedia", en: "Available" },
  dipesan: { id: "Dipesan", en: "Reserved" },
  terisi: { id: "Terisi", en: "Occupied" },
};

const slotSide: Record<Unit["slot"], Side> = { 1: "utara", 2: "utara", 3: "utara", 4: "timur", 5: "timur", 6: "selatan", 7: "barat", 8: "barat" };

/** Tipe kamar per urutan. Di lantai 1, sisi selatan dipakai lobi sehingga kamarnya tipe Jati yang lebih kecil. */
const layout: Record<1 | 2 | 3, RoomId[]> = {
  1: ["jati", "cendana", "meranti", "meranti", "meranti", "jati", "meranti", "meranti"],
  2: ["jati", "cendana", "meranti", "jati", "meranti", "cendana", "meranti", "jati"],
  3: ["jati", "cendana", "meranti", "jati", "meranti", "cendana", "meranti", "jati"],
};

/** Data contoh ketersediaan. */
const state: Record<number, Status | { freeFrom: string }> = {
  101: "terisi",
  102: { freeFrom: "2027-02-01" },
  103: "terisi",
  104: "tersedia",
  105: "terisi",
  106: "tersedia",
  107: "terisi",
  108: "tersedia",
  201: "terisi",
  202: "tersedia",
  203: "terisi",
  204: "tersedia",
  205: "tersedia",
  206: "dipesan",
  207: "terisi",
  208: "terisi",
  301: "tersedia",
  302: "terisi",
  303: "tersedia",
  304: "dipesan",
  305: { freeFrom: "2027-01-15" },
  306: "tersedia",
  307: "terisi",
  308: "terisi",
};

export const units: Unit[] = ([1, 2, 3] as const).flatMap((floor) =>
  layout[floor].map((type, index) => {
    const slot = (index + 1) as Unit["slot"];
    const no = floor * 100 + slot;
    const entry = state[no] ?? "terisi";
    return typeof entry === "string" ? { no, floor, slot, type, side: slotSide[slot], status: entry } : { no, floor, slot, type, side: slotSide[slot], status: "terisi" as const, freeFrom: entry.freeFrom };
  }),
);

export const findUnit = (no: number): Unit | undefined => units.find((unit) => unit.no === no);
export const unitsOf = (type: RoomId): Unit[] => units.filter((unit) => unit.type === type);
export const freeUnits = (type?: RoomId): Unit[] => units.filter((unit) => unit.status === "tersedia" && (!type || unit.type === type));
