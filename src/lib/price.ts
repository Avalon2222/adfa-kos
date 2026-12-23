import { rooms } from "../data/rooms.ts";
import type { RoomId } from "../data/rooms.ts";
import type { Text } from "./types.ts";

export type AddonId = "laundry" | "mobil" | "harian";
export const addonIds: AddonId[] = ["laundry", "mobil", "harian"];

export const addons: Record<AddonId, { name: Text; note: Text; price: number }> = {
  laundry: { name: { id: "Laundry kiloan", en: "Laundry by weight" }, note: { id: "Sampai 20 kg per bulan, antar ke kamar", en: "Up to 20 kg a month, returned to your room" }, price: 250_000 },
  mobil: { name: { id: "Parkir mobil", en: "Car parking" }, note: { id: "6 slot beratap, sesuai ketersediaan", en: "6 covered slots, subject to availability" }, price: 450_000 },
  harian: { name: { id: "Kebersihan harian", en: "Daily cleaning" }, note: { id: "Kamar dirapikan tiap hari kerja", en: "Room tidied every working day" }, price: 350_000 },
};

/** Tambahan sewa per bulan untuk penghuni kedua (Cendana dan Jati). */
export const secondPerson = 750_000;

export const durations = [1, 3, 6, 12] as const;
export type Duration = (typeof durations)[number];

/** Potongan sewa kamar untuk kontrak yang lebih panjang. Biaya tambahan tidak ikut dipotong. */
export const discountOf: Record<Duration, number> = { 1: 0, 3: 0.03, 6: 0.06, 12: 0.1 };

export type QuoteInput = { type: RoomId; months: Duration; people: 1 | 2; addons: AddonId[] };

export type Quote = {
  input: QuoteInput;
  /** Sewa kamar per bulan sebelum potongan, termasuk tambahan penghuni kedua. */
  rent: number;
  second: number;
  rate: number;
  discount: number;
  extras: { id: AddonId; price: number }[];
  extrasTotal: number;
  /** Yang dibayar tiap bulan. */
  monthly: number;
  /** Jaminan sebesar satu bulan sewa kamar, dikembalikan saat keluar. */
  deposit: number;
  /** Pembayaran pertama: bulan pertama ditambah jaminan. */
  first: number;
  /** Seluruh sewa selama kontrak, tanpa jaminan. */
  total: number;
  /** Hemat dibanding kontrak bulanan selama masa yang sama. */
  saving: number;
};

/** Merapikan masukan: tipe untuk satu orang tidak bisa diisi berdua, dan tambahan tidak boleh ganda. */
export function cleanInput(input: Partial<QuoteInput>): QuoteInput {
  const type: RoomId = input.type && input.type in rooms ? input.type : "jati";
  const months = durations.includes(input.months as Duration) ? (input.months as Duration) : 6;
  const people = input.people === 2 && rooms[type].maxPeople === 2 ? 2 : 1;
  const chosen = addonIds.filter((id) => input.addons?.includes(id));
  return { type, months, people, addons: chosen };
}

export function quote(raw: Partial<QuoteInput>): Quote {
  const input = cleanInput(raw);
  const base = rooms[input.type].price;
  const second = input.people === 2 ? secondPerson : 0;
  const rent = base + second;
  const rate = discountOf[input.months];
  const discount = Math.round((rent * rate) / 1000) * 1000;
  const extras = input.addons.map((id) => ({ id, price: addons[id].price }));
  const extrasTotal = extras.reduce((sum, item) => sum + item.price, 0);
  const monthly = rent - discount + extrasTotal;
  const deposit = base;
  return { input, rent, second, rate, discount, extras, extrasTotal, monthly, deposit, first: monthly + deposit, total: monthly * input.months, saving: discount * input.months };
}

/** Membaca pilihan kalkulator dari alamat halaman: ?tipe=jati&durasi=6&penghuni=2&tambah=laundry,mobil */
export function fromQuery(query: URLSearchParams): Partial<QuoteInput> {
  const input: Partial<QuoteInput> = {};
  const type = query.get("tipe");
  if (type && type in rooms) input.type = type as RoomId;
  const months = Number(query.get("durasi"));
  if (durations.includes(months as Duration)) input.months = months as Duration;
  const people = Number(query.get("penghuni"));
  if (people === 1 || people === 2) input.people = people;
  const extra = query.get("tambah");
  if (extra !== null) input.addons = addonIds.filter((id) => extra.split(",").includes(id));
  return input;
}

export function toQuery(input: QuoteInput): string {
  const query = new URLSearchParams({ tipe: input.type, durasi: String(input.months), penghuni: String(input.people) });
  if (input.addons.length) query.set("tambah", input.addons.join(","));
  return query.toString();
}
