"use client";

import { useEffect, useRef, useState } from "react";
import { roomIds, rooms } from "@/data/rooms";
import { fullAddress, site } from "@/data/site";
import { listen } from "@/lib/bus";
import { dateText } from "@/lib/format";
import { durations } from "@/lib/price";
import type { Text } from "@/lib/types";
import { useLang } from "./LangProvider";

const hours: string[] = ["09.00", "10.00", "11.00", "13.00", "14.00", "15.00", "16.00", "17.00", "18.00"];

const moves: Text[] = [
  { id: "Secepatnya", en: "As soon as possible" },
  { id: "Bulan ini", en: "This month" },
  { id: "Bulan depan", en: "Next month" },
  { id: "Masih melihat-lihat", en: "Just looking" },
];

type Form = { name: string; phone: string; type: string; unit: string; months: string; move: string; date: string; hour: string; note: string };
const EMPTY: Form = { name: "", phone: "", type: "", unit: "", months: "", move: "", date: "", hour: "", note: "" };
const STORE = "kos:survei";

/** Formulir survei. Tidak ada data yang dikirim ke server: pesan disusun lalu dibuka di WhatsApp pengunjung. */
export function Contact() {
  const { t, lang } = useLang();
  const id = lang === "id";
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [today, setToday] = useState("");
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const now = new Date();
    setToday(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`);
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORE) ?? "null") as Partial<Form> | null;
      if (saved && typeof saved === "object") setForm((current) => ({ ...current, ...Object.fromEntries(Object.entries(saved).filter(([key, value]) => key in EMPTY && typeof value === "string")) }));
    } catch {
      // Penyimpanan lokal tidak tersedia: formulir tetap berfungsi tanpa draf.
    }
    return listen("survey", (detail) => {
      setMessage("");
      setForm((current) => ({
        ...current,
        type: detail.type ?? current.type,
        unit: detail.unit ? String(detail.unit) : detail.type && detail.type !== current.type ? "" : current.unit,
        months: detail.months ? String(detail.months) : current.months,
        note: detail.note ?? current.note,
      }));
    });
  }, []);

  const set = (key: keyof Form, value: string) => {
    setForm((current) => {
      const next = { ...current, [key]: value };
      try {
        window.localStorage.setItem(STORE, JSON.stringify(next));
      } catch {
        // Abaikan: draf hanya kenyamanan tambahan.
      }
      return next;
    });
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const submit = () => {
    const found: Partial<Record<keyof Form, string>> = {};
    if (form.name.trim().length < 2) found.name = id ? "Isi nama kamu." : "Please enter your name.";
    const digits = form.phone.replace(/\D/g, "");
    if (digits.length < 9 || digits.length > 15) found.phone = id ? "Isi nomor WhatsApp yang aktif, misalnya 0812 3456 7890." : "Enter an active WhatsApp number, e.g. 0812 3456 7890.";
    if (!form.type) found.type = id ? "Pilih tipe kamar yang ingin dilihat." : "Choose the room type you want to see.";
    if (!form.date) found.date = id ? "Pilih tanggal survei." : "Pick a viewing date.";
    else if (today && form.date < today) found.date = id ? "Tanggal survei sudah lewat." : "That date has already passed.";
    if (!form.hour) found.hour = id ? "Pilih jam survei." : "Pick a viewing time.";
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(`f-${Object.keys(found)[0]!}`)?.focus();
      return;
    }
    const room = roomIds.find((value) => value === form.type);
    const lines = [
      id ? `Halo ${site.name}, saya ingin survei kamar.` : `Hello ${site.name}, I would like to book a viewing.`,
      "",
      `${id ? "Nama" : "Name"}: ${form.name.trim()}`,
      `WhatsApp: ${form.phone.trim()}`,
      `${id ? "Tipe kamar" : "Room type"}: ${room ? rooms[room].name : id ? "Semua tipe yang kosong" : "Any free type"}${form.unit ? ` (${id ? "kamar" : "room"} ${form.unit})` : ""}`,
      `${id ? "Jadwal survei" : "Viewing"}: ${dateText(form.date, lang)}, ${form.hour} WIB`,
      form.months ? `${id ? "Rencana sewa" : "Planned stay"}: ${form.months} ${id ? "bulan" : form.months === "1" ? "month" : "months"}` : "",
      form.move ? `${id ? "Rencana masuk" : "Move-in"}: ${form.move}` : "",
      form.note.trim() ? `${id ? "Catatan" : "Notes"}: ${form.note.trim()}` : "",
    ].filter((line, index) => line || index === 1);
    setMessage(lines.join("\n"));
    requestAnimationFrame(() => done.current?.focus());
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt(id ? "Salin pesan ini" : "Copy this message", message);
    }
  };

  const field = (key: keyof Form) => ({
    id: `f-${key}`,
    value: form[key],
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `e-${key}` : undefined,
  });
  const error = (key: keyof Form) =>
    errors[key] ? (
      <p className="field-error" id={`e-${key}`}>
        {errors[key]}
      </p>
    ) : null;

  return (
    <section className="sec sec-dark contact-sec" id="survei">
      <div className="wrap contact">
        <div className="contact-side" data-reveal>
          <p className="eyebrow">{id ? "Jadwalkan survei" : "Book a viewing"}</p>
          <h2>
            {id ? "Lihat langsung," : "See it in person,"} <em>{id ? "baru putuskan." : "then decide."}</em>
          </h2>
          <p>{id ? "Survei berlangsung sekitar 20 menit. Kamu bisa melihat Taman Dalam, area bersama, dan semua tipe kamar yang sedang kosong." : "A viewing takes about 20 minutes. You can see the Indoor Garden, the shared areas and every room type that is currently free."}</p>
          <dl className="contact-info">
            <div>
              <dt>{id ? "Alamat" : "Address"}</dt>
              <dd>{fullAddress}</dd>
            </div>
            <div>
              <dt>{id ? "Jam survei" : "Viewing hours"}</dt>
              <dd>{t(site.hours)}</dd>
            </div>
            <div>
              <dt>{id ? "Telepon" : "Phone"}</dt>
              <dd>{site.phoneLabel}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{site.email}</dd>
            </div>
          </dl>
        </div>

        <div className="contact-card" data-reveal>
          {message ? (
            <div className="contact-done" ref={done} tabIndex={-1}>
              <p className="label">{id ? "Pesan siap dikirim" : "Message ready"}</p>
              <h3>{id ? "Tinggal kirim lewat WhatsApp." : "Just send it on WhatsApp."}</h3>
              <pre>{message}</pre>
              <div className="contact-actions">
                <a className="btn btn-brass" href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener">
                  {id ? "Buka WhatsApp" : "Open WhatsApp"}
                </a>
                <button type="button" className="btn btn-outline" onClick={copy}>
                  {copied ? (id ? "Tersalin" : "Copied") : id ? "Salin pesan" : "Copy message"}
                </button>
                <button type="button" className="btn btn-outline" onClick={() => setMessage("")}>
                  {id ? "Ubah isian" : "Edit details"}
                </button>
              </div>
              <p className="contact-fine">{id ? "Karena ini situs demo, nomor tujuan sengaja dikosongkan: WhatsApp akan meminta kamu memilih kontak sendiri." : "As this is a demo site the recipient is left blank on purpose: WhatsApp will ask you to choose a contact."}</p>
            </div>
          ) : (
            <form
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                submit();
              }}
            >
              <div className="field">
                <label htmlFor="f-name">{id ? "Nama" : "Name"}</label>
                <input {...field("name")} autoComplete="name" maxLength={80} onChange={(event) => set("name", event.target.value)} />
                {error("name")}
              </div>
              <div className="field">
                <label htmlFor="f-phone">{id ? "Nomor WhatsApp" : "WhatsApp number"}</label>
                <input {...field("phone")} type="tel" inputMode="tel" autoComplete="tel" maxLength={20} placeholder="0812 3456 7890" onChange={(event) => set("phone", event.target.value)} />
                {error("phone")}
              </div>
              <div className="field">
                <label htmlFor="f-type">{id ? "Tipe kamar" : "Room type"}</label>
                <select
                  {...field("type")}
                  onChange={(event) => {
                    set("type", event.target.value);
                    set("unit", "");
                  }}
                >
                  <option value="">{id ? "Pilih" : "Choose"}</option>
                  {roomIds.map((value) => (
                    <option key={value} value={value}>
                      {rooms[value].name}
                    </option>
                  ))}
                  <option value="semua">{id ? "Semua tipe yang kosong" : "Any free type"}</option>
                </select>
                {form.unit ? <p className="field-hint">{id ? `Untuk kamar ${form.unit}, dipilih dari denah.` : `For room ${form.unit}, chosen on the plan.`}</p> : null}
                {error("type")}
              </div>
              <div className="field">
                <label htmlFor="f-months">
                  {id ? "Rencana lama sewa" : "Planned stay"} <span>{id ? "opsional" : "optional"}</span>
                </label>
                <select {...field("months")} onChange={(event) => set("months", event.target.value)}>
                  <option value="">{id ? "Pilih" : "Choose"}</option>
                  {durations.map((value) => (
                    <option key={value} value={value}>
                      {value} {id ? "bulan" : value === 1 ? "month" : "months"}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="f-date">{id ? "Tanggal survei" : "Viewing date"}</label>
                <input {...field("date")} type="date" min={today || undefined} onChange={(event) => set("date", event.target.value)} />
                {error("date")}
              </div>
              <div className="field">
                <label htmlFor="f-hour">{id ? "Jam survei" : "Viewing time"}</label>
                <select {...field("hour")} onChange={(event) => set("hour", event.target.value)}>
                  <option value="">{id ? "Pilih" : "Choose"}</option>
                  {hours.map((value) => (
                    <option key={value} value={value}>
                      {value} WIB
                    </option>
                  ))}
                </select>
                {error("hour")}
              </div>
              <div className="field field-wide">
                <label htmlFor="f-move">
                  {id ? "Rencana masuk" : "Move-in"} <span>{id ? "opsional" : "optional"}</span>
                </label>
                <select {...field("move")} onChange={(event) => set("move", event.target.value)}>
                  <option value="">{id ? "Pilih" : "Choose"}</option>
                  {moves.map((item) => (
                    <option key={item.id} value={t(item)}>
                      {t(item)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field field-wide">
                <label htmlFor="f-note">
                  {id ? "Catatan" : "Notes"} <span>{id ? "opsional" : "optional"}</span>
                </label>
                <textarea {...field("note")} rows={3} maxLength={600} placeholder={id ? "Contoh: kerja di TB Simatupang, bawa motor, ingin kamar di lantai atas." : "e.g. I work on TB Simatupang, ride a motorbike, and would like an upper-floor room."} onChange={(event) => set("note", event.target.value)} />
              </div>
              <div className="field field-wide contact-submit">
                <button type="submit" className="btn btn-brass">
                  {id ? "Susun pesan survei" : "Prepare my viewing request"}
                </button>
                <p className="contact-fine">{id ? "Isian tidak dikirim ke server mana pun. Pesan disusun di perangkatmu, lalu kamu sendiri yang mengirimnya lewat WhatsApp." : "Nothing is sent to any server. The message is put together on your device and you send it yourself on WhatsApp."}</p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
