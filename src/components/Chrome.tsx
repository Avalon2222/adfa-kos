"use client";

import { useEffect, useState } from "react";
import { roomIds, rooms } from "@/data/rooms";
import { fullAddress, site } from "@/data/site";
import type { Text } from "@/lib/types";
import { useLang } from "./LangProvider";

const nav: { href: string; label: Text }[] = [
  { href: "#kamar", label: { id: "Kamar", en: "Rooms" } },
  { href: "#denah", label: { id: "Denah", en: "Floor plan" } },
  { href: "#fasilitas", label: { id: "Fasilitas", en: "Facilities" } },
  { href: "#biaya", label: { id: "Biaya", en: "Cost" } },
  { href: "#lokasi", label: { id: "Lokasi", en: "Location" } },
  { href: "#tanya", label: { id: "Tanya jawab", en: "FAQ" } },
];

/** Pintu melengkung yang terbuka: tanda yang sama dengan tur di awal halaman. */
export function Mark() {
  return (
    <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <path d="M5 25V12.5a9 9 0 0 1 18 0V25" />
      <path d="M14 3.5V25" opacity="0.55" />
      <path d="M2.5 25h23" strokeLinecap="round" />
      <circle cx="11" cy="15.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LangSwitch() {
  const { lang, setLang } = useLang();
  return (
    <div className="lang" role="group" aria-label={lang === "id" ? "Bahasa" : "Language"}>
      <button type="button" aria-pressed={lang === "id"} onClick={() => setLang("id")}>
        ID
      </button>
      <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")}>
        EN
      </button>
    </div>
  );
}

export function Header() {
  const { t, lang } = useLang();
  const id = lang === "id";
  const [open, setOpen] = useState(false);
  const [away, setAway] = useState(false);
  const [over, setOver] = useState(true);
  const [active, setActive] = useState("");

  useEffect(() => {
    let last = window.scrollY;
    const tour = document.getElementById("tur");
    const onScroll = () => {
      const now = window.scrollY;
      // Kepala halaman menyingkir saat scroll turun supaya tidak menutupi adegan, lalu kembali saat scroll naik.
      if (Math.abs(now - last) > 6) setAway(now > last && now > 200);
      last = now;
      // Selama tur masih di balik kepala halaman, kepala halaman dibuat tembus pandang.
      setOver(tour ? tour.getBoundingClientRect().bottom > 72 : false);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const targets = nav.map((item) => document.querySelector(item.href)).filter((node): node is Element => Boolean(node));
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(`#${entry.target.id}`);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    targets.forEach((target) => watcher.observe(target));
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("keydown", close);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header className={`top${away && !open ? " is-away" : ""}${over && !open ? " is-over" : ""}`}>
        {site.official ? null : (
          <p className="top-note">
            {id ? "Proyek konsep oleh" : "A concept project by"}{" "}
            <a href={site.studio.url} target="_blank" rel="noopener">
              {site.studio.name}
            </a>
            <span>{id ? " · kos, harga, dan ketersediaan di sini adalah data contoh" : " · the house, prices and availability here are sample data"}</span>
          </p>
        )}
        <div className="top-bar">
          <a className="brand" href="#tur" onClick={() => setOpen(false)}>
            <Mark />
            <span>
              ADFA <i>Kos</i>
            </span>
          </a>
          <nav className="top-nav" aria-label={id ? "Navigasi utama" : "Main navigation"}>
            {nav.map((item) => (
              <a key={item.href} href={item.href} aria-current={active === item.href ? "true" : undefined}>
                {t(item.label)}
              </a>
            ))}
          </nav>
          <LangSwitch />
          <a className="btn btn-brass btn-small top-cta" href="#survei">
            {id ? "Jadwalkan survei" : "Book a viewing"}
          </a>
          <button type="button" className="menu-btn" aria-expanded={open} aria-controls="menu-sheet" aria-label="Menu" onClick={() => setOpen((value) => !value)}>
            <span />
          </button>
        </div>
      </header>
      <div className={`sheet${open ? " is-open" : ""}`} id="menu-sheet" aria-hidden={!open}>
        {nav.map((item, index) => (
          <a key={item.href} href={item.href} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>
            <span>0{index + 1}</span>
            {t(item.label)}
          </a>
        ))}
        <a className="btn btn-brass" href="#survei" tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>
          {id ? "Jadwalkan survei" : "Book a viewing"}
        </a>
      </div>
    </>
  );
}

export function Footer() {
  const { t, lang } = useLang();
  const id = lang === "id";
  return (
    <footer className="foot">
      <div className="wrap foot-grid">
        <div className="foot-brand">
          <a className="brand" href="#tur">
            <Mark />
            <span>
              ADFA <i>Kos</i>
            </span>
          </a>
          <p>{id ? "Kos eksklusif 24 kamar di Cipete, Jakarta Selatan. Tiga tipe kamar mengelilingi satu taman dalam, enam menit jalan kaki dari MRT." : "A 24-room boutique boarding house in Cipete, South Jakarta. Three room types around one indoor garden, a six-minute walk from the MRT."}</p>
        </div>
        <div>
          <h3 className="label">{id ? "Tipe kamar" : "Room types"}</h3>
          <ul>
            {roomIds.map((room) => (
              <li key={room}>
                <a href={`#kamar-${room}`}>{rooms[room].name}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="label">{id ? "Jelajahi" : "Explore"}</h3>
          <ul>
            <li>
              <a href="#tur">{id ? "Tur satu hari" : "The one-day tour"}</a>
            </li>
            {nav.slice(1).map((item) => (
              <li key={item.href}>
                <a href={item.href}>{t(item.label)}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="label">{id ? "Alamat" : "Address"}</h3>
          <ul>
            <li>{fullAddress}</li>
            <li>{t(site.hours)}</li>
            <li>
              {site.phoneLabel} · {site.email}
            </li>
          </ul>
        </div>
      </div>
      <div className="wrap foot-base">
        <p>
          © 2026 {site.name}. {id ? "Proyek konsep oleh" : "A concept project by"}{" "}
          <a href={site.studio.url} target="_blank" rel="noopener">
            {site.studio.name}
          </a>
          . {id ? "Nama kos, alamat, harga, dan ketersediaan kamar adalah data contoh." : "The house name, address, prices and room availability are sample data."}
        </p>
        <p>{id ? "Semua gambar adalah render ilustrasi." : "All images are illustrative renders."}</p>
      </div>
    </footer>
  );
}
