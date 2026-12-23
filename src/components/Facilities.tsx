"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import { facilities, moments } from "@/data/content";
import { Icon } from "./Icon";
import { useLang } from "./LangProvider";

/** Fasilitas bersama, dengan penggeser waktu untuk melihat Taman Dalam dari siang sampai malam. */
export function Facilities() {
  const { t, lang } = useLang();
  const id = lang === "id";
  const [time, setTime] = useState(0.6);
  const nearest = moments[Math.round(time)]!;

  return (
    <section className="sec sec-dark facil" id="fasilitas">
      <div className="wrap">
        <header className="sec-head" data-reveal>
          <p className="eyebrow">{id ? "Fasilitas bersama" : "Shared facilities"}</p>
          <h2>
            {id ? "Rumah yang hidup" : "A house that stays alive"} <em>{id ? "dari pagi sampai malam." : "from morning to night."}</em>
          </h2>
          <p>{id ? "Geser waktunya untuk melihat Taman Dalam berganti cahaya." : "Drag the time to watch the Indoor Garden change its light."}</p>
        </header>

        <div className="dial" data-reveal>
          <div className="dial-frame">
            {moments.map((moment, index) => (
              <img key={moment.id} src={moment.src} alt={index === 0 ? (id ? "Taman Dalam ADFA Kos" : "The ADFA Kos Indoor Garden") : ""} aria-hidden={index === 0 ? undefined : true} loading="lazy" decoding="async" width={2400} height={1536} style={index === 0 ? undefined : { opacity: Math.min(1, Math.max(0, time - (index - 1))) }} />
            ))}
            <p className="dial-caption">
              <b>{t(nearest.time)}</b>
              {t(nearest.line)}
            </p>
          </div>
          <div className="dial-bar">
            <label htmlFor="jam">{id ? "Waktu" : "Time"}</label>
            <input id="jam" type="range" min={0} max={2} step={0.01} value={time} style={{ "--fill": `${(time / 2) * 100}%` } as CSSProperties} aria-valuetext={`${t(nearest.time)}`} onChange={(event) => setTime(Number(event.target.value))} />
            <div className="dial-marks" aria-hidden="true">
              {moments.map((moment, index) => (
                <button key={moment.id} type="button" tabIndex={-1} className={Math.round(time) === index ? "is-on" : ""} onClick={() => setTime(index)}>
                  {t(moment.time)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <ul className="facil-grid">
          {facilities.map((item) => (
            <li key={item.id} data-reveal>
              <span className="facil-icon">
                <Icon name={item.id} size={24} />
              </span>
              <h3>{t(item.name)}</h3>
              <p>{t(item.body)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
