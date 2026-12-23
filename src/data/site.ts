import type { Text } from "../lib/types.ts";

/**
 * Identitas kos. ADFA Kos adalah nama rekaan untuk proyek konsep ini,
 * jadi alamat, nomor, harga, dan angka di bawah hanyalah data contoh.
 */
export const site = {
  name: "ADFA Kos",
  legal: "ADFA Kos Cipete",
  tagline: { id: "Kos eksklusif di Cipete, Jakarta Selatan", en: "Boutique boarding house in Cipete, South Jakarta" } satisfies Text,
  since: 2022,
  /** false = situs masih berupa demo: muncul keterangan proyek konsep dan mesin pencari tidak mengindeks. */
  official: false,
  studio: { name: "ADFA STONES", url: "https://adfa-stones.vercel.app/?ref=adfa-kos" },
  address: {
    street: "Jl. Cendana Raya No. 12",
    area: "Cipete Selatan, Cilandak",
    city: "Jakarta Selatan",
    postal: "12410",
  },
  hours: { id: "Survei setiap hari, 09.00 sampai 19.00 WIB", en: "Viewings every day, 09:00 to 19:00 WIB" } satisfies Text,
  /** Sengaja kosong. Tanpa nomor, tautan WhatsApp membuka pilihan kontak milik pengunjung. */
  whatsapp: "",
  phoneLabel: "021-5550-0124",
  email: "halo@adfakos.example",
  assistant: "Kinan",
} as const;

export const fullAddress = `${site.address.street}, ${site.address.area}, ${site.address.city} ${site.address.postal}`;
