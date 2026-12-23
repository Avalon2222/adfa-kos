import { facilities, faqs, modeText, places, rules } from "../../data/content.ts";
import { freeUnits, included, roomIds, rooms, units, unitsOf } from "../../data/rooms.ts";
import { fullAddress, site } from "../../data/site.ts";
import { rupiah } from "../format.ts";
import { addonIds, addons, discountOf, durations, secondPerson } from "../price.ts";
import type { Lang } from "../types.ts";

/** Fakta yang boleh dipakai model bahasa. Semuanya diambil dari berkas data yang sama dengan halaman. */
export function facts(): string {
  return [
    `${site.name}: kos eksklusif satu bangunan, ${units.length} kamar di 3 lantai, semua mengelilingi Taman Dalam beratap kaca. Alamat: ${fullAddress}. ${site.hours.id}. Telepon ${site.phoneLabel}, email ${site.email}.`,
    `Ini situs konsep buatan ${site.studio.name}; kos, harga, dan ketersediaannya data contoh.`,
    `TIPE KAMAR (sewa per bulan untuk 1 orang):\n${roomIds
      .map((id) => {
        const room = rooms[id];
        return `- ${room.name}: ${room.size} m², ${room.bed.id} ${room.bedSize}, maksimal ${room.maxPeople} orang, ${rupiah(room.price)}. ${room.line.id} Isi: ${room.items.map((item) => item.id).join("; ")}. Tersedia ${freeUnits(id).length} dari ${unitsOf(id).length} kamar.`;
      })
      .join("\n")}`,
    `SUDAH TERMASUK SEWA: ${included.map((item) => item.id).join(", ")}. Listrik kamar memakai token masing-masing.`,
    `PENGHUNI KEDUA (hanya Cendana dan Jati): tambah ${rupiah(secondPerson)} per bulan.`,
    `TAMBAHAN PER BULAN: ${addonIds.map((id) => `${addons[id].name.id} ${rupiah(addons[id].price)} (${addons[id].note.id})`).join("; ")}.`,
    `POTONGAN KONTRAK (dari sewa kamar): ${durations.map((months) => `${months} bulan ${discountOf[months] * 100}%`).join(", ")}. Jaminan satu bulan sewa kamar.`,
    `FASILITAS BERSAMA:\n${facilities.map((item) => `- ${item.name.id}: ${item.body.id}`).join("\n")}`,
    `ATURAN RUMAH:\n${rules.map((item) => `- ${item.title.id}: ${item.body.id}`).join("\n")}`,
    `TANYA JAWAB:\n${faqs.map((item) => `- ${item.q.id} ${item.a.id}`).join("\n")}`,
    `SEKITAR (perkiraan): ${places.map((place) => `${place.name.id} ${place.minutes} menit ${modeText[place.mode].id}`).join("; ")}.`,
  ].join("\n\n");
}

export function systemPrompt(lang: Lang): string {
  return [
    `Kamu adalah ${site.assistant}, asisten di situs ${site.name}. Jawab dalam ${lang === "id" ? "bahasa Indonesia yang santai tetapi sopan, memakai kata kamu" : "English, friendly and plain"}.`,
    `${site.name} adalah proyek konsep dengan data contoh. Kalau ditanya apakah kos ini nyata atau siapa pembuatnya, katakan dengan jujur bahwa ini proyek konsep buatan ${site.studio.name} dan fiturnya bisa dicoba.`,
    "Jawab singkat, paling banyak 70 kata, tanpa markdown. Pakai hanya fakta di bawah. Kalau tidak ada di fakta, katakan belum tahu dan arahkan ke formulir survei.",
    "ATURAN ANGKA: jangan menghitung total, potongan, atau pembayaran pertama sendiri. Server yang menghitung dan menampilkannya sebagai kartu di bawah jawabanmu. Harga yang tertulis di FAKTA boleh disebut apa adanya. Tulis nominal lengkap seperti Rp 4.800.000.",
    "Kalau server sudah menyiapkan kartu (lihat catatan KARTU di pesan terakhir), tulis satu atau dua kalimat pengantar saja dan jangan mengulang isi kartunya. Jangan menjanjikan kartu yang tidak ada.",
    "Jangan menjanjikan kamar pasti tersedia, jangan menerima pembayaran, dan jangan memberi nasihat hukum. Untuk memesan, arahkan ke formulir survei.",
    "section: bagian halaman yang paling relevan (kamar, denah, fasilitas, biaya, lokasi, tanya, survei) atau string kosong.",
    `FAKTA:\n${facts()}`,
  ].join("\n\n");
}
