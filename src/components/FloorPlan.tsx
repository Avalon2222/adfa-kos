"use client";

import { useEffect, useState } from "react";
import { findUnit, freeUnits, roomIds, rooms, sideText, statusText, units } from "@/data/rooms";
import type { RoomId, Unit } from "@/data/rooms";
import { listen, send } from "@/lib/bus";
import { dateText, rupiah } from "@/lib/format";
import type { Text } from "@/lib/types";
import { useLang } from "./LangProvider";

type Box = { x: number; y: number; w: number; h: number };

/** Letak tiap kamar pada denah: tiga di utara, dua di timur, satu di selatan, dua di barat, mengelilingi Taman Dalam. */
const slots: Record<Unit["slot"], Box> = {
  1: { x: 20, y: 20, w: 170, h: 104 },
  2: { x: 196, y: 20, w: 208, h: 104 },
  3: { x: 410, y: 20, w: 170, h: 104 },
  4: { x: 456, y: 130, w: 124, h: 104 },
  5: { x: 456, y: 240, w: 124, h: 104 },
  6: { x: 196, y: 350, w: 208, h: 70 },
  7: { x: 20, y: 240, w: 124, h: 104 },
  8: { x: 20, y: 130, w: 124, h: 104 },
};

/** Di lantai 1, bagian tengah sisi selatan dipakai lobi, jadi kamar 106 pindah ke sudut tenggara. */
const groundSix: Box = { x: 410, y: 350, w: 170, h: 70 };

const service: Record<1 | 2 | 3, { box: Box; label: Text }[]> = {
  1: [
    { box: { x: 20, y: 350, w: 170, h: 70 }, label: { id: "Dapur bersama", en: "Shared kitchen" } },
    { box: { x: 196, y: 350, w: 208, h: 70 }, label: { id: "Lobi · pintu utama", en: "Lobby · main door" } },
  ],
  2: [
    { box: { x: 20, y: 350, w: 170, h: 70 }, label: { id: "Ruang kerja", en: "Work room" } },
    { box: { x: 410, y: 350, w: 170, h: 70 }, label: { id: "Tangga · linen", en: "Stairs · linen" } },
  ],
  3: [
    { box: { x: 20, y: 350, w: 170, h: 70 }, label: { id: "Ruang baca", en: "Reading room" } },
    { box: { x: 410, y: 350, w: 170, h: 70 }, label: { id: "Tangga ke teras atap", en: "Stairs to roof terrace" } },
  ],
};

const boxOf = (unit: Unit): Box => (unit.floor === 1 && unit.slot === 6 ? groundSix : slots[unit.slot]);

/** Denah tiap lantai dengan status kamar. Tekan kamar untuk melihat rinciannya. */
export function FloorPlan() {
  const { t, lang } = useLang();
  const id = lang === "id";
  const [floor, setFloor] = useState<1 | 2 | 3>(2);
  const [type, setType] = useState<RoomId | "semua">("semua");
  const [onlyFree, setOnlyFree] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);

  useEffect(() => {
    const no = Number(new URLSearchParams(window.location.search).get("kamar"));
    const unit = findUnit(no);
    if (unit) {
      setFloor(unit.floor);
      setPicked(unit.no);
    }
    const offUnit = listen("unit", (value) => {
      const found = findUnit(value);
      if (!found) return;
      setFloor(found.floor);
      setType("semua");
      setOnlyFree(false);
      setPicked(found.no);
    });
    const offPlan = listen("plan", (value) => {
      setType(value);
      setOnlyFree(false);
      const first = freeUnits(value)[0] ?? units.find((unit) => unit.type === value);
      if (first) {
        setFloor(first.floor);
        setPicked(first.no);
      }
    });
    return () => {
      offUnit();
      offPlan();
    };
  }, []);

  const onFloor = units.filter((unit) => unit.floor === floor);
  const matches = (unit: Unit) => (type === "semua" || unit.type === type) && (!onlyFree || unit.status === "tersedia");
  const unit = picked ? findUnit(picked) : undefined;
  const room = unit ? rooms[unit.type] : null;
  const count = (value: 1 | 2 | 3) => units.filter((item) => item.floor === value && item.status === "tersedia" && (type === "semua" || item.type === type)).length;

  return (
    <section className="sec plan-sec" id="denah">
      <div className="wrap">
        <header className="sec-head" data-reveal>
          <p className="eyebrow">{id ? "Denah dan ketersediaan" : "Floor plan and availability"}</p>
          <h2>
            {id ? "Pilih kamarnya" : "Pick your room"} <em>{id ? "langsung di denah." : "right on the plan."}</em>
          </h2>
          <p>{id ? "Delapan kamar per lantai mengelilingi Taman Dalam. Tekan sebuah kamar untuk melihat tipe, arah hadap, dan statusnya." : "Eight rooms per floor around the Indoor Garden. Tap a room to see its type, facing and status."}</p>
        </header>

        <div className="plan" data-reveal>
          <div className="plan-main">
            <div className="plan-bar">
              <div className="seg" role="group" aria-label={id ? "Lantai" : "Floor"}>
                {([1, 2, 3] as const).map((value) => (
                  <button key={value} type="button" aria-pressed={floor === value} onClick={() => setFloor(value)}>
                    {id ? `Lantai ${value}` : `Floor ${value}`}
                    <small>{count(value)}</small>
                  </button>
                ))}
              </div>
              <div className="plan-filter" role="group" aria-label={id ? "Saring tipe" : "Filter by type"}>
                <button type="button" aria-pressed={type === "semua"} onClick={() => setType("semua")}>
                  {id ? "Semua" : "All"}
                </button>
                {roomIds.map((value) => (
                  <button key={value} type="button" aria-pressed={type === value} data-type={value} onClick={() => setType(value)}>
                    <i aria-hidden="true" />
                    {rooms[value].name.split(" ")[0]}
                  </button>
                ))}
              </div>
              <label className="check">
                <input type="checkbox" checked={onlyFree} onChange={(event) => setOnlyFree(event.target.checked)} />
                <span>{id ? "Hanya yang tersedia" : "Available only"}</span>
              </label>
            </div>

            <svg className="plan-map" viewBox="0 0 600 440" role="group" aria-label={id ? `Denah lantai ${floor}` : `Floor ${floor} plan`}>
              <defs>
                <pattern id="arsir" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <path d="M0 0v7" className="plan-hatch" />
                </pattern>
              </defs>
              <rect x="10" y="10" width="580" height="420" rx="10" className="plan-shell" />
              <rect x="150" y="130" width="300" height="214" rx="6" className="plan-garden" />
              {floor === 1 ? (
                <g className="plan-lounge" aria-hidden="true">
                  <rect x="236" y="196" width="128" height="82" rx="8" />
                  <rect x="262" y="160" width="76" height="26" rx="4" className="plan-pond" />
                  <rect x="276" y="222" width="48" height="30" rx="3" className="plan-table" />
                  {[
                    [196, 168],
                    [404, 168],
                    [196, 306],
                    [404, 306],
                    [222, 238],
                    [378, 238],
                  ].map(([x, y]) => (
                    <circle key={`${x}-${y}`} cx={x} cy={y} r="11" className="plan-tree" />
                  ))}
                </g>
              ) : (
                <rect x="176" y="154" width="248" height="166" rx="4" className="plan-void" aria-hidden="true" />
              )}
              <text x="300" y={floor === 1 ? 328 : 242} className="plan-note">
                {floor === 1 ? (id ? "Taman Dalam" : "Indoor Garden") : id ? "Terbuka ke Taman Dalam" : "Open to the Indoor Garden"}
              </text>

              {service[floor].map((item) => (
                <g key={item.label.id} aria-hidden="true">
                  <rect x={item.box.x} y={item.box.y} width={item.box.w} height={item.box.h} rx="4" className="plan-service" />
                  <text x={item.box.x + item.box.w / 2} y={item.box.y + item.box.h / 2 + 4} className="plan-service-text">
                    {t(item.label)}
                  </text>
                </g>
              ))}
              {floor === 1 ? <path d="M276 430h48" className="plan-entry" aria-hidden="true" /> : null}

              {onFloor.map((item) => {
                const box = boxOf(item);
                const on = matches(item);
                const label = `${id ? "Kamar" : "Room"} ${item.no}, ${rooms[item.type].name}, ${t(statusText[item.status])}`;
                return (
                  <g
                    key={item.no}
                    className={`plan-unit${picked === item.no ? " is-picked" : ""}${on ? "" : " is-dim"}`}
                    data-type={item.type}
                    data-status={item.status}
                    role="button"
                    tabIndex={0}
                    aria-pressed={picked === item.no}
                    aria-label={label}
                    onClick={() => setPicked(item.no)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        setPicked(item.no);
                      }
                    }}
                  >
                    <rect x={box.x} y={box.y} width={box.w} height={box.h} rx="4" className="plan-fill" />
                    {item.status === "terisi" ? <rect x={box.x} y={box.y} width={box.w} height={box.h} rx="4" fill="url(#arsir)" /> : null}
                    <rect x={box.x} y={box.y} width={box.w} height={box.h} rx="4" className="plan-edge" />
                    <text x={box.x + 12} y={box.y + 26} className="plan-no">
                      {item.no}
                    </text>
                    <text x={box.x + 12} y={box.y + 44} className="plan-type">
                      {rooms[item.type].name.split(" ")[0]}
                    </text>
                    <circle cx={box.x + box.w - 16} cy={box.y + 20} r="5" className="plan-dot" />
                  </g>
                );
              })}
            </svg>

            <ul className="plan-legend">
              <li data-status="tersedia">
                <i />
                {t(statusText.tersedia)}
              </li>
              <li data-status="dipesan">
                <i />
                {t(statusText.dipesan)}
              </li>
              <li data-status="terisi">
                <i />
                {t(statusText.terisi)}
              </li>
              <li className="plan-north">{id ? "Utara di atas" : "North is up"}</li>
            </ul>
          </div>

          <aside className="plan-side" aria-live="polite">
            {unit && room ? (
              <div className="plan-card" data-type={unit.type}>
                <p className="label">
                  {id ? `Lantai ${unit.floor}` : `Floor ${unit.floor}`} · {room.name}
                </p>
                <h3>
                  {id ? "Kamar" : "Room"} {unit.no}
                </h3>
                <p className="plan-status" data-status={unit.status}>
                  <i aria-hidden="true" />
                  {t(statusText[unit.status])}
                  {unit.freeFrom ? <span>{id ? ` · kosong mulai ${dateText(unit.freeFrom, lang)}` : ` · free from ${dateText(unit.freeFrom, lang)}`}</span> : null}
                </p>
                <img src={`/media/${unit.type}-wide-kecil.webp`} alt="" width={1200} height={768} loading="lazy" decoding="async" />
                <dl>
                  <div>
                    <dt>{id ? "Luas" : "Size"}</dt>
                    <dd>{room.size} m²</dd>
                  </div>
                  <div>
                    <dt>{id ? "Ranjang" : "Bed"}</dt>
                    <dd>{t(room.bed)}</dd>
                  </div>
                  <div>
                    <dt>{id ? "Arah" : "Facing"}</dt>
                    <dd>{t(sideText[unit.side])}</dd>
                  </div>
                  <div>
                    <dt>{id ? "Sewa" : "Rent"}</dt>
                    <dd>
                      {rupiah(room.price, lang)}
                      <small>{id ? " / bulan" : " / month"}</small>
                    </dd>
                  </div>
                </dl>
                <div className="plan-actions">
                  <a className="btn btn-ink" href="#survei" onClick={() => send("survey", { type: unit.type, unit: unit.no })}>
                    {unit.status === "tersedia" ? (id ? "Survei kamar ini" : "View this room") : id ? "Masuk daftar tunggu" : "Join the waiting list"}
                  </a>
                  <a className="btn btn-outline" href="#biaya" onClick={() => send("quote", { type: unit.type })}>
                    {id ? "Hitung biaya" : "Work out the cost"}
                  </a>
                </div>
              </div>
            ) : (
              <div className="plan-card plan-empty">
                <p className="label">{id ? "Ringkasan" : "Summary"}</p>
                <h3>{id ? `${freeUnits().length} kamar tersedia` : `${freeUnits().length} rooms available`}</h3>
                <ul className="plan-sum">
                  {roomIds.map((value) => {
                    const all = units.filter((item) => item.type === value).length;
                    const free = freeUnits(value).length;
                    return (
                      <li key={value} data-type={value}>
                        <span>
                          <i aria-hidden="true" />
                          {rooms[value].name}
                        </span>
                        <b>
                          {free} / {all}
                        </b>
                        <span className="plan-meter" aria-hidden="true">
                          <span style={{ width: `${(free / all) * 100}%` }} />
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <p className="plan-tip">{id ? "Tekan salah satu kamar di denah untuk melihat rinciannya." : "Tap any room on the plan to see its details."}</p>
              </div>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
