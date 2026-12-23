"use client";

import { useState } from "react";
import { freeUnits, included, roomIds, rooms, unitsOf } from "@/data/rooms";
import type { Room } from "@/data/rooms";
import { send } from "@/lib/bus";
import { rupiah } from "@/lib/format";
import { secondPerson } from "@/lib/price";
import { Icon } from "./Icon";
import { useLang } from "./LangProvider";

function RoomCard({ room, index }: { room: Room; index: number }) {
  const { t, lang } = useLang();
  const id = lang === "id";
  const [shown, setShown] = useState(0);
  const [more, setMore] = useState(false);
  const frames = [{ src: room.photo.wide, alt: room.photo.alt, caption: { id: "Seluruh kamar", en: "The whole room" } }, ...room.details];
  const free = freeUnits(room.id).length;
  const all = unitsOf(room.id).length;

  return (
    <article className={`room${index % 2 ? " room-flip" : ""}`} id={`kamar-${room.id}`}>
      <div className="room-media" data-reveal>
        <div className="room-frame">
          {frames.map((frame, frameIndex) => (
            <img key={frame.src} src={frame.src} alt={frameIndex === shown ? t(frame.alt) : ""} aria-hidden={frameIndex === shown ? undefined : true} className={frameIndex === shown ? "is-on" : ""} loading="lazy" decoding="async" width={frameIndex === 0 ? 2400 : 1200} height={frameIndex === 0 ? 1536 : 900} />
          ))}
          <span className="room-mood">{t(room.mood)}</span>
          <span className="room-caption">{t(frames[shown]!.caption)}</span>
        </div>
        <div className="room-thumbs" role="group" aria-label={id ? `Foto ${room.name}` : `${room.name} photos`}>
          {frames.map((frame, frameIndex) => (
            <button key={frame.src} type="button" aria-pressed={frameIndex === shown} aria-label={t(frame.caption)} onClick={() => setShown(frameIndex)}>
              <img src={frameIndex === 0 ? `/media/${room.id}-wide-kecil.webp` : frame.src} alt="" loading="lazy" decoding="async" width={160} height={120} />
            </button>
          ))}
        </div>
      </div>

      <div className="room-info" data-reveal>
        <p className="eyebrow">
          {id ? `Tipe ${index + 1} dari 3` : `Type ${index + 1} of 3`} · {t(room.rank)}
        </p>
        <h3>{room.name}</h3>
        <p className="room-line">{t(room.body)}</p>
        <ul className="room-specs">
          <li>
            <Icon name="ruler" size={18} />
            {room.size} m²
          </li>
          <li>
            <Icon name="bed" size={18} />
            {t(room.bed)} · {room.bedSize}
          </li>
          <li>
            <Icon name="people" size={18} />
            {room.maxPeople === 2 ? (id ? "1 atau 2 orang" : "1 or 2 people") : id ? "1 orang" : "1 person"}
          </li>
        </ul>
        <ul className="chips">
          {room.highlights.map((item) => (
            <li key={item.id}>{t(item)}</li>
          ))}
        </ul>
        <div className={`room-more${more ? " is-open" : ""}`}>
          <button type="button" aria-expanded={more} aria-controls={`isi-${room.id}`} onClick={() => setMore((value) => !value)}>
            {id ? "Isi kamar selengkapnya" : "Everything in the room"}
            <i aria-hidden="true" />
          </button>
          <ul id={`isi-${room.id}`} hidden={!more}>
            {room.items.map((item) => (
              <li key={item.id}>
                <Icon name="check" size={16} />
                {t(item)}
              </li>
            ))}
          </ul>
        </div>
        <div className="room-foot">
          <p className="room-price">
            <small>{id ? "Sewa per bulan" : "Rent per month"}</small>
            <b>{rupiah(room.price, lang)}</b>
            {room.maxPeople === 2 ? <span>{id ? `Berdua tambah ${rupiah(secondPerson, lang)}` : `Add ${rupiah(secondPerson, lang)} for two`}</span> : null}
          </p>
          <p className={`room-free${free ? "" : " is-none"}`}>
            <i aria-hidden="true" />
            {free ? (id ? `${free} dari ${all} kamar tersedia` : `${free} of ${all} rooms available`) : id ? "Sedang penuh" : "Currently full"}
          </p>
        </div>
        <div className="room-actions">
          <a className="btn btn-ink" href="#biaya" onClick={() => send("quote", { type: room.id })}>
            {id ? "Hitung biaya" : "Work out the cost"}
          </a>
          <a className="btn btn-outline" href="#denah" onClick={() => send("plan", room.id)}>
            {id ? "Lihat di denah" : "Find on the plan"}
          </a>
          <button type="button" className="btn btn-text" onClick={() => send("tour", room.id)}>
            <Icon name="play" size={16} />
            {id ? "Putar di tur" : "Replay in the tour"}
          </button>
        </div>
      </div>
    </article>
  );
}

export function Rooms() {
  const { t, lang } = useLang();
  const id = lang === "id";
  return (
    <section className="sec rooms" id="kamar">
      <div className="wrap">
        <header className="sec-head" data-reveal>
          <p className="eyebrow">{id ? "Tipe kamar" : "Room types"}</p>
          <h2>
            {id ? "Tiga tipe," : "Three types,"} <em>{id ? "semua kamar mandi dalam." : "all en-suite."}</em>
          </h2>
          <p>{id ? "Dari suite berbalkon sampai studio ringkas. Tekan foto kecil untuk melihat sudut lain tiap kamar." : "From a suite with a balcony to a compact studio. Tap the small photos to see other corners of each room."}</p>
        </header>

        <div className="room-list">
          {roomIds.map((room, index) => (
            <RoomCard key={room} room={rooms[room]} index={index} />
          ))}
        </div>

        <div className="included" data-reveal>
          <h3>{id ? "Sudah termasuk di semua tipe" : "Included with every type"}</h3>
          <ul>
            {included.map((item) => (
              <li key={item.id}>
                <Icon name="check" size={16} />
                {t(item)}
              </li>
            ))}
          </ul>
        </div>

        <div className="compare" data-reveal>
          <table>
            <caption>{id ? "Bandingkan ketiga tipe" : "Compare the three types"}</caption>
            <thead>
              <tr>
                <td />
                {roomIds.map((room) => (
                  <th key={room} scope="col">
                    {rooms[room].name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">{id ? "Luas" : "Size"}</th>
                {roomIds.map((room) => (
                  <td key={room}>{rooms[room].size} m²</td>
                ))}
              </tr>
              <tr>
                <th scope="row">{id ? "Ranjang" : "Bed"}</th>
                {roomIds.map((room) => (
                  <td key={room}>
                    {t(rooms[room].bed)}
                    <small>{rooms[room].bedSize}</small>
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">{id ? "Penghuni" : "Occupancy"}</th>
                {roomIds.map((room) => (
                  <td key={room}>{rooms[room].maxPeople === 2 ? (id ? "Sampai 2 orang" : "Up to 2") : id ? "1 orang" : "1 person"}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">{id ? "Yang khas" : "Signature"}</th>
                {roomIds.map((room) => (
                  <td key={room}>{t(rooms[room].highlights[0]!)}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">{id ? "Tersedia" : "Available"}</th>
                {roomIds.map((room) => (
                  <td key={room}>
                    {freeUnits(room).length} / {unitsOf(room).length}
                  </td>
                ))}
              </tr>
              <tr className="compare-price">
                <th scope="row">{id ? "Sewa per bulan" : "Rent per month"}</th>
                {roomIds.map((room) => (
                  <td key={room}>{rupiah(rooms[room].price, lang)}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
