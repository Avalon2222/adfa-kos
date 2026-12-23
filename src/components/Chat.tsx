"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import { send } from "@/lib/bus";
import { localAnswer } from "@/lib/chat/engine";
import type { Answer, Section } from "@/lib/chat/engine";
import type { Text } from "@/lib/types";
import { useLang } from "./LangProvider";

type Message = Answer & { role: "user" | "assistant" };

const sectionNames: Record<Section, Text> = {
  kamar: { id: "Lihat tipe kamar", en: "See room types" },
  denah: { id: "Buka denah", en: "Open the floor plan" },
  fasilitas: { id: "Lihat fasilitas", en: "See facilities" },
  biaya: { id: "Buka kalkulator", en: "Open the calculator" },
  lokasi: { id: "Lihat lokasi", en: "See the location" },
  tanya: { id: "Lihat tanya jawab", en: "See the FAQ" },
  survei: { id: "Buka formulir survei", en: "Open the viewing form" },
};

const starters: Text[] = [
  { id: "Kamar apa saja yang kosong?", en: "Which rooms are free?" },
  { id: "Biaya Jati Deluxe 6 bulan berdua", en: "Cost of Jati Deluxe for 6 months, two people" },
  { id: "Budget 4 juta dapat tipe apa?", en: "What fits a 4 million budget?" },
  { id: "Listrik sudah termasuk?", en: "Is electricity included?" },
];

/** Tombol obrolan di pojok kanan bawah. */
export function Chat() {
  const { lang } = useLang();
  const id = lang === "id";
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages, busy]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus({ preventScroll: true });
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  const ask = async (raw: string) => {
    const text = raw.trim().slice(0, 600);
    if (!text || busy) return;
    const turns = [...messages, { role: "user" as const, text }];
    setMessages(turns);
    setDraft("");
    setBusy(true);
    let answer: Message;
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lang, turns: turns.map((turn) => ({ role: turn.role, text: turn.text })) }),
      });
      if (!response.ok) throw new Error(String(response.status));
      const data = (await response.json()) as Answer;
      answer = { role: "assistant", text: data.text, section: data.section, card: data.card };
    } catch {
      // Server tidak terjangkau: jawabannya dihitung langsung di browser.
      answer = { role: "assistant", ...localAnswer(turns, lang) };
    }
    setMessages([...turns, answer]);
    setBusy(false);
  };

  return (
    <div className={`chat${open ? " chat-open" : ""}`}>
      {open ? (
        <div className="chat-panel" role="dialog" aria-label={id ? `Tanya ${site.assistant}` : `Ask ${site.assistant}`}>
          <header>
            <span className="chat-avatar" aria-hidden="true">
              {site.assistant[0]}
            </span>
            <div>
              <b>{site.assistant}</b>
              <small>{id ? "Asisten ADFA Kos · menjawab dari data di halaman ini" : "ADFA Kos assistant · answers from the data on this page"}</small>
            </div>
            <button type="button" aria-label={id ? "Tutup obrolan" : "Close chat"} onClick={() => setOpen(false)}>
              ×
            </button>
          </header>
          <div className="chat-log" ref={logRef} aria-live="polite">
            <div className="bubble bubble-bot">
              <p>
                {id
                  ? `Halo, saya ${site.assistant}. Sebutkan tipe kamar dan lama sewanya untuk rincian biaya, tanyakan kamar yang kosong, atau apa saja soal fasilitas dan aturan rumah.`
                  : `Hello, I am ${site.assistant}. Name a room type and a length of stay for a cost breakdown, ask which rooms are free, or anything about the facilities and house rules.`}
              </p>
            </div>
            {messages.length === 0 ? (
              <div className="chat-starters">
                {starters.map((starter) => (
                  <button key={starter.id} type="button" onClick={() => ask(starter[lang])}>
                    {starter[lang]}
                  </button>
                ))}
              </div>
            ) : null}
            {messages.map((message, index) => (
              <div key={index} className={`bubble bubble-${message.role === "user" ? "user" : "bot"}`}>
                {message.text.split("\n").map((line, lineIndex) => (
                  <p key={lineIndex}>{line}</p>
                ))}
                {message.card ? (
                  <div className="chat-card">
                    <small>{message.card.title}</small>
                    <strong>{message.card.headline}</strong>
                    <ul>
                      {message.card.lines.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                    <a
                      className="btn btn-brass btn-small"
                      href={message.card.kind === "quote" ? "#biaya" : "#denah"}
                      onClick={() => {
                        const card = message.card!;
                        if (card.kind === "quote") send("quote", card.input);
                        else if (card.unit) send("unit", card.unit);
                        else if (card.type) send("plan", card.type);
                        setOpen(false);
                      }}
                    >
                      {message.card.kind === "quote" ? (id ? "Buka di kalkulator" : "Open in the calculator") : id ? "Lihat di denah" : "See on the plan"}
                    </a>
                  </div>
                ) : message.section && message.role === "assistant" ? (
                  <a className="chat-link" href={`#${message.section}`} onClick={() => setOpen(false)}>
                    {sectionNames[message.section][lang]} →
                  </a>
                ) : null}
              </div>
            ))}
            {busy ? (
              <div className="bubble bubble-bot bubble-wait" aria-label={id ? "Sedang mengetik" : "Typing"}>
                <i />
                <i />
                <i />
              </div>
            ) : null}
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void ask(draft);
            }}
          >
            <input ref={inputRef} value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={600} placeholder={id ? "Tulis pertanyaan" : "Type a question"} aria-label={id ? "Pertanyaan" : "Question"} enterKeyHint="send" />
            <button type="submit" disabled={busy || !draft.trim()} aria-label={id ? "Kirim" : "Send"}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </form>
        </div>
      ) : null}
      <button type="button" className="chat-toggle" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 5h16v11H10l-5 4v-4H4z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
        <span>{open ? (id ? "Tutup" : "Close") : id ? `Tanya ${site.assistant}` : `Ask ${site.assistant}`}</span>
      </button>
    </div>
  );
}
