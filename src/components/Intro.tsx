"use client";

import { stats } from "@/data/content";
import { useLang } from "./LangProvider";

export function Intro() {
  const { t, lang } = useLang();
  const id = lang === "id";
  return (
    <section className="sec intro" aria-label={id ? "Sekilas ADFA Kos" : "ADFA Kos at a glance"}>
      <div className="wrap intro-grid">
        <div data-reveal>
          <p className="eyebrow">{id ? "Sekilas" : "At a glance"}</p>
          <h2>
            {id ? "Satu rumah, tiga tipe kamar," : "One house, three room types,"} <em>{id ? "satu taman di tengahnya." : "one garden at its heart."}</em>
          </h2>
        </div>
        <p className="intro-lead" data-reveal>
          {id
            ? "ADFA Kos bukan deretan pintu di lorong sempit. Semua kamar mengelilingi Taman Dalam beratap kaca, jadi udara dan cahaya masuk dari dua sisi. Yang kamu lihat di tur barusan adalah seluruh rumahnya: tidak ada cabang lain, tidak ada pemilik lain."
            : "ADFA Kos is not a row of doors along a narrow corridor. Every room wraps around a glass-roofed Indoor Garden, so air and light come in from two sides. What you just toured is the whole house: no other branches, no other owners."}
        </p>
        <dl className="intro-stats" data-reveal>
          {stats.map((item) => (
            <div key={item.label.id}>
              <dt>{t(item.label)}</dt>
              <dd>{t(item.value)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
