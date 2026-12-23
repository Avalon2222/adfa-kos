import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { facilities, faqs, home, moments, places, rules, stats } from "../src/data/content.ts";
import { findUnit, freeUnits, included, roomIds, rooms, units, unitsOf } from "../src/data/rooms.ts";
import { site } from "../src/data/site.ts";
import { scenes } from "../src/data/tur.ts";
import { shotIds } from "../src/tour/shots.ts";

const both = (text: { id: string; en: string }) => assert.ok(text.id.trim() && text.en.trim(), JSON.stringify(text));
const onDisk = (path: string) => assert.ok(existsSync(`public${path}`), `berkas ${path} tidak ada`);

test("24 kamar: delapan per lantai, nomor unik", () => {
  assert.equal(units.length, 24);
  assert.equal(new Set(units.map((unit) => unit.no)).size, 24);
  for (const floor of [1, 2, 3] as const) {
    const onFloor = units.filter((unit) => unit.floor === floor);
    assert.deepEqual(onFloor.map((unit) => unit.no), [1, 2, 3, 4, 5, 6, 7, 8].map((slot) => floor * 100 + slot));
  }
  assert.equal(findUnit(204)?.type, "jati");
  assert.equal(findUnit(109), undefined);
});

test("jumlah kamar per tipe: makin elit makin sedikit", () => {
  assert.deepEqual(roomIds, ["cendana", "jati", "meranti"]);
  assert.deepEqual(roomIds.map((room) => unitsOf(room).length), [5, 8, 11]);
  assert.ok(rooms.cendana.price > rooms.jati.price && rooms.jati.price > rooms.meranti.price);
  assert.ok(rooms.cendana.size > rooms.jati.size && rooms.jati.size > rooms.meranti.size);
  assert.equal(rooms.meranti.maxPeople, 1);
});

test("ketersediaan contoh konsisten", () => {
  assert.equal(freeUnits().length, 9);
  assert.deepEqual(roomIds.map((room) => freeUnits(room).length), [2, 3, 4]);
  assert.deepEqual(units.filter((unit) => unit.status === "dipesan").map((unit) => unit.no), [206, 304]);
  for (const unit of units) {
    if (!unit.freeFrom) continue;
    assert.equal(unit.status, "terisi");
    assert.match(unit.freeFrom, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(!Number.isNaN(Date.parse(unit.freeFrom)));
  }
  // Tiap lantai punya kamar kosong, supaya denah tidak pernah tampak penuh.
  for (const floor of [1, 2, 3]) assert.ok(units.some((unit) => unit.floor === floor && unit.status === "tersedia"));
});

test("tiap tipe kamar lengkap dalam dua bahasa", () => {
  for (const id of roomIds) {
    const room = rooms[id];
    for (const text of [room.rank, room.bed, room.mood, room.line, room.body, room.photo.alt, ...room.highlights, ...room.items]) both(text);
    assert.equal(room.highlights.length, 4);
    assert.ok(room.items.length >= 6);
    assert.equal(room.details.length, 3);
    for (const detail of room.details) {
      both(detail.alt);
      both(detail.caption);
      onDisk(detail.src);
    }
    onDisk(room.photo.wide);
    onDisk(room.photo.tall);
  }
  included.forEach(both);
});

test("semua foto tur tersedia dalam dua format dan dua ukuran", () => {
  for (const shot of shotIds) {
    for (const format of ["wide", "tall"]) {
      onDisk(`/media/${shot}-${format}.webp`);
      onDisk(`/media/${shot}-${format}-kecil.webp`);
    }
  }
  for (const moment of moments) onDisk(moment.src);
  onDisk("/og.jpg");
  // Tidak ada berkas media yang tertinggal tanpa dipakai.
  const used = new Set<string>();
  for (const shot of shotIds) for (const format of ["wide", "tall"]) used.add(`${shot}-${format}.webp`).add(`${shot}-${format}-kecil.webp`);
  for (const id of roomIds) for (const detail of rooms[id].details) used.add(detail.src.replace("/media/", ""));
  assert.deepEqual(readdirSync("public/media").filter((name) => !used.has(name)), []);
});

test("isi halaman lengkap dalam dua bahasa", () => {
  for (const item of stats) (both(item.value), both(item.label));
  for (const item of facilities) (both(item.name), both(item.body));
  for (const item of moments) (both(item.time), both(item.line));
  for (const item of rules) (both(item.title), both(item.body));
  for (const item of faqs) (both(item.q), both(item.a));
  for (const item of places) (both(item.name), both(item.kind));
  for (const scene of scenes) (both(scene.title), both(scene.body));
  assert.equal(facilities.length, 8);
  assert.ok(faqs.length >= 6);
});

test("peta sekitar: semua tempat ada di dalam bingkai", () => {
  for (const place of [...places, { ...home, minutes: 1 }]) {
    assert.ok(place.x >= 4 && place.x <= 96 && place.y >= 4 && place.y <= 96);
    assert.ok(place.minutes > 0);
  }
  assert.equal(new Set(places.map((place) => place.id)).size, places.length);
});

test("situs masih ditandai sebagai proyek konsep", () => {
  assert.equal(site.official, false);
  assert.equal(site.whatsapp, "");
  assert.match(site.studio.url, /^https:\/\/adfa-stones\.vercel\.app\/\?ref=adfa-kos$/);
  assert.match(site.email, /\.example$/);
});

test("tidak ada nama alat atau alamat pribadi di kode sumber", () => {
  const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? walk(`${dir}/${entry.name}`) : [`${dir}/${entry.name}`]));
  for (const file of walk("src").filter((name) => /\.(ts|tsx|css)$/.test(name))) {
    const text = readFileSync(file, "utf8");
    assert.doesNotMatch(text, /@gmail\.com/i, file);
  }
});
