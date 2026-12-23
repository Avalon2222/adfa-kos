"use client";

import { useState } from "react";
import { home, modeText, places } from "@/data/content";
import { fullAddress } from "@/data/site";
import { Icon } from "./Icon";
import { useLang } from "./LangProvider";

/** Peta sederhana buatan sendiri, tanpa layanan peta dari luar. Waktu tempuh adalah perkiraan. */
export function Location() {
  const { t, lang } = useLang();
  const id = lang === "id";
  const [picked, setPicked] = useState("mrt");
  const place = places.find((item) => item.id === picked) ?? places[0]!;
  // Rute digambar mengikuti jalan: keluar ke Jl. RS Fatmawati dulu, lalu menyusuri jalan atau jalur MRT.
  const route = place.mode === "mrt" ? `M${home.x} ${home.y} L62 ${home.y} L62 58 L62 ${place.y}` : `M${home.x} ${home.y} L62 ${home.y} L62 ${place.y} L${place.x} ${place.y}`;

  return (
    <section className="sec loc-sec" id="lokasi">
      <div className="wrap">
        <header className="sec-head" data-reveal>
          <p className="eyebrow">{id ? "Lokasi" : "Location"}</p>
          <h2>
            {id ? "Enam menit jalan kaki" : "A six-minute walk"} <em>{id ? "ke MRT." : "to the MRT."}</em>
          </h2>
          <p>{fullAddress}</p>
        </header>

        <div className="loc" data-reveal>
          <div className="loc-map">
            <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" role="img" aria-label={id ? "Peta sederhana sekitar ADFA Kos" : "A simple map of the area around ADFA Kos"}>
              <rect width="100" height="100" className="map-ground" />
              <path d="M0 30C20 26 36 34 50 30S84 20 100 26V0H0z" className="map-block" />
              <path d="M70 40c10-2 20 2 30 0v30c-10 3-20-1-30 2z" className="map-park" />
              <path d="M6 44c10-3 20 1 28-2v24c-9 3-18 0-28 2z" className="map-park" />
              <path d="M0 94h100" className="map-road map-road-wide" />
              <path d="M62 0v100" className="map-road map-road-wide" />
              <path d="M0 60h62M62 46h38M30 30v64M82 46v48M0 76h30M62 70h38M44 60v34" className="map-road" />
              <path d="M62 0v100" className="map-rail" />
              {[8, 24, 41, 58, 79].map((y) => (
                <circle key={y} cx="62" cy={y} r="1.5" className="map-station" />
              ))}
              <text x="64.5" y="42" className="map-small">
                Haji Nawi
              </text>
              <text x="64.5" y="80" className="map-small">
                Fatmawati
              </text>
              <text x="3" y="92.5" className="map-small">
                Jl. TB Simatupang
              </text>
              <text x="64.5" y="3.6" className="map-small">
                Jl. RS Fatmawati
              </text>
              <path d={route} className="map-route" key={place.id} />
              {places.map((item) => (
                <g key={item.id} className={`map-place${item.id === picked ? " is-on" : ""}`} onClick={() => setPicked(item.id)}>
                  <circle cx={item.x} cy={item.y} r="5" className="map-hit" />
                  <circle cx={item.x} cy={item.y} r={item.id === picked ? 2.3 : 1.7} />
                </g>
              ))}
              <text x={place.x + (place.x > 70 ? -3 : 3.5)} y={place.y - 3.2} textAnchor={place.x > 70 ? "end" : "start"} className="map-name">
                {t(place.name)}
              </text>
              <g className="map-home">
                <circle cx={home.x} cy={home.y} r="5.5" className="map-pulse" />
                <circle cx={home.x} cy={home.y} r="2.8" />
                <text x={home.x} y={home.y - 5.5} textAnchor="middle">
                  ADFA Kos
                </text>
              </g>
            </svg>
            <p className="loc-time" aria-live="polite">
              <b>
                {place.minutes} {id ? "menit" : "min"}
              </b>
              {t(modeText[place.mode])} {id ? "ke" : "to"} {t(place.name)}
            </p>
          </div>

          <ul className="loc-list">
            {places.map((item) => (
              <li key={item.id}>
                <button type="button" aria-pressed={item.id === picked} onClick={() => setPicked(item.id)}>
                  <Icon name="pin" size={18} />
                  <span>
                    <b>{t(item.name)}</b>
                    <small>{t(item.kind)}</small>
                  </span>
                  <em>
                    {item.minutes} {id ? "mnt" : "min"}
                    <small>{t(modeText[item.mode])}</small>
                  </em>
                </button>
              </li>
            ))}
            <li className="loc-fine">{id ? "Waktu tempuh adalah perkiraan di luar jam sibuk." : "Travel times are estimates outside rush hour."}</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
