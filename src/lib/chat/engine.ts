import { facilities, faqs, modeText, places, rules } from "../../data/content.ts";
import { findUnit, freeUnits, included, roomIds, rooms, sideText, statusText, units, unitsOf } from "../../data/rooms.ts";
import type { RoomId } from "../../data/rooms.ts";
import { fullAddress, site } from "../../data/site.ts";
import { dateText, rupiah } from "../format.ts";
import { addons, cleanInput, discountOf, durations, quote, secondPerson } from "../price.ts";
import type { QuoteInput } from "../price.ts";
import type { Lang } from "../types.ts";
import { readAddons, readBudget, readFloor, readMonthsRaw, readPeople, readType, readUnit, tierOf } from "./read.ts";

export type Turn = { role: "user" | "assistant"; text: string };
export type Section = "kamar" | "denah" | "fasilitas" | "biaya" | "lokasi" | "tanya" | "survei";
export const sections: Section[] = ["kamar", "denah", "fasilitas", "biaya", "lokasi", "tanya", "survei"];

export type Card =
  | { kind: "quote"; title: string; headline: string; lines: string[]; input: QuoteInput }
  | { kind: "units"; title: string; headline: string; lines: string[]; unit?: number; type?: RoomId };

export type Answer = {
  text: string;
  section?: Section;
  card?: Card;
  /** Jawaban yang tidak boleh ditulis ulang model bahasa. */
  fixed?: boolean;
};

const asksCost = /harga|biaya|berapa|sewa|tarif|bayar|total|hitung|rincian|ongkos|price|cost|how much|rent|pay|fee|quote|calculate|breakdown/i;
const asksFree = /kosong|tersedia|available|availability|ada kamar|vacan|free rooms?|rooms? (?:(?:is|are|still|that|currently) )*free|any rooms?|penuh|\bfull\b|sisa|ready|bisa masuk|masih ada/i;
const asksConcept = /\b(asli|nyata|beneran|sungguhan|fiktif|rekaan|palsu|penipuan|real|fake|scam|legit)\b|siapa (yang )?(buat|bikin|membuat)|who (made|built|created)|proyek konsep|concept project|demo/i;
const asksPayNow = /\bdp\b|uang muka|tanda jadi|down ?payment|booking fee|(bayar|transfer|pay) (dulu |langsung )?(sekarang|di ?sini|now|here|online)/i;
const asksCompare = /\bbeda(nya)?\b|perbedaan|banding|compare|comparison|difference|\bvs\b|versus|pilih (yang )?mana|which (one|room|type)|rekomendasi|recommend|cocok|suit/i;

/** Pilihan kalkulator dari seluruh obrolan: pesan terbaru menimpa yang lama. */
export function planFromTurns(turns: Turn[]): { input: Partial<QuoteInput>; rawMonths?: number } {
  const input: Partial<QuoteInput> = {};
  let rawMonths: number | undefined;
  for (const turn of turns) {
    if (turn.role !== "user") continue;
    const type = readType(turn.text);
    if (type) input.type = type;
    const months = readMonthsRaw(turn.text);
    if (months) {
      rawMonths = months;
      input.months = tierOf(months);
    }
    const people = readPeople(turn.text);
    if (people) input.people = people;
    const extra = readAddons(turn.text);
    if (extra) input.addons = extra;
  }
  return { input, rawMonths };
}

export function quoteCard(raw: Partial<QuoteInput>, lang: Lang): Card {
  const id = lang === "id";
  const result = quote(raw);
  const { input } = result;
  const room = rooms[input.type];
  const month = id ? "bulan" : input.months === 1 ? "month" : "months";
  const lines = [`${id ? "Sewa kamar" : "Room rent"}: ${rupiah(room.price, lang)}`];
  if (result.second) lines.push(`${id ? "Penghuni kedua" : "Second occupant"}: ${rupiah(result.second, lang)}`);
  if (result.discount) lines.push(`${id ? `Potongan ${result.rate * 100}%` : `${result.rate * 100}% discount`}: − ${rupiah(result.discount, lang)}`);
  for (const item of result.extras) lines.push(`${addons[item.id].name[lang]}: ${rupiah(item.price, lang)}`);
  lines.push(`${id ? "Jaminan (sekali)" : "Deposit (one-off)"}: ${rupiah(result.deposit, lang)}`);
  lines.push(`${id ? "Pembayaran pertama" : "First payment"}: ${rupiah(result.first, lang)}`);
  if (input.months > 1) lines.push(`${id ? `Total ${input.months} bulan` : `Total for ${input.months} months`}: ${rupiah(result.total, lang)}`);
  return {
    kind: "quote",
    title: `${room.name} · ${input.months} ${month} · ${input.people} ${id ? "orang" : input.people === 1 ? "person" : "people"}`,
    headline: `${rupiah(result.monthly, lang)}${id ? " / bulan" : " / month"}`,
    lines,
    input,
  };
}

function unitLine(no: number, lang: Lang): string {
  const unit = findUnit(no)!;
  const id = lang === "id";
  return `${no} · ${rooms[unit.type].name} · ${id ? `lantai ${unit.floor}` : `floor ${unit.floor}`} · ${sideText[unit.side][lang].split(",")[0]}`;
}

function freeCard(lang: Lang, type?: RoomId, floor?: 1 | 2 | 3): Card {
  const id = lang === "id";
  const list = freeUnits(type).filter((unit) => !floor || unit.floor === floor);
  const scope = [type ? rooms[type].name : id ? "Semua tipe" : "All types", floor ? (id ? `lantai ${floor}` : `floor ${floor}`) : ""].filter(Boolean).join(" · ");
  const soon = units.filter((unit) => unit.freeFrom && (!type || unit.type === type) && (!floor || unit.floor === floor));
  return {
    kind: "units",
    title: scope,
    headline: id ? `${list.length} kamar tersedia` : `${list.length} ${list.length === 1 ? "room" : "rooms"} available`,
    lines: [...list.slice(0, 9).map((unit) => unitLine(unit.no, lang)), ...soon.map((unit) => `${unit.no} · ${rooms[unit.type].name} · ${id ? `kosong mulai ${dateText(unit.freeFrom!, lang)}` : `free from ${dateText(unit.freeFrom!, lang)}`}`)],
    unit: list[0]?.no,
    type,
  };
}

function priceList(lang: Lang): string {
  return roomIds.map((room) => `• ${rooms[room].name} (${rooms[room].size} m²): ${rupiah(rooms[room].price, lang)}${lang === "id" ? " per bulan" : " a month"}`).join("\n");
}

function roomSummary(room: RoomId, lang: Lang): string {
  const info = rooms[room];
  const id = lang === "id";
  const free = freeUnits(room).length;
  return `${info.name}: ${info.size} m², ${info.bed[lang].toLowerCase()} ${info.bedSize}. ${info.line[lang]} ${id ? `Sewa ${rupiah(info.price, lang)} per bulan, ${free} dari ${unitsOf(room).length} kamar tersedia.` : `Rent is ${rupiah(info.price, lang)} a month, with ${free} of ${unitsOf(room).length} rooms available.`}`;
}

/**
 * Jawaban yang seluruh angkanya dihitung mesin: rincian biaya, status kamar, pilihan menurut anggaran,
 * dan keterangan bahwa situs ini proyek konsep. Null berarti pesan terakhir bukan soal itu.
 */
export function engineAnswer(turns: Turn[], lang: Lang): Answer | null {
  const id = lang === "id";
  const text = turns.at(-1)?.text ?? "";
  const s = text.toLowerCase();

  if (asksConcept.test(s)) {
    return {
      fixed: true,
      text: id
        ? `${site.name} adalah proyek konsep buatan ${site.studio.name}, jadi kos, harga, dan ketersediaan kamarnya data contoh. Semua fiturnya tetap bisa dicoba: tur scroll, denah, kalkulator sewa, dan formulir survei.`
        : `${site.name} is a concept project by ${site.studio.name}, so the house, prices and availability are sample data. Every feature still works: the scroll tour, the floor plan, the rent calculator and the viewing form.`,
    };
  }

  if (asksPayNow.test(s)) {
    return {
      fixed: true,
      section: "survei",
      text: id
        ? "Di situs ini tidak ada pembayaran, termasuk DP. Isi formulir survei dulu untuk melihat kamarnya. Kalau cocok, yang dibayar di awal adalah sewa bulan pertama dan jaminan satu bulan sewa kamar."
        : "This site does not take payments, including down payments. Send the viewing form first to see the room. If it suits you, what you pay up front is the first month and a deposit of one month of room rent.",
    };
  }

  const no = readUnit(text);
  if (no) {
    const unit = findUnit(no);
    if (!unit) return { fixed: true, section: "denah", text: id ? `Kamar ${no} tidak ada di denah. Nomor kamar kami 101 sampai 108, 201 sampai 208, dan 301 sampai 308.` : `There is no room ${no} on the plan. Our rooms are 101 to 108, 201 to 208 and 301 to 308.` };
    const room = rooms[unit.type];
    const status = statusText[unit.status][lang].toLowerCase();
    return {
      fixed: true,
      section: "denah",
      card: {
        kind: "units",
        title: `${id ? "Kamar" : "Room"} ${unit.no} · ${room.name}`,
        headline: `${statusText[unit.status][lang]}${unit.freeFrom ? (id ? `, kosong mulai ${dateText(unit.freeFrom, lang)}` : `, free from ${dateText(unit.freeFrom, lang)}`) : ""}`,
        lines: [`${id ? `Lantai ${unit.floor}` : `Floor ${unit.floor}`} · ${room.size} m² · ${room.bed[lang]}`, sideText[unit.side][lang], `${rupiah(room.price, lang)}${id ? " per bulan" : " a month"}`],
        unit: unit.no,
        type: unit.type,
      },
      text:
        unit.status === "tersedia"
          ? id
            ? `Kamar ${unit.no} masih ${status}. Mau saya bantu jadwalkan survei?`
            : `Room ${unit.no} is still ${status}. Would you like to book a viewing?`
          : id
            ? `Kamar ${unit.no} sedang ${status}. Kamar lain dengan tipe yang sama bisa dilihat di denah.`
            : `Room ${unit.no} is currently ${status}. You can find other rooms of the same type on the plan.`,
    };
  }

  const budget = readBudget(text);
  if (budget) {
    const people = readPeople(text) ?? 1;
    const fits = roomIds.filter((room) => rooms[room].price + (people === 2 ? secondPerson : 0) <= budget && (people === 1 || rooms[room].maxPeople === 2));
    if (!fits.length) {
      return {
        fixed: true,
        section: "kamar",
        text: id
          ? `Dengan ${rupiah(budget, lang)} per bulan belum ada tipe yang masuk${people === 2 ? " untuk berdua" : ""}. Tipe paling terjangkau adalah Meranti Studio, ${rupiah(rooms.meranti.price, lang)} per bulan untuk satu orang. Kontrak 12 bulan mendapat potongan 10%.`
          : `At ${rupiah(budget, lang)} a month no type fits${people === 2 ? " for two people" : ""} yet. The most affordable is Meranti Studio at ${rupiah(rooms.meranti.price, lang)} a month for one person. A 12-month contract gets 10% off.`,
      };
    }
    const lines = fits.map((room) => `• ${rooms[room].name}: ${rupiah(rooms[room].price + (people === 2 ? secondPerson : 0), lang)}${id ? " per bulan" : " a month"}, ${freeUnits(room).length} ${id ? "kamar tersedia" : "available"}`);
    return {
      fixed: true,
      section: "kamar",
      card: quoteCard({ type: fits[0], people, months: 1 }, lang),
      text: `${id ? `Dengan ${rupiah(budget, lang)} per bulan${people === 2 ? " untuk berdua" : ""}, pilihannya:` : `With ${rupiah(budget, lang)} a month${people === 2 ? " for two" : ""}, your options are:`}\n${lines.join("\n")}\n${id ? `Ini rincian untuk ${rooms[fits[0]!].name}.` : `Here is the breakdown for ${rooms[fits[0]!].name}.`}`,
    };
  }

  const typeNow = readType(text);
  const floor = readFloor(text);
  if (asksFree.test(s) && !asksCost.test(s.replace(/berapa (kamar|banyak|unit)|how many/g, ""))) {
    const card = freeCard(lang, typeNow, floor);
    const count = freeUnits(typeNow).filter((unit) => !floor || unit.floor === floor).length;
    return {
      fixed: true,
      section: "denah",
      card,
      text: count
        ? id
          ? `Saat ini ada ${count} kamar${typeNow ? ` ${rooms[typeNow].name}` : ""} yang tersedia${floor ? ` di lantai ${floor}` : ""}. Tekan tombol di bawah untuk melihat letaknya di denah.`
          : `There ${count === 1 ? "is" : "are"} ${count}${typeNow ? ` ${rooms[typeNow].name}` : ""} ${count === 1 ? "room" : "rooms"} available right now${floor ? ` on floor ${floor}` : ""}. Use the button below to see where on the plan.`
        : id
          ? `Saat ini belum ada kamar${typeNow ? ` ${rooms[typeNow].name}` : ""} yang kosong${floor ? ` di lantai ${floor}` : ""}. Kamu bisa masuk daftar tunggu lewat formulir survei.`
          : `There are no${typeNow ? ` ${rooms[typeNow].name}` : ""} rooms free${floor ? ` on floor ${floor}` : ""} right now. You can join the waiting list through the viewing form.`,
    };
  }

  const { input, rawMonths } = planFromTurns(turns);
  const sizing = readMonthsRaw(text) !== undefined || readPeople(text) !== undefined || readAddons(text) !== undefined;
  // Lanjutan singkat seperti "kalau Cendana?" setelah bertanya biaya berarti minta rincian tipe itu.
  const earlier = turns.slice(0, -1).filter((turn) => turn.role === "user");
  const costThread = earlier.some((turn) => asksCost.test(turn.text.toLowerCase()) || readMonthsRaw(turn.text) !== undefined);
  const bare = s
    .replace(/cendana|suite|jati|deluxe|meranti|studio/g, " ")
    .replace(/\b(kalau|kalo|klo|yang|tipe|kamar|aja|saja|deh|dong|gimana|bagaimana|how about|what about|and|dan|untuk|for|the|type|room|then|instead|or|atau)\b/g, " ")
    .replace(/[^a-z0-9]/g, "");
  const followUp = Boolean(typeNow) && bare === "" && costThread;
  const wantsCost = asksCost.test(s) || (sizing && Boolean(input.type)) || followUp;
  if (wantsCost && input.type && !asksCompare.test(s) && !/listrik|electric|deposit|jaminan|cara bayar|payment method|qris|transfer/.test(s)) {
    const clean = cleanInput({ months: 1, ...input });
    const notes: string[] = [];
    if (input.people === 2 && clean.people === 1) notes.push(id ? `${rooms[clean.type].name} hanya untuk satu orang, jadi saya hitung untuk satu penghuni. Untuk berdua, pilih Jati Deluxe atau Cendana Suite.` : `${rooms[clean.type].name} is for one person only, so this is worked out for one occupant. For two, choose Jati Deluxe or Cendana Suite.`);
    if (rawMonths && rawMonths !== clean.months) notes.push(id ? `Kontrak tersedia untuk ${durations.join(", ")} bulan, jadi saya pakai harga kontrak ${clean.months} bulan.` : `Contracts run for ${durations.join(", ")} months, so this uses the ${clean.months}-month rate.`);
    return {
      section: "biaya",
      card: quoteCard(clean, lang),
      text: [id ? `Ini rincian biaya ${rooms[clean.type].name}. Buka di kalkulator kalau ingin mengubah lama sewa atau tambahannya.` : `Here is the cost breakdown for ${rooms[clean.type].name}. Open it in the calculator to change the length of stay or the extras.`, ...notes].join("\n"),
    };
  }

  if (asksCost.test(s) && !input.type && !/listrik|electric|deposit|jaminan|parkir|parking|laundry|cara bayar|payment|qris|transfer/.test(s)) {
    return {
      fixed: true,
      section: "kamar",
      text: `${id ? "Sewa per bulan untuk satu orang:" : "Monthly rent for one person:"}\n${priceList(lang)}\n${id ? `Kontrak 3, 6, dan 12 bulan mendapat potongan ${discountOf[3] * 100}%, ${discountOf[6] * 100}%, dan ${discountOf[12] * 100}%. Sebutkan tipenya untuk rincian lengkap.` : `Contracts of 3, 6 and 12 months get ${discountOf[3] * 100}%, ${discountOf[6] * 100}% and ${discountOf[12] * 100}% off. Name a type for the full breakdown.`}`,
    };
  }

  return null;
}

type Topic = { test: RegExp; section?: Section; reply: (lang: Lang) => string };

const faq = (index: number) => (lang: Lang) => faqs[index]!.a[lang];
const rule = (index: number) => (lang: Lang) => `${rules[index]!.title[lang]}. ${rules[index]!.body[lang]}`;
const facility = (name: string) => (lang: Lang) => {
  const item = facilities.find((entry) => entry.id === name)!;
  return `${item.name[lang]}: ${item.body[lang]}`;
};

const topics: Topic[] = [
  { test: /listrik|token|electric|power bill|pln/i, section: "tanya", reply: faq(0) },
  { test: /deposit|jaminan|uang muka|\bdp\b/i, section: "tanya", reply: faq(2) },
  { test: /minimal|minimum|paling sebentar|shortest|diskon|potongan|discount|promo/i, section: "biaya", reply: faq(1) },
  { test: /cara bayar|pembayaran|transfer|qris|payment|pay by|kuitansi|receipt/i, section: "tanya", reply: faq(5) },
  { test: /kapan (bisa )?masuk|move in|pindah|check.?in/i, section: "tanya", reply: faq(6) },
  { test: /jam malam|curfew|pulang malam|late/i, section: "tanya", reply: rule(0) },
  { test: /tamu|guest|menginap|visitor|teman (datang|main)|bawa (teman|pacar)/i, section: "tanya", reply: rule(1) },
  { test: /rokok|merokok|smok|vape/i, section: "tanya", reply: rule(3) },
  { test: /hewan|kucing|anjing|pet|cat\b|dog\b/i, section: "tanya", reply: rule(5) },
  { test: /masak|dapur|kitchen|cook|kompor|kulkas|fridge/i, section: "fasilitas", reply: (lang) => `${facility("dapur")(lang)} ${rule(4)(lang)}` },
  { test: /wifi|wi-fi|internet|mbps/i, section: "fasilitas", reply: (lang) => (lang === "id" ? "Wi-Fi 100 Mbps sudah termasuk sewa, dengan pemancar di tiap lantai dan di ruang kerja bersama." : "100 Mbps Wi-Fi is included in the rent, with access points on every floor and in the shared work room.") },
  { test: /parkir|parking|motor|garasi|garage/i, section: "fasilitas", reply: (lang) => `${facility("parkir")(lang)} ${lang === "id" ? `Parkir mobil ${rupiah(addons.mobil.price, lang)} per bulan.` : `Car parking is ${rupiah(addons.mobil.price, lang)} a month.`}` },
  { test: /laundry|londri|cuci|jemur|washing/i, section: "fasilitas", reply: (lang) => `${facility("laundry")(lang)} ${lang === "id" ? `Layanan kiloan ${rupiah(addons.laundry.price, lang)} per bulan.` : `The by-weight service is ${rupiah(addons.laundry.price, lang)} a month.`}` },
  { test: /aman|keamanan|cctv|satpam|penjaga|security|safe|kartu akses|key.?card/i, section: "fasilitas", reply: facility("aman") },
  { test: /bersih|kebersihan|cleaning|housekeeping|sprei|linen/i, section: "fasilitas", reply: (lang) => `${facility("bersih")(lang)} ${lang === "id" ? `Kebersihan harian bisa ditambah ${rupiah(addons.harian.price, lang)} per bulan.` : `Daily cleaning can be added for ${rupiah(addons.harian.price, lang)} a month.`}` },
  { test: /kerja|wfh|cowork|co-work|work ?room|meeting|rapat/i, section: "fasilitas", reply: facility("kerja") },
  { test: /taman|garden|lounge|kolam|pond|nongkrong|kumpul|hang ?out/i, section: "fasilitas", reply: facility("taman") },
  { test: /atap|rooftop|roof/i, section: "fasilitas", reply: facility("atap") },
  { test: /kamar mandi|bathroom|water heater|air panas|hot water|shower|toilet|\bac\b|air con/i, section: "kamar", reply: (lang) => (lang === "id" ? "Semua tipe punya kamar mandi dalam dengan water heater dan AC inverter. Cendana Suite memakai rain shower." : "Every type has an en-suite bathroom with a water heater and inverter AC. Cendana Suite has a rain shower.") },
  { test: /berdua|pasangan|pasutri|couple|two people|sharing/i, section: "tanya", reply: faq(3) },
  {
    test: /lokasi|alamat|di ?mana|where|address|mrt|stasiun|station|dekat|near|jarak|far|kantor|office|kemang|blok m|scbd|senayan|simatupang/i,
    section: "lokasi",
    reply: (lang) => {
      const near = places.slice(0, 1).concat(places.filter((place) => ["simatupang", "blokm", "scbd"].includes(place.id)));
      return `${lang === "id" ? `Alamat kami di ${fullAddress}.` : `We are at ${fullAddress}.`} ${near.map((place) => `${place.name[lang]} ${place.minutes} ${lang === "id" ? "menit" : "min"} ${modeText[place.mode][lang]}`).join(", ")}. ${lang === "id" ? "Waktu tempuh adalah perkiraan." : "Travel times are estimates."}`;
    },
  },
  { test: /survei|survey|lihat (kamar|langsung)|kunjung|visit|viewing|datang|booking|pesan kamar|reserve|book/i, section: "survei", reply: faq(4) },
  { test: /termasuk|include|dapat apa|fasilitas|facilit|amenit/i, section: "fasilitas", reply: (lang) => `${lang === "id" ? "Sudah termasuk sewa:" : "Included in the rent:"} ${included.map((item) => item[lang]).join(", ")}. ${lang === "id" ? "Fasilitas bersama: Taman Dalam, dapur, ruang kerja, teras atap, dan laundry." : "Shared facilities: the Indoor Garden, kitchen, work room, roof terrace and laundry."}` },
];

/** Jawaban kata kunci dari berkas data yang sama dengan halaman. */
export function topicAnswer(text: string, lang: Lang): Answer {
  const id = lang === "id";
  const s = text.toLowerCase();

  if (asksCompare.test(s)) {
    return {
      section: "kamar",
      text: `${roomIds.map((room) => `• ${rooms[room].name}: ${rooms[room].size} m², ${rooms[room].bed[lang].toLowerCase()}, ${rooms[room].highlights[0]![lang].toLowerCase()}, ${rupiah(rooms[room].price, lang)}`).join("\n")}\n${id ? "Cendana paling lapang dan punya balkon, Jati paling seimbang untuk bekerja dari kamar, Meranti paling hemat untuk satu orang." : "Cendana is the largest and has a balcony, Jati is the best balance for working from your room, and Meranti is the most economical for one person."}`,
    };
  }
  const type = readType(text);
  if (type) return { section: "kamar", text: roomSummary(type, lang) };

  const topic = topics.find((item) => item.test.test(s));
  if (topic) return { section: topic.section, text: topic.reply(lang) };

  if (/^(hai|halo|hello|hi|hey|pagi|siang|sore|malam|selamat|permisi|assalam)/i.test(s.trim())) {
    return { text: id ? `Halo! Saya ${site.assistant}. Saya bisa menghitung biaya sewa, mengecek kamar yang kosong, atau menjelaskan fasilitas dan aturan rumah. Mau mulai dari mana?` : `Hello! I am ${site.assistant}. I can work out rent, check which rooms are free, or explain the facilities and house rules. Where shall we start?` };
  }
  if (/terima kasih|makasih|thanks|thank you|thx/i.test(s)) return { text: id ? "Sama-sama. Kalau sudah siap melihat langsung, formulir survei ada di bagian bawah halaman." : "You are welcome. When you are ready to see it in person, the viewing form is at the bottom of the page." };

  return {
    section: "survei",
    text: id
      ? `Saya belum punya jawabannya. Coba tanyakan harga tipe tertentu, kamar yang kosong, fasilitas, aturan rumah, atau lokasi. Untuk hal lain, tulis di catatan formulir survei supaya dijawab pengelola.`
      : `I do not have an answer for that yet. Try asking about the price of a type, free rooms, facilities, house rules or the location. For anything else, add it to the notes of the viewing form and the manager will reply.`,
  };
}

/** Jawaban tanpa model bahasa. */
export function localAnswer(turns: Turn[], lang: Lang): Answer {
  return engineAnswer(turns, lang) ?? topicAnswer(turns.at(-1)?.text ?? "", lang);
}

/** Isi kartu sebagai teks, untuk memeriksa angka yang ditulis model. */
export function cardText(card: Card): string {
  return [card.title, card.headline, ...card.lines].join("\n");
}
