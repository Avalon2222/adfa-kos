import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { LangProvider } from "@/components/LangProvider";
import { site } from "@/data/site";
import "./globals.css";
import "./tour.css";
import "./sections.css";

const sans = localFont({ src: "../fonts/jakarta.woff2", variable: "--font-sans", weight: "200 800", display: "swap" });
const serif = localFont({
  src: [
    { path: "../fonts/cormorant.woff2", weight: "300 700", style: "normal" },
    { path: "../fonts/cormorant-italic.woff2", weight: "300 700", style: "italic" },
  ],
  variable: "--font-serif",
  display: "swap",
});

const url =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
const title = `${site.name} · Kos eksklusif di Cipete, Jakarta Selatan`;
const description =
  "Proyek konsep website kos: tur scroll dari depan bangunan, masuk ke taman dalam, lalu keluar masuk tiga tipe kamar dari pagi sampai malam. Ada denah ketersediaan, kalkulator sewa, dan asisten tanya jawab. Nama dan data di dalamnya hanya contoh.";

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: { default: title, template: `%s · ${site.name}` },
  description,
  applicationName: site.name,
  // Safari di iPhone tidak perlu mengubah nomor, tanggal, dan alamat jadi tautan.
  formatDetection: { telephone: false, date: false, address: false, email: false },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    title,
    description,
    url: "/",
    locale: "id_ID",
    alternateLocale: ["en_US"],
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: title }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/og.jpg"] },
  // Selama masih demo, mesin pencari diminta tidak mengindeks.
  robots: site.official ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#17130f", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning className={`${sans.variable} ${serif.variable}`}>
      <head>
        {/* Menandai bahwa JavaScript aktif, supaya tur bisa memakai tata letak adegan sejak awal. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <LangProvider>
          <a className="skip" href="#kamar">
            Lewati ke isi
          </a>
          {children}
        </LangProvider>
      </body>
    </html>
  );
}
