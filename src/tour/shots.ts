import type { Door, Format, View } from "./types.ts";

export type Place = "fasad" | "taman" | "cendana" | "jati" | "meranti";
export type ShotId = "fasad-pagi" | "fasad-malam" | "taman-siang" | "taman-senja" | "taman-malam" | "cendana" | "jati" | "meranti";
export type DoorId = "utama" | "tengah" | "kiri" | "kanan";

type Geometry = Omit<View, "src" | "small">;

/**
 * Ukuran ruang tiap tempat, dibaca dari fotonya: letak dinding belakang, titik hilang, dan lensa.
 * Foto pagi, senja, dan malam dari tempat yang sama memakai ukuran yang sama karena sudut
 * pengambilannya persis sama.
 */
const geometry: Record<Place, Record<Format, Geometry>> = {
  fasad: {
    wide: { size: [1200, 768], vp: [0.5, 0.7474], wall: { left: null, top: null, right: null, bottom: 0.8398 }, lens: 0.45, focus: [0.5, 0.56] },
    tall: { size: [768, 1288], vp: [0.4987, 0.592], wall: { left: null, top: null, right: null, bottom: 0.736 }, lens: 0.289, focus: [0.5, 0.5] },
  },
  taman: {
    wide: { size: [1200, 768], vp: [0.4988, 0.5827], wall: { left: 0.2833, top: 0.1693, right: 0.7167, bottom: 0.6855 }, lens: 0.55, focus: [0.5, 0.54] },
    tall: { size: [768, 1288], vp: [0.4974, 0.6064], wall: { left: 0.2083, top: 0.2275, right: 0.7904, bottom: 0.7057 }, lens: 0.569, focus: [0.5, 0.5] },
  },
  cendana: {
    wide: { size: [1200, 768], vp: [0.5008, 0.4883], wall: { left: 0.2767, top: 0.1953, right: 0.71, bottom: 0.6641 }, lens: 0.58, focus: [0.5, 0.52] },
    tall: { size: [768, 1288], vp: [0.4889, 0.526], wall: { left: 0.1341, top: 0.3354, right: 0.8438, bottom: 0.6405 }, lens: 0.89, focus: [0.5, 0.5] },
  },
  jati: {
    wide: { size: [1200, 768], vp: [0.4925, 0.4818], wall: { left: 0.2183, top: 0.1302, right: 0.7892, bottom: 0.7201 }, lens: 0.58, focus: [0.5, 0.52] },
    tall: { size: [768, 1288], vp: [0.5117, 0.5085], wall: { left: 0.0885, top: 0.3261, right: 0.9141, bottom: 0.6599 }, lens: 0.913, focus: [0.5, 0.5] },
  },
  meranti: {
    wide: { size: [1200, 768], vp: [0.5125, 0.4935], wall: { left: 0.2283, top: 0.0781, right: 0.8408, bottom: 0.7786 }, lens: 0.58, focus: [0.5, 0.52] },
    tall: { size: [768, 1288], vp: [0.4974, 0.5078], wall: { left: 0.1302, top: 0.278, right: 0.9701, bottom: 0.6537 }, lens: 1.133, focus: [0.5, 0.5] },
  },
};

export const shotIds: ShotId[] = ["fasad-pagi", "taman-siang", "cendana", "taman-senja", "jati", "taman-malam", "meranti", "fasad-malam"];

export const placeOf: Record<ShotId, Place> = {
  "fasad-pagi": "fasad",
  "fasad-malam": "fasad",
  "taman-siang": "taman",
  "taman-senja": "taman",
  "taman-malam": "taman",
  cendana: "cendana",
  jati: "jati",
  meranti: "meranti",
};

export function viewOf(shot: ShotId, format: Format): View {
  return { ...geometry[placeOf[shot]][format], src: `/media/${shot}-${format}.webp`, small: `/media/${shot}-${format}-kecil.webp` };
}

/** Pintu yang dilewati kamera, pada dinding belakang tempatnya. Ukurannya mengikuti daun pintu, kusennya tetap di dinding. */
export const doors: Record<DoorId, { on: Place; views: Record<Format, Door> }> = {
  utama: {
    on: "fasad",
    views: {
      wide: { rect: [0.4525, 0.6302, 0.545, 0.8307], leaves: 2 },
      tall: { rect: [0.4036, 0.5707, 0.5924, 0.7275], leaves: 2 },
    },
  },
  tengah: {
    on: "taman",
    views: {
      wide: { rect: [0.4675, 0.5358, 0.5317, 0.6855], leaves: 2 },
      tall: { rect: [0.4505, 0.566, 0.5488, 0.7057], leaves: 2 },
    },
  },
  kiri: {
    on: "taman",
    views: {
      wide: { rect: [0.3175, 0.5345, 0.3563, 0.6855], leaves: 1, hinge: "left" },
      tall: { rect: [0.2585, 0.5656, 0.321, 0.7057], leaves: 1, hinge: "left" },
    },
  },
  kanan: {
    on: "taman",
    views: {
      wide: { rect: [0.6425, 0.5345, 0.6813, 0.6855], leaves: 1, hinge: "right" },
      tall: { rect: [0.6816, 0.5656, 0.7441, 0.7057], leaves: 1, hinge: "right" },
    },
  },
};
