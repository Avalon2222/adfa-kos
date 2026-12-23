import assert from "node:assert/strict";
import { test } from "node:test";
import { rooms } from "../src/data/rooms.ts";
import { clockText, dateText, rupiah, rupiahShort } from "../src/lib/format.ts";
import { addons, cleanInput, discountOf, durations, fromQuery, quote, secondPerson, toQuery } from "../src/lib/price.ts";

test("kontrak bulanan tanpa tambahan sama dengan harga kamar", () => {
  for (const type of ["cendana", "jati", "meranti"] as const) {
    const result = quote({ type, months: 1, people: 1, addons: [] });
    assert.equal(result.monthly, rooms[type].price);
    assert.equal(result.discount, 0);
    assert.equal(result.deposit, rooms[type].price);
    assert.equal(result.first, rooms[type].price * 2);
    assert.equal(result.total, rooms[type].price);
    assert.equal(result.saving, 0);
  }
});

test("Jati 6 bulan untuk satu orang", () => {
  const result = quote({ type: "jati", months: 6, people: 1, addons: [] });
  assert.equal(result.discount, 288_000);
  assert.equal(result.monthly, 4_512_000);
  assert.equal(result.first, 9_312_000);
  assert.equal(result.total, 27_072_000);
  assert.equal(result.saving, 1_728_000);
});

test("penghuni kedua ikut mendapat potongan, tambahan tidak", () => {
  const result = quote({ type: "jati", months: 6, people: 2, addons: ["laundry"] });
  assert.equal(result.second, secondPerson);
  assert.equal(result.rent, 5_550_000);
  assert.equal(result.discount, 333_000);
  assert.equal(result.extrasTotal, addons.laundry.price);
  assert.equal(result.monthly, 5_467_000);
  // Jaminan tetap satu bulan sewa kamar, tanpa penghuni kedua dan tanpa tambahan.
  assert.equal(result.deposit, 4_800_000);
  assert.equal(result.total, 5_467_000 * 6);
});

test("potongan dibulatkan ke ribuan", () => {
  const result = quote({ type: "cendana", months: 3, people: 2, addons: [] });
  assert.equal(result.discount % 1000, 0);
  assert.equal(result.discount, 218_000);
  for (const months of durations) assert.equal(quote({ type: "meranti", months }).discount % 1000, 0);
});

test("makin lama kontrak, makin murah per bulan", () => {
  for (const type of ["cendana", "jati", "meranti"] as const) {
    const monthly = durations.map((months) => quote({ type, months }).monthly);
    for (let i = 1; i < monthly.length; i++) assert.ok(monthly[i]! < monthly[i - 1]!);
  }
  assert.deepEqual(durations.map((months) => discountOf[months]), [0, 0.03, 0.06, 0.1]);
});

test("Meranti tidak bisa diisi berdua", () => {
  const clean = cleanInput({ type: "meranti", people: 2 });
  assert.equal(clean.people, 1);
  assert.equal(quote({ type: "meranti", months: 1, people: 2 }).second, 0);
});

test("masukan yang tidak sah dirapikan", () => {
  const clean = cleanInput({ type: "villa" as never, months: 5 as never, addons: ["mobil", "laundry", "laundry", "kolam" as never] });
  assert.equal(clean.type, "jati");
  assert.equal(clean.months, 6);
  assert.deepEqual(clean.addons, ["laundry", "mobil"]);
});

test("pilihan kalkulator bisa dibagikan lewat alamat halaman", () => {
  const input = cleanInput({ type: "cendana", months: 12, people: 2, addons: ["harian", "mobil"] });
  const query = toQuery(input);
  assert.equal(query, "tipe=cendana&durasi=12&penghuni=2&tambah=mobil%2Charian");
  assert.deepEqual(cleanInput(fromQuery(new URLSearchParams(query))), input);
  assert.deepEqual(fromQuery(new URLSearchParams("tipe=hotel&durasi=7&penghuni=5")), {});
  assert.deepEqual(fromQuery(new URLSearchParams("tambah=")), { addons: [] });
});

test("format rupiah, jam, dan tanggal", () => {
  assert.equal(rupiah(4_512_000), "Rp 4.512.000");
  assert.equal(rupiah(4_512_000, "en"), "Rp 4,512,000");
  assert.equal(rupiahShort(6_500_000), "Rp 6,5 jt");
  assert.equal(rupiahShort(750_000), "Rp 750.000");
  assert.equal(clockText(6 * 60 + 30), "06.30");
  assert.equal(clockText(16 * 60 + 5, "en"), "4:05 PM");
  assert.equal(dateText("2027-01-15"), "15 Januari 2027");
  assert.equal(dateText("2027-02-01", "en"), "February 1, 2027");
});
