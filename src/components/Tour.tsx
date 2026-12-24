"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { freeUnits, rooms, units } from "@/data/rooms";
import { chapters, partOfDay, scenes, spots } from "@/data/tur";
import { listen, send } from "@/lib/bus";
import { clockText, rupiahShort } from "@/lib/format";
import { rangeOf, screens } from "@/tour/timeline";
import { band, useTour } from "@/tour/useTour";
import { useLang } from "./LangProvider";

const bands = scenes.map((scene, index) => {
  const { from, to } = rangeOf(scene.id);
  const a = index === 0 ? -1 : from - 0.002;
  const b = index === 0 ? -0.5 : from + 0.012;
  const last = index === scenes.length - 1;
  return [a, b, last ? 2 : to - 0.004, last ? 3 : to + 0.011] as const;
});

const marks = chapters.map((chapter) => rangeOf(chapter.id));
const spotRanges = spots.map((spot) => rangeOf(spot.stop));

/**
 * Tur scroll: satu hari di ADFA Kos. Kamera masuk lewat pintu utama, berhenti di Taman Dalam,
 * lalu keluar masuk tiga tipe kamar sampai malam. Tanpa WebGL, bagian ini menjadi deretan foto.
 */
export function Tour() {
  const { t, lang } = useLang();
  const id = lang === "id";
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const part = useRef<HTMLSpanElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const spotNodes = useRef<(HTMLButtonElement | null)[]>([]);
  const chapterNodes = useRef<(HTMLButtonElement | null)[]>([]);
  const shown = useRef({ clock: "", part: "", chapter: -1, night: "", shade: "" });
  const textBoxes = useRef<Record<string, [number, number, number, number]>>({});
  const langRef = useRef(lang);
  langRef.current = lang;
  const [open, setOpen] = useState(-1);

  const { mode, jump } = useTour({
    root,
    canvas,
    after: ({ p, frame, place }) => {
      const now = langRef.current;
      const minutes = Math.round(frame.clock / 5) * 5;
      const time = clockText(minutes, now);
      if (time !== shown.current.clock && clock.current) {
        shown.current.clock = time;
        clock.current.textContent = time;
      }
      const name = partOfDay(minutes)[now];
      if (name !== shown.current.part && part.current) {
        shown.current.part = name;
        part.current.textContent = name;
      }
      const night = minutes >= 17 * 60 + 30 ? "1" : "0";
      if (night !== shown.current.night && root.current) {
        shown.current.night = night;
        root.current.dataset.night = night;
      }
      if (fill.current) fill.current.style.transform = `scaleY(${p.toFixed(4)})`;

      // Bayangan di balik teks ikut memudar saat kamera berjalan melewati pintu, supaya fotonya terlihat utuh.
      let shade = 0;
      for (const item of bands) shade = Math.max(shade, band(p, item[0], item[1], item[2], item[3]));
      const dim = (0.25 + 0.75 * shade).toFixed(2);
      if (dim !== shown.current.shade && veil.current) {
        shown.current.shade = dim;
        veil.current.style.opacity = dim;
      }
      if (hint.current) hint.current.style.opacity = String(Math.max(0, 1 - p * 90));

      let chapter = 0;
      for (let i = 0; i < marks.length; i++) if (p >= marks[i]!.from - 0.004) chapter = i;
      if (chapter !== shown.current.chapter) {
        shown.current.chapter = chapter;
        chapterNodes.current.forEach((node, index) => node?.setAttribute("aria-current", index === chapter ? "step" : "false"));
      }

      spots.forEach((spot, index) => {
        const node = spotNodes.current[index];
        if (!node) return;
        const range = spotRanges[index]!;
        const at = spot.at[frame.format];
        const value = at && frame.stop === spot.stop ? band(p, range.from + 0.004, range.from + 0.016, range.to - 0.014, range.to - 0.003) : 0;
        const point = value > 0.01 && at ? place(spot.shot, at[0], at[1]) : null;
        // Titik yang jatuh di tepi layar atau di atas teks adegan disembunyikan.
        const text = textBoxes.current[spot.stop];
        const covered = point && text ? point[0] > text[0] && point[0] < text[2] && point[1] > text[1] && point[1] < text[3] : false;
        const edge = frame.format === "tall" ? 0.1 : 0.05;
        if (!point || covered || point[0] < edge || point[0] > 1 - edge || point[1] < 0.14 || point[1] > 0.92) {
          if (node.style.visibility !== "hidden") node.style.visibility = "hidden";
          return;
        }
        node.style.visibility = "visible";
        node.style.opacity = value.toFixed(3);
        node.style.left = `${(point[0] * 100).toFixed(2)}%`;
        node.style.top = `${(point[1] * 100).toFixed(2)}%`;
      });
    },
  });

  // Letak teks tiap adegan terhadap panggung, dipakai untuk menyembunyikan titik yang tertutup teks.
  useEffect(() => {
    const measure = () => {
      const stage = root.current?.querySelector(".tour-stage")?.getBoundingClientRect();
      if (!stage || !stage.width || !stage.height) return;
      const next: Record<string, [number, number, number, number]> = {};
      scenes.forEach((scene) => {
        const box = root.current?.querySelector(`.scene-${scene.id} .scene-text`)?.getBoundingClientRect();
        if (!box) return;
        const pad = 14;
        next[scene.id] = [(box.left - stage.left - pad) / stage.width, (box.top - stage.top - pad) / stage.height, (box.right - stage.left + pad) / stage.width, (box.bottom - stage.top + pad) / stage.height];
      });
      textBoxes.current = next;
    };
    measure();
    const timer = window.setTimeout(measure, 600);
    void document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", measure);
    };
  }, [lang, mode]);

  useEffect(
    () =>
      listen("tour", (stop) => {
        // Saat tur tampil sebagai deretan foto, tidak ada adegan untuk diputar: langsung ke foto kamarnya.
        if (mode === "flat") {
          root.current?.querySelector(`.scene-${stop}`)?.scrollIntoView();
          return;
        }
        const range = rangeOf(stop);
        jump(range.from + (range.to - range.from) * 0.3);
      }),
    [jump, mode],
  );

  const free = freeUnits().length;

  return (
    <section className="tour" id="tur" ref={root} data-mode={mode} data-night="0" style={{ "--screens": screens } as CSSProperties} aria-label={id ? "Tur ADFA Kos" : "ADFA Kos tour"}>
      <div className="tour-stage">
        <canvas ref={canvas} className="tour-canvas" aria-hidden="true" />
        <div className="tour-veil" ref={veil} aria-hidden="true" />

        {scenes.map((scene, index) => {
          const room = scene.room ? rooms[scene.room] : null;
          const Title = index === 0 ? "h1" : "h2";
          return (
            <article key={scene.id} className={`scene scene-${scene.id}${room ? " scene-room" : ""}`} data-band={bands[index]!.join(",")}>
              <picture className="scene-still">
                <source media="(max-aspect-ratio: 4/5)" srcSet={`/media/${scene.shot}-tall-kecil.webp`} />
                <img src={`/media/${scene.shot}-wide-kecil.webp`} alt={t(scene.alt)} width={1200} height={768} loading={index === 0 ? "eager" : "lazy"} fetchPriority={index === 0 ? "high" : "auto"} decoding="async" />
              </picture>
              <div className="scene-text">
                <p className="eyebrow">{t(scene.eyebrow)}</p>
                <Title>
                  {t(scene.title)} {scene.accent ? <em>{t(scene.accent)}</em> : null}
                </Title>
                <p className="scene-body">{t(scene.body)}</p>
                {room ? (
                  <>
                    <ul className="scene-facts">
                      <li>{room.size} m²</li>
                      <li>{t(room.bed)}</li>
                      <li>
                        {rupiahShort(room.price, lang)}
                        <small>{id ? " / bulan" : " / month"}</small>
                      </li>
                    </ul>
                    <div className="scene-actions">
                      <a className="btn btn-light" href={`#kamar-${room.id}`}>
                        {id ? "Detail kamar" : "Room details"}
                      </a>
                      <a className="btn btn-line" href="#biaya" onClick={() => send("quote", { type: room.id })}>
                        {id ? "Hitung biaya" : "Work out the cost"}
                      </a>
                    </div>
                  </>
                ) : null}
                {scene.id === "bangunan" ? (
                  <div className="scene-actions">
                    <a className="btn btn-light" href="#kamar">
                      {id ? "Lihat tipe kamar" : "See room types"}
                    </a>
                    <a className="btn btn-line" href="#survei">
                      {id ? "Jadwalkan survei" : "Book a viewing"}
                    </a>
                  </div>
                ) : null}
                {scene.id === "penutup" ? (
                  <>
                    <p className="scene-count">
                      <b>{free}</b> {id ? `dari ${units.length} kamar tersedia saat ini` : `of ${units.length} rooms available right now`}
                    </p>
                    <div className="scene-actions">
                      <a className="btn btn-light" href="#denah">
                        {id ? "Lihat kamar kosong" : "See free rooms"}
                      </a>
                      <a className="btn btn-line" href="#survei">
                        {id ? "Jadwalkan survei" : "Book a viewing"}
                      </a>
                    </div>
                  </>
                ) : null}
              </div>
            </article>
          );
        })}

        <div className="tour-spots">
          {spots.map((spot, index) => (
            <button
              key={`${spot.stop}-${spot.label.id}`}
              type="button"
              className={`spot${spot.tag ? " spot-tag" : ""}${open === index ? " is-open" : ""}`}
              ref={(node) => {
                spotNodes.current[index] = node;
              }}
              onClick={() => setOpen((current) => (current === index ? -1 : index))}
              onBlur={() => setOpen((current) => (current === index ? -1 : current))}
            >
              <i aria-hidden="true" />
              <span>{t(spot.label)}</span>
            </button>
          ))}
        </div>

        <p className="tour-hint" ref={hint} aria-hidden="true">
          <i />
          {id ? "Scroll untuk masuk" : "Scroll to step inside"}
        </p>

        <div className="tour-clock" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="tour-sun">
            <circle cx="12" cy="12" r="4.2" />
            <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" />
          </svg>
          <svg viewBox="0 0 24 24" className="tour-moon">
            <path d="M19.5 14.2A8 8 0 0 1 9.8 4.5a8 8 0 1 0 9.7 9.7z" />
          </svg>
          <span className="tour-time" ref={clock}>
            {clockText(390, lang)}
          </span>
          <span className="tour-part" ref={part}>
            {partOfDay(390)[lang]}
          </span>
        </div>

        <nav className="tour-rail" aria-label={id ? "Bab tur" : "Tour chapters"}>
          <span className="tour-track" aria-hidden="true">
            <span ref={fill} />
          </span>
          {chapters.map((chapter, index) => {
            const range = marks[index]!;
            return (
              <button
                key={chapter.id}
                type="button"
                style={{ top: `${(range.from * 100).toFixed(2)}%` }}
                ref={(node) => {
                  chapterNodes.current[index] = node;
                }}
                onClick={() => jump(index === 0 ? 0 : range.from + (range.to - range.from) * 0.3)}
              >
                <span>{t(chapter.label)}</span>
              </button>
            );
          })}
        </nav>

        <a className="tour-skip" href="#kamar">
          {id ? "Lewati tur" : "Skip the tour"}
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 5v13M6 13l6 6 6-6" />
          </svg>
        </a>
      </div>
    </section>
  );
}
