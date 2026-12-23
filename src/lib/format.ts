import type { Lang } from "./types.ts";

function grouped(value: number, separator: string): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, separator);
}

/** Rp 6.500.000 dalam bahasa Indonesia, Rp 6,500,000 dalam bahasa Inggris. */
export function rupiah(value: number, lang: Lang = "id"): string {
  return `Rp ${grouped(value, lang === "id" ? "." : ",")}`;
}

/** Bentuk pendek untuk label: Rp 6,5 jt atau Rp 6.5M. Di bawah satu juta ditulis utuh. */
export function rupiahShort(value: number, lang: Lang = "id"): string {
  if (value < 1_000_000) return rupiah(value, lang);
  const millions = Math.round(value / 100_000) / 10;
  const text = Number.isInteger(millions) ? String(millions) : millions.toFixed(1);
  return lang === "id" ? `Rp ${text.replace(".", ",")} jt` : `Rp ${text}M`;
}

/** Jam dari menit sejak tengah malam: 06.30 atau 6:30 AM. */
export function clockText(minutes: number, lang: Lang = "id"): string {
  const total = Math.round(minutes);
  const hour = Math.floor(total / 60) % 24;
  const minute = total % 60;
  const mm = String(minute).padStart(2, "0");
  if (lang === "id") return `${String(hour).padStart(2, "0")}.${mm}`;
  return `${hour % 12 === 0 ? 12 : hour % 12}:${mm} ${hour < 12 ? "AM" : "PM"}`;
}

const months = {
  id: ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};

/** Tanggal dari teks YYYY-MM-DD, tanpa terpengaruh zona waktu perangkat. */
export function dateText(iso: string, lang: Lang = "id"): string {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  const name = months[lang][month - 1] ?? "";
  return lang === "id" ? `${day} ${name} ${year}` : `${name} ${day}, ${year}`;
}
