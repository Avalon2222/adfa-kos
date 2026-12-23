"use client";

import { useEffect, useState } from "react";
import { roomIds, rooms } from "@/data/rooms";
import { listen, send } from "@/lib/bus";
import { rupiah, rupiahShort } from "@/lib/format";
import { addonIds, addons, cleanInput, discountOf, durations, fromQuery, quote, secondPerson, toQuery } from "@/lib/price";
import type { QuoteInput } from "@/lib/price";
import { useLang } from "./LangProvider";

const START: QuoteInput = { type: "jati", months: 6, people: 1, addons: [] };

/** Kalkulator sewa. Pilihan tersimpan di alamat halaman, jadi hitungannya bisa dibagikan. */
export function Calculator() {
  const { t, lang } = useLang();
  const id = lang === "id";
  const [input, setInput] = useState<QuoteInput>(START);
  const [copied, setCopied] = useState(false);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    const fromUrl = fromQuery(new URLSearchParams(window.location.search));
    if (Object.keys(fromUrl).length) setInput(cleanInput({ ...START, ...fromUrl }));
    return listen("quote", (detail) => {
      setInput((current) => cleanInput({ ...current, ...detail }));
      setFlash(true);
      window.setTimeout(() => setFlash(false), 1400);
    });
  }, []);

  const change = (patch: Partial<QuoteInput>) => setInput((current) => cleanInput({ ...current, ...patch }));
  const result = quote(input);
  const room = rooms[input.type];
  const month = id ? "bulan" : input.months === 1 ? "month" : "months";

  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}?${toQuery(input)}#biaya`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt(id ? "Salin tautan ini" : "Copy this link", url);
    }
  };

  return (
    <section className="sec calc-sec" id="biaya">
      <div className="wrap">
        <header className="sec-head" data-reveal>
          <p className="eyebrow">{id ? "Kalkulator sewa" : "Rent calculator"}</p>
          <h2>
            {id ? "Tahu biayanya" : "Know the cost"} <em>{id ? "sebelum survei." : "before you visit."}</em>
          </h2>
          <p>{id ? "Pilih tipe, lama sewa, dan tambahan yang kamu perlukan. Tidak ada biaya admin atau biaya tersembunyi." : "Choose a type, a length of stay and any extras you need. There are no admin fees or hidden charges."}</p>
        </header>

        <div className={`calc${flash ? " is-flash" : ""}`} data-reveal>
          <form className="calc-form" onSubmit={(event) => event.preventDefault()}>
            <fieldset>
              <legend>{id ? "Tipe kamar" : "Room type"}</legend>
              <div className="pick pick-rooms">
                {roomIds.map((value) => (
                  <label key={value} className={input.type === value ? "is-on" : ""}>
                    <input type="radio" name="tipe" checked={input.type === value} onChange={() => change({ type: value })} />
                    <img src={`/media/${value}-wide-kecil.webp`} alt="" loading="lazy" decoding="async" width={120} height={77} />
                    <span>
                      <b>{rooms[value].name}</b>
                      <small>
                        {rooms[value].size} m² · {rupiahShort(rooms[value].price, lang)}
                      </small>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend>{id ? "Lama sewa" : "Length of stay"}</legend>
              <div className="pick pick-months">
                {durations.map((value) => (
                  <label key={value} className={input.months === value ? "is-on" : ""}>
                    <input type="radio" name="durasi" checked={input.months === value} onChange={() => change({ months: value })} />
                    <b>
                      {value} {id ? "bulan" : value === 1 ? "month" : "months"}
                    </b>
                    <small>{discountOf[value] ? (id ? `hemat ${discountOf[value] * 100}%` : `save ${discountOf[value] * 100}%`) : id ? "harga normal" : "standard rate"}</small>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend>{id ? "Penghuni" : "Occupants"}</legend>
              <div className="pick pick-people">
                {([1, 2] as const).map((value) => {
                  const off = value === 2 && room.maxPeople === 1;
                  return (
                    <label key={value} className={`${input.people === value ? "is-on" : ""}${off ? " is-off" : ""}`}>
                      <input type="radio" name="penghuni" disabled={off} checked={input.people === value} onChange={() => change({ people: value })} />
                      <b>{value === 1 ? (id ? "Sendiri" : "Just me") : id ? "Berdua" : "Two people"}</b>
                      <small>{value === 1 ? (id ? "1 orang" : "1 person") : off ? (id ? "tidak untuk Meranti" : "not for Meranti") : `+ ${rupiahShort(secondPerson, lang)}`}</small>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend>{id ? "Tambahan per bulan" : "Monthly extras"}</legend>
              <div className="pick pick-addons">
                {addonIds.map((value) => {
                  const on = input.addons.includes(value);
                  return (
                    <label key={value} className={on ? "is-on" : ""}>
                      <input type="checkbox" checked={on} onChange={() => change({ addons: on ? input.addons.filter((item) => item !== value) : [...input.addons, value] })} />
                      <span>
                        <b>{t(addons[value].name)}</b>
                        <small>{t(addons[value].note)}</small>
                      </span>
                      <em>+ {rupiahShort(addons[value].price, lang)}</em>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </form>

          <aside className="calc-out" aria-live="polite">
            <p className="label">
              {room.name} · {input.months} {month}
            </p>
            <p className="calc-big">
              {rupiah(result.monthly, lang)}
              <small>{id ? " / bulan" : " / month"}</small>
            </p>
            <dl>
              <div>
                <dt>{id ? "Sewa kamar" : "Room rent"}</dt>
                <dd>{rupiah(room.price, lang)}</dd>
              </div>
              {result.second ? (
                <div>
                  <dt>{id ? "Penghuni kedua" : "Second occupant"}</dt>
                  <dd>{rupiah(result.second, lang)}</dd>
                </div>
              ) : null}
              {result.discount ? (
                <div className="calc-save">
                  <dt>{id ? `Potongan kontrak ${input.months} bulan (${result.rate * 100}%)` : `${input.months}-month contract discount (${result.rate * 100}%)`}</dt>
                  <dd>− {rupiah(result.discount, lang)}</dd>
                </div>
              ) : null}
              {result.extras.map((item) => (
                <div key={item.id}>
                  <dt>{t(addons[item.id].name)}</dt>
                  <dd>{rupiah(item.price, lang)}</dd>
                </div>
              ))}
            </dl>
            <dl className="calc-sum">
              <div>
                <dt>
                  {id ? "Jaminan" : "Deposit"}
                  <small>{id ? "sekali, dikembalikan saat keluar" : "one-off, returned when you leave"}</small>
                </dt>
                <dd>{rupiah(result.deposit, lang)}</dd>
              </div>
              <div className="calc-first">
                <dt>
                  {id ? "Pembayaran pertama" : "First payment"}
                  <small>{id ? "bulan pertama dan jaminan" : "first month plus deposit"}</small>
                </dt>
                <dd>{rupiah(result.first, lang)}</dd>
              </div>
              <div>
                <dt>{id ? `Total sewa ${input.months} bulan` : `Total rent for ${input.months} ${month}`}</dt>
                <dd>{rupiah(result.total, lang)}</dd>
              </div>
            </dl>
            {result.saving ? <p className="calc-note">{id ? `Kamu hemat ${rupiah(result.saving, lang)} dibanding sewa bulanan.` : `You save ${rupiah(result.saving, lang)} compared with renting month to month.`}</p> : <p className="calc-note">{id ? "Ambil kontrak 3 bulan atau lebih untuk mendapat potongan." : "Take a contract of 3 months or more to get a discount."}</p>}
            <p className="calc-fine">{id ? "Listrik kamar memakai token masing-masing dan belum termasuk hitungan ini." : "Room electricity runs on a prepaid meter and is not part of this figure."}</p>
            <div className="calc-actions">
              <a
                className="btn btn-brass"
                href="#survei"
                onClick={() =>
                  send("survey", {
                    type: input.type,
                    months: input.months,
                    note: `${id ? "Hitungan kalkulator" : "Calculator figure"}: ${room.name}, ${input.months} ${month}, ${input.people} ${id ? "orang" : input.people === 1 ? "person" : "people"}${input.addons.length ? `, ${input.addons.map((item) => t(addons[item].name)).join(", ")}` : ""}. ${rupiah(result.monthly, lang)}${id ? " per bulan" : " a month"}.`,
                  })
                }
              >
                {id ? "Lanjut jadwalkan survei" : "Continue to book a viewing"}
              </a>
              <button type="button" className="btn btn-line" onClick={share}>
                {copied ? (id ? "Tautan tersalin" : "Link copied") : id ? "Salin tautan hitungan" : "Copy a link to this figure"}
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
