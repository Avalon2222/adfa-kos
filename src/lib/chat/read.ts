import type { RoomId } from "../../data/rooms.ts";
import { addonIds, durations } from "../price.ts";
import type { AddonId, Duration } from "../price.ts";

/** Membaca maksud pengunjung dari teks bebas, dalam bahasa Indonesia maupun Inggris. */

export function readType(text: string): RoomId | undefined {
  const s = text.toLowerCase();
  if (/cendana|suite|sweet/.test(s)) return "cendana";
  if (/\bjati\b|deluxe|delux/.test(s)) return "jati";
  if (/meranti|studio/.test(s)) return "meranti";
  if (/(paling|yang) (murah|kecil|hemat|ringkas|terjangkau)|termurah|terkecil|cheapest|smallest|most affordable|lowest/.test(s)) return "meranti";
  if (/(paling|yang) (besar|luas|mewah|elit|elite|mahal|lapang|bagus)|terbesar|terluas|termahal|termewah|biggest|largest|most (luxurious|expensive)|\bbest\b|balkon|balcony|pantry/.test(s)) return "cendana";
  if (/window seat|(yang|tipe) (tengah|menengah)|mid-?range|middle/.test(s)) return "jati";
  return undefined;
}

/** Lama sewa yang disebut, dalam bulan. Belum dibulatkan ke pilihan kontrak. */
export function readMonthsRaw(text: string): number | undefined {
  const s = text.toLowerCase();
  if (/(satu|se)\s?tahun setengah|satu setengah tahun|a year and a half|one and a half years?/.test(s)) return 18;
  if (/setengah tahun|half a year|six months/.test(s)) return 6;
  if (/se\s?tahun|(?<![\d.,])1 tahun|satu tahun|a year|one year|per year|yearly|tahunan|annual/.test(s)) return 12;
  if (/se\s?bulan|per bulan|bulanan|monthly|a month|per month|one month/.test(s) && !/\d+\s*(bulan|bln|months?)/.test(s)) return 1;
  const match = s.match(/(\d{1,2})\s*(bulan|bln|months?|mos?\b)/);
  if (match) return Number(match[1]);
  const years = s.match(/(\d+(?:[.,]\d)?)\s*(tahun|thn|years?|yrs?)/);
  if (years) return Math.round(Number(years[1]!.replace(",", ".")) * 12);
  return undefined;
}

/** Pilihan kontrak yang paling dekat tanpa melebihi lama sewa yang disebut. */
export function tierOf(months: number): Duration {
  return [...durations].reverse().find((value) => months >= value) ?? 1;
}

export function readPeople(text: string): 1 | 2 | undefined {
  const s = text.toLowerCase();
  if (/berdua|ber-?2\b|2 orang|dua orang|pasangan|pasutri|suami|istri|sama (teman|pacar|adik|kakak)|couple|two people|2 people|two of us|my (wife|husband|partner|friend)|share/.test(s)) return 2;
  if (/sendiri(an)?\b|1 orang|satu orang|alone|by myself|just me|single occupan/.test(s)) return 1;
  return undefined;
}

export function readAddons(text: string): AddonId[] | undefined {
  const s = text.toLowerCase();
  const found = addonIds.filter((id) => {
    if (id === "laundry") return /laundry|londri|cuci (baju|pakaian)|washing service/.test(s);
    if (id === "mobil") return /mobil|\bcar\b|parkir roda (4|empat)/.test(s);
    return /(kebersihan|bersih|dibersihkan|clean(ing|ed)?)\b.{0,24}(harian|tiap hari|setiap hari|daily|every day)|(harian|daily)\b.{0,24}(kebersihan|bersih|clean)/.test(s);
  });
  if (found.length) return found;
  if (/tanpa (tambahan|laundry|parkir)|no extras|without extras/.test(s)) return [];
  return undefined;
}

export function readUnit(text: string): number | undefined {
  // Nomor yang disebut bersama kata "kamar" dibaca apa adanya, supaya nomor yang tidak ada bisa dijelaskan.
  const named = text.toLowerCase().match(/(?:kamar|room|unit|nomor|no\.?)\s*#?(\d{3})(?![\d.,]\d)/);
  if (named) return Number(named[1]);
  const match = text.match(/(?:^|[^\d.,])([1-3]0[1-8])(?![\d.,]\d)/);
  return match ? Number(match[1]) : undefined;
}

export function readFloor(text: string): 1 | 2 | 3 | undefined {
  const s = text.toLowerCase();
  const match = s.match(/(?:lantai|lt\.?|floor|level)\s*([1-3])\b/) ?? s.match(/\b([1-3])(?:st|nd|rd)\s*floor/);
  if (match) return Number(match[1]) as 1 | 2 | 3;
  const word = s.match(/lantai (satu|dua|tiga)\b|\b(first|second|third) floor|floor (one|two|three)\b/);
  if (word) return ({ satu: 1, dua: 2, tiga: 3, first: 1, second: 2, third: 3, one: 1, two: 2, three: 3 } as const)[(word[1] ?? word[2] ?? word[3]) as "satu"];
  if (/lantai (atas|teratas)|top floor|upper floor/.test(s)) return 3;
  if (/lantai (bawah|dasar)|ground floor/.test(s)) return 1;
  return undefined;
}

/** Semua nominal rupiah di sebuah teks: "Rp 4,5 juta", "4jt", "Rp 4.800.000", "4.5 million", "750 ribu". */
export function amountsIn(text: string): number[] {
  const found: number[] = [];
  const pattern = /(?:rp\.?\s*)?(\d{1,3}(?:[.,]\d{3})+|\d+(?:[.,]\d+)?)\s*(juta|jt|million|mio|m\b|ribu|rb|k\b|thousand)(?![a-z])|rp\.?\s*(\d{1,3}(?:[.,]\d{3})+|\d+)/gi;
  for (const match of text.matchAll(pattern)) {
    if (match[3]) {
      found.push(Number(match[3].replace(/[.,]/g, "")));
      continue;
    }
    const raw = match[1]!;
    const value = /^\d{1,3}([.,]\d{3})+$/.test(raw) ? Number(raw.replace(/[.,]/g, "")) : Number(raw.replace(",", "."));
    const unit = match[2]!.toLowerCase();
    found.push(value * (/^(juta|jt|million|mio|m)$/.test(unit) ? 1e6 : 1e3));
  }
  return found;
}

/** Anggaran sewa per bulan yang disebut pengunjung. */
export function readBudget(text: string): number | undefined {
  const s = text.toLowerCase();
  if (!/budget|bujet|anggaran|dana|maks|max|di ?bawah|kurang dari|under|below|up to|sampai|cuma punya|only have|afford/.test(s)) return undefined;
  const amount = amountsIn(text).find((value) => value >= 500_000 && value <= 50_000_000);
  return amount;
}
