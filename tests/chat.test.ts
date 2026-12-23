import assert from "node:assert/strict";
import { test } from "node:test";
import { engineAnswer, localAnswer, planFromTurns } from "../src/lib/chat/engine.ts";
import type { Turn } from "../src/lib/chat/engine.ts";
import { facts, systemPrompt } from "../src/lib/chat/knowledge.ts";
import { answer, readModelReply } from "../src/lib/chat/model.ts";
import { amountsIn, readAddons, readBudget, readFloor, readMonthsRaw, readPeople, readType, readUnit, tierOf } from "../src/lib/chat/read.ts";
import { quote } from "../src/lib/price.ts";

const ask = (...texts: string[]): Turn[] => texts.flatMap((text, index) => (index < texts.length - 1 ? [{ role: "user" as const, text }, { role: "assistant" as const, text: "..." }] : [{ role: "user" as const, text }]));
const reply = (text: string, section = "") => JSON.stringify({ reply: text, section });

test("membaca tipe kamar dari kata sehari-hari", () => {
  assert.equal(readType("yang suite berapa?"), "cendana");
  assert.equal(readType("Jati Deluxe"), "jati");
  assert.equal(readType("tipe studio"), "meranti");
  assert.equal(readType("yang paling murah"), "meranti");
  assert.equal(readType("kamar yang ada balkon"), "cendana");
  assert.equal(readType("the cheapest one"), "meranti");
  assert.equal(readType("halo"), undefined);
  // "sejati" bukan tipe Jati.
  assert.equal(readType("rumah sejati"), undefined);
});

test("membaca lama sewa dan membulatkannya ke pilihan kontrak", () => {
  assert.equal(readMonthsRaw("6 bulan"), 6);
  assert.equal(readMonthsRaw("setahun"), 12);
  assert.equal(readMonthsRaw("1,5 tahun"), 18);
  assert.equal(readMonthsRaw("2 tahun"), 24);
  assert.equal(readMonthsRaw("per bulan"), 1);
  assert.equal(readMonthsRaw("for 3 months"), 3);
  assert.equal(readMonthsRaw("half a year"), 6);
  assert.equal(readMonthsRaw("ada wifi?"), undefined);
  assert.deepEqual([1, 2, 3, 5, 6, 11, 12, 30].map(tierOf), [1, 1, 3, 3, 6, 6, 12, 12]);
});

test("membaca penghuni, tambahan, nomor kamar, lantai, dan anggaran", () => {
  assert.equal(readPeople("berdua sama istri"), 2);
  assert.equal(readPeople("sendirian"), 1);
  assert.equal(readPeople("for two people"), 2);
  assert.equal(readPeople("kamar jati"), undefined);
  assert.deepEqual(readAddons("laundry sama parkir mobil"), ["laundry", "mobil"]);
  assert.deepEqual(readAddons("with daily cleaning"), ["harian"]);
  assert.deepEqual(readAddons("tanpa tambahan"), []);
  assert.equal(readAddons("jati 6 bulan"), undefined);
  assert.equal(readUnit("kamar 204 masih kosong?"), 204);
  assert.equal(readUnit("yang 306 gimana"), 306);
  assert.equal(readUnit("kamar 999"), 999);
  assert.equal(readUnit("budget 4.500.000"), undefined);
  assert.equal(readUnit("wifi 100 mbps"), undefined);
  assert.equal(readFloor("lantai 3"), 3);
  assert.equal(readFloor("lantai dua"), 2);
  assert.equal(readFloor("on the 2nd floor"), 2);
  assert.equal(readFloor("lantai atas"), 3);
  assert.equal(readFloor("ground floor"), 1);
  assert.equal(readBudget("budget 4,5 juta"), 4_500_000);
  assert.equal(readBudget("maksimal 5jt"), 5_000_000);
  assert.equal(readBudget("under Rp 4.000.000"), 4_000_000);
  assert.equal(readBudget("jati 4,8 juta ya?"), undefined);
  assert.deepEqual(amountsIn("Rp 4.512.000 dan 6,5 juta, plus 750 ribu"), [4_512_000, 6_500_000, 750_000]);
});

test("pertanyaan biaya dijawab dengan kartu yang angkanya sama dengan kalkulator", () => {
  const result = localAnswer(ask("Jati 6 bulan berdua plus laundry berapa?"), "id");
  assert.equal(result.section, "biaya");
  assert.equal(result.card?.kind, "quote");
  if (result.card?.kind !== "quote") return;
  assert.deepEqual(result.card.input, { type: "jati", months: 6, people: 2, addons: ["laundry"] });
  const expected = quote(result.card.input);
  assert.ok(result.card.headline.includes("5.467.000"));
  assert.equal(expected.monthly, 5_467_000);
  assert.ok(result.card.lines.some((line) => line.includes("10.267.000")));
  assert.ok(result.card.lines.some((line) => line.includes("32.802.000")));
});

test("jawaban berbahasa Inggris memakai format Inggris", () => {
  const result = localAnswer(ask("How much is Jati for 6 months for two people with laundry?"), "en");
  assert.equal(result.card?.kind, "quote");
  assert.ok(result.card?.headline.includes("5,467,000"));
  assert.match(result.text, /breakdown/i);
});

test("pilihan diingat sepanjang obrolan dan lanjutan singkat mendapat kartu baru", () => {
  const plan = planFromTurns(ask("biaya jati 6 bulan", "berdua ya", "tambah laundry"));
  assert.deepEqual(plan.input, { type: "jati", months: 6, people: 2, addons: ["laundry"] });

  const next = localAnswer(ask("biaya jati 6 bulan", "kalau cendana?"), "id");
  assert.equal(next.card?.kind, "quote");
  if (next.card?.kind === "quote") assert.deepEqual(next.card.input, { type: "cendana", months: 6, people: 1, addons: [] });

  // Tanpa obrolan biaya sebelumnya, menyebut tipe saja berarti minta penjelasan kamarnya.
  const first = localAnswer(ask("kalau cendana?"), "id");
  assert.equal(first.card, undefined);
  assert.equal(first.section, "kamar");
  // Pertanyaan lain tentang tipe itu tidak boleh berubah menjadi kartu biaya.
  assert.equal(localAnswer(ask("biaya jati 6 bulan", "cendana ada balkon?"), "id").card, undefined);
});

test("lama sewa di luar pilihan kontrak dijelaskan", () => {
  const result = localAnswer(ask("cendana 8 bulan berapa"), "id");
  assert.equal(result.card?.kind, "quote");
  if (result.card?.kind === "quote") assert.equal(result.card.input.months, 6);
  assert.match(result.text, /1, 3, 6, 12 bulan/);
});

test("Meranti untuk berdua dihitung satu orang dan diberi tahu alasannya", () => {
  const result = localAnswer(ask("meranti berdua 3 bulan berapa?"), "id");
  if (result.card?.kind === "quote") assert.equal(result.card.input.people, 1);
  assert.match(result.text, /hanya untuk satu orang/);
});

test("kamar kosong dijawab dari data denah", () => {
  const all = engineAnswer(ask("ada kamar kosong?"), "id");
  assert.ok(all?.fixed);
  assert.equal(all?.card?.kind, "units");
  assert.equal(all?.card?.headline, "9 kamar tersedia");

  const floor = engineAnswer(ask("kamar kosong di lantai 3 apa aja?"), "id");
  assert.equal(floor?.card?.headline, "3 kamar tersedia");
  assert.ok(floor?.card?.lines.some((line) => line.startsWith("306")));
  assert.ok(!floor?.card?.lines.some((line) => line.startsWith("204")));

  const typed = engineAnswer(ask("cendana masih ada yang kosong?"), "id");
  assert.equal(typed?.card?.headline, "2 kamar tersedia");

  const english = engineAnswer(ask("which rooms are free on floor 2?"), "en");
  assert.equal(english?.card?.headline, "3 rooms available");
});

test("status satu kamar", () => {
  const free = engineAnswer(ask("kamar 204 masih kosong?"), "id");
  assert.equal(free?.card?.kind, "units");
  if (free?.card?.kind === "units") assert.equal(free.card.unit, 204);
  assert.match(free!.text, /masih tersedia/);
  assert.match(engineAnswer(ask("kamar 201 kosong?"), "id")!.text, /sedang terisi/);
  assert.match(engineAnswer(ask("kamar 305"), "id")!.card!.headline, /15 Januari 2027/);
  assert.match(engineAnswer(ask("kamar 999"), "id")!.text, /tidak ada di denah/);
});

test("anggaran menyaring tipe yang masuk", () => {
  const four = engineAnswer(ask("budget 4 juta dapat tipe apa?"), "id");
  assert.match(four!.text, /Meranti Studio/);
  assert.doesNotMatch(four!.text, /Jati Deluxe/);
  const five = engineAnswer(ask("my budget is 5 million"), "en");
  assert.match(five!.text, /Jati Deluxe/);
  assert.match(five!.text, /Meranti Studio/);
  assert.doesNotMatch(five!.text, /Cendana Suite:/);
  const low = engineAnswer(ask("budget 2 juta"), "id");
  assert.equal(low?.card, undefined);
  assert.match(low!.text, /belum ada tipe/);
  // Berdua dengan anggaran 5 juta: Jati berdua 5.550.000, jadi belum masuk.
  assert.match(engineAnswer(ask("budget 5 juta berdua"), "id")!.text, /belum ada tipe/);
});

test("pertanyaan apakah kos ini nyata dijawab jujur", () => {
  for (const question of ["ini kos beneran?", "is this place real?", "siapa yang bikin web ini?"]) {
    const result = engineAnswer(ask(question), question.startsWith("is") ? "en" : "id");
    assert.ok(result?.fixed, question);
    assert.match(result!.text, /proyek konsep|concept project/);
    assert.match(result!.text, /ADFA STONES/);
  }
});

test("topik umum dijawab dari data halaman", () => {
  assert.match(localAnswer(ask("listrik sudah termasuk?"), "id").text, /token/);
  assert.match(localAnswer(ask("boleh bawa kucing?"), "id").text, /hewan peliharaan/);
  assert.match(localAnswer(ask("dekat mrt?"), "id").text, /MRT Cipete Raya 6 menit/);
  assert.match(localAnswer(ask("ada wifi?"), "id").text, /100 Mbps/);
  assert.match(localAnswer(ask("is there a curfew?"), "en").text, /key card|any time/i);
  assert.equal(localAnswer(ask("bedanya cendana sama jati apa?"), "id").section, "kamar");
  assert.match(localAnswer(ask("halo"), "id").text, /Kinan/);
  assert.equal(localAnswer(ask("resep rendang dong"), "id").section, "survei");
});

test("balasan model diperiksa sebelum tampil", () => {
  const cost = ask("Jati 6 bulan berdua plus laundry berapa?");
  const ok = readModelReply(reply("Ini rincian Jati Deluxe untuk 6 bulan, berdua, dengan laundry.", "biaya"), cost, "id");
  assert.equal(ok?.card?.kind, "quote");
  assert.match(ok!.text, /^Ini rincian Jati Deluxe/);

  // Angka yang tidak ada di data atau di kartu ditolak.
  assert.equal(readModelReply(reply("Biayanya Rp 3.000.000 per bulan."), cost, "id"), null);
  // Angka dari kartu boleh disebut.
  assert.ok(readModelReply(reply("Totalnya Rp 5.467.000 per bulan, rinciannya di bawah."), cost, "id"));
  // Pengantar yang mengulang isi kartu ditolak.
  assert.equal(readModelReply(reply("Jati Deluxe cocok untuk berdua dan sudah termasuk banyak hal. ".repeat(8)), cost, "id"), null);
  // Total setahun tidak termasuk jaminan, jadi penjelasan seperti ini tidak boleh tampil.
  assert.equal(readModelReply(reply("Totalnya Rp 5.467.000 per bulan, termasuk jaminan."), cost, "id"), null);
  // Janji kamar pasti ada, dan kartu yang tidak dilampirkan, ditolak.
  assert.equal(readModelReply(reply("Kamar pasti tersedia untuk kamu."), ask("ada wifi?"), "id"), null);
  assert.equal(readModelReply(reply("Lihat rincian pada kartu di bawah."), ask("ada wifi?"), "id"), null);
  assert.equal(readModelReply("bukan json", ask("ada wifi?"), "id"), null);
  assert.equal(readModelReply(JSON.stringify({ reply: 12 }), ask("ada wifi?"), "id"), null);

  const plain = readModelReply(reply("Wi-Fi 100 Mbps sudah termasuk sewa.", "fasilitas"), ask("ada wifi?"), "id");
  assert.deepEqual(plain, { text: "Wi-Fi 100 Mbps sudah termasuk sewa.", section: "fasilitas" });

  // Jawaban yang dikunci mesin tidak bisa ditimpa model.
  const locked = readModelReply(reply("Ya, ini kos sungguhan sejak 2010."), ask("ini kos beneran?"), "id");
  assert.match(locked!.text, /proyek konsep/);
});

test("tanpa kunci API, jawaban datang dari mesin lokal", async () => {
  const quick = await answer(ask("biaya meranti 12 bulan"), "id", undefined);
  assert.equal(quick.mode, "quick");
  assert.equal(quick.card?.kind, "quote");
  assert.ok(quick.card?.headline.includes("3.240.000"));
});

test("bahan untuk model memuat fakta utama dan tetap ringkas", () => {
  const text = facts();
  for (const needle of ["Cendana Suite", "Jati Deluxe", "Meranti Studio", "Rp 6.500.000", "Rp 4.800.000", "Rp 3.600.000", "konsep buatan ADFA STONES", "MRT Cipete Raya", "Taman Dalam"]) assert.ok(text.includes(needle), needle);
  assert.ok(systemPrompt("id").length < 9000, String(systemPrompt("id").length));
  assert.match(systemPrompt("en"), /English/);
});

test("permintaan bayar DP diarahkan ke formulir survei, bukan daftar harga", () => {
  for (const text of ["bisa bayar DP sekarang biar kamarnya aman?", "ada tanda jadi ga?", "Can I pay now for room 204?"]) {
    const result = localAnswer(ask(text), /pay/.test(text) ? "en" : "id");
    assert.equal(result.section, "survei", text);
    assert.ok(!result.text.includes("Rp"), text);
  }
  assert.notEqual(localAnswer(ask("cara bayar sewa gimana?"), "id").section, "survei");
});
