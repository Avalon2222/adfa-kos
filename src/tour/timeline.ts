import { boxOf, clamp, doorOnScreen, lensOf, linkOf, mix, mixLens, openingOf, smooth, span, throughDoor } from "./math.ts";
import { doors, viewOf } from "./shots.ts";
import type { DoorId, ShotId } from "./shots.ts";
import type { Format, Lens, Opening, Vec3 } from "./types.ts";

/**
 * Alur tur: satu hari di ADFA Kos, dari pagi di depan bangunan sampai malam saat lampu menyala.
 * Tur tersusun dari perhentian (kamera berdiam di satu ruang) dan lintasan (kamera melewati pintu
 * ke ruang berikutnya). Lintasan mundur memutar lintasan yang sama dari dalam ke luar, dengan
 * foto ruang luar yang cahayanya sudah berganti.
 */

export type StopId = "bangunan" | "taman" | "cendana" | "senja" | "jati" | "malam" | "meranti" | "pamit" | "penutup";

type Rgba = readonly [number, number, number, number];
type Move =
  /** Maju pelan ke arah dinding belakang, boleh sambil bergeser ke pintu berikutnya. */
  | { type: "push"; depth: number; toward?: DoorId; lean?: number }
  /** Maju lalu kembali ke ambang pintu, untuk kamar. */
  | { type: "breathe"; depth: number }
  /** Mundur pelan, untuk penutup. */
  | { type: "retreat"; depth: number }
  | { type: "still" };

export type Stop = { kind: "stop"; id: StopId; shot: ShotId; weight: number; clock: readonly [number, number]; move: Move };
export type Pass = { kind: "pass"; outer: ShotId; door: DoorId; inner: ShotId; back: boolean; weight: number; clock: readonly [number, number]; light: Rgba };
export type Segment = Stop | Pass;

const at = (hour: number, minute: number) => hour * 60 + minute;

export const segments: Segment[] = [
  { kind: "stop", id: "bangunan", shot: "fasad-pagi", weight: 0.9, clock: [at(6, 30), at(6, 50)], move: { type: "push", depth: 0.05 } },
  { kind: "pass", outer: "fasad-pagi", door: "utama", inner: "taman-siang", back: false, weight: 1.7, clock: [at(6, 50), at(11, 0)], light: [1, 0.96, 0.86, 0.45] },
  { kind: "stop", id: "taman", shot: "taman-siang", weight: 1.2, clock: [at(11, 0), at(11, 30)], move: { type: "push", depth: 0.06 } },
  { kind: "pass", outer: "taman-siang", door: "tengah", inner: "cendana", back: false, weight: 1.4, clock: [at(11, 30), at(16, 30)], light: [1, 0.76, 0.46, 0.85] },
  { kind: "stop", id: "cendana", shot: "cendana", weight: 1.4, clock: [at(16, 30), at(17, 10)], move: { type: "breathe", depth: 0.13 } },
  { kind: "pass", outer: "taman-senja", door: "tengah", inner: "cendana", back: true, weight: 1.2, clock: [at(17, 10), at(17, 45)], light: [1, 0.76, 0.46, 0.7] },
  { kind: "stop", id: "senja", shot: "taman-senja", weight: 0.8, clock: [at(17, 45), at(18, 5)], move: { type: "push", depth: 0.04, toward: "kiri", lean: 0.16 } },
  { kind: "pass", outer: "taman-senja", door: "kiri", inner: "jati", back: false, weight: 1.3, clock: [at(18, 5), at(18, 40)], light: [1, 0.8, 0.55, 0.8] },
  { kind: "stop", id: "jati", shot: "jati", weight: 1.4, clock: [at(18, 40), at(19, 20)], move: { type: "breathe", depth: 0.12 } },
  { kind: "pass", outer: "taman-malam", door: "kiri", inner: "jati", back: true, weight: 1.2, clock: [at(19, 20), at(20, 0)], light: [1, 0.8, 0.55, 0.9] },
  { kind: "stop", id: "malam", shot: "taman-malam", weight: 0.8, clock: [at(20, 0), at(20, 20)], move: { type: "push", depth: 0.04, toward: "kanan", lean: 0.16 } },
  { kind: "pass", outer: "taman-malam", door: "kanan", inner: "meranti", back: false, weight: 1.3, clock: [at(20, 20), at(21, 0)], light: [1, 0.84, 0.62, 0.9] },
  { kind: "stop", id: "meranti", shot: "meranti", weight: 1.4, clock: [at(21, 0), at(21, 40)], move: { type: "breathe", depth: 0.12 } },
  { kind: "pass", outer: "taman-malam", door: "kanan", inner: "meranti", back: true, weight: 1.2, clock: [at(21, 40), at(21, 50)], light: [1, 0.84, 0.62, 0.9] },
  { kind: "stop", id: "pamit", shot: "taman-malam", weight: 0.5, clock: [at(21, 50), at(22, 0)], move: { type: "still" } },
  { kind: "pass", outer: "fasad-malam", door: "utama", inner: "taman-malam", back: true, weight: 1.5, clock: [at(22, 0), at(22, 10)], light: [1, 0.8, 0.54, 0.75] },
  { kind: "stop", id: "penutup", shot: "fasad-malam", weight: 1, clock: [at(22, 10), at(22, 30)], move: { type: "retreat", depth: 0.05 } },
];

const total = segments.reduce((sum, segment) => sum + segment.weight, 0);

/** Panjang tur dalam satuan tinggi layar. */
export const screens = total * 0.7;

/** Rentang scroll tiap segmen, 0 sampai 1. */
export const ranges: { from: number; to: number }[] = (() => {
  let run = 0;
  return segments.map((segment) => {
    const from = run / total;
    run += segment.weight;
    return { from, to: run / total };
  });
})();

export function rangeOf(id: StopId): { from: number; to: number } {
  const index = segments.findIndex((segment) => segment.kind === "stop" && segment.id === id);
  return ranges[index] ?? { from: 0, to: 0 };
}

export function indexAt(p: number): number {
  const value = clamp(p);
  for (let i = 0; i < ranges.length; i++) if (value < ranges[i]!.to) return i;
  return ranges.length - 1;
}

export const formatFor = (aspect: number): Format => (aspect <= 0.8 ? "tall" : "wide");

/** Letak kamera pada sebuah perhentian, t dari 0 sampai 1. */
export function poseOf(stop: Stop, t: number, format: Format): Vec3 {
  const move = stop.move;
  if (move.type === "push") {
    const e = smooth(t);
    let x = 0;
    if (move.toward && move.lean) {
      const opening = openingOf(viewOf(stop.shot, format), doors[move.toward].views[format]);
      x = ((opening.x0 + opening.x1) / 2) * move.lean * e;
    }
    return [x, 0, -move.depth * e];
  }
  if (move.type === "breathe") {
    const s = Math.sin(Math.PI * clamp(t));
    return [0, 0, -move.depth * s * s];
  }
  if (move.type === "retreat") return [0, 0, -move.depth * (1 - smooth(t))];
  return [0, 0, 0];
}

export type Layer = { shot: ShotId; cam: Vec3 };

export type Frame = {
  index: number;
  /** Posisi di dalam segmen, 0 sampai 1. */
  t: number;
  stop: StopId | null;
  format: Format;
  a: Layer;
  b: Layer | null;
  opening: Opening | null;
  scale: number;
  swing: number;
  lens: Lens;
  light: Rgba;
  inside: number;
  outside: number;
  /** Jam dalam menit sejak tengah malam. */
  clock: number;
};

/** Ayunan kamera mengikuti kursor: x ke kanan, y ke bawah, masing-masing -1 sampai 1. */
export type Sway = readonly [number, number];

const swayOf = (lens: Lens, sway: Sway, dist: number): readonly [number, number] => [sway[0] * 0.034 * lens.tx * dist, -sway[1] * 0.024 * lens.ty * dist];

/** Sudut buka penuh daun pintu, sedikit kurang dari siku-siku supaya daunnya masih terlihat. */
const OPEN = 1.47;
/** Tepat sebelum kamera lewat, daun pintu melipat ke dinding dalam supaya keluar dari pandangan. */
const FOLDED = 2.55;

export function frameAt(p: number, aspect: number, sway: Sway = [0, 0]): Frame {
  const format = formatFor(aspect);
  const index = indexAt(p);
  const range = ranges[index]!;
  const segment = segments[index]!;
  const t = clamp((clamp(p) - range.from) / (range.to - range.from));
  const clock = mix(segment.clock[0], segment.clock[1], t);

  if (segment.kind === "stop") {
    const view = viewOf(segment.shot, format);
    const lens = lensOf(view, aspect);
    const pose = poseOf(segment, t, format);
    const [sx, sy] = swayOf(lens, sway, 1 + pose[2]);
    return {
      index,
      t,
      stop: segment.id,
      format,
      a: { shot: segment.shot, cam: [pose[0] + sx, pose[1] + sy, pose[2]] },
      b: null,
      opening: null,
      scale: 1,
      swing: 0,
      lens,
      light: [1, 1, 1, 0],
      inside: 1,
      outside: 1,
      clock,
    };
  }

  const before = segments[index - 1] as Stop;
  const after = segments[index + 1] as Stop;
  const outerStop = segment.back ? after : before;
  const innerStop = segment.back ? before : after;
  const q = segment.back ? 1 - t : t;

  const outerView = viewOf(segment.outer, format);
  const innerView = viewOf(segment.inner, format);
  const opening = openingOf(outerView, doors[segment.door].views[format]);
  const link = linkOf(opening, boxOf(innerView));
  const outerLens = lensOf(outerView, aspect);
  const innerLens = lensOf(innerView, aspect);
  const start = poseOf(outerStop, segment.back ? 0 : 1, format);
  const rest = poseOf(innerStop, segment.back ? 1 : 0, format);

  const e = smooth(q);
  const lens = mixLens(outerLens, innerLens, smooth(span(q, 0.5, 1)));
  const outerSway = swayOf(outerLens, sway, 1 + start[2]);
  const innerSway = swayOf(innerLens, sway, 1 + rest[2]);
  const cam: Vec3 = [
    mix(start[0], link.at[0], smooth(span(q, 0, 0.72))) + outerSway[0] * (1 - e) + innerSway[0] * link.scale * e,
    mix(start[1], link.at[1], smooth(span(q, 0.06, 0.92))) + outerSway[1] * (1 - e) + innerSway[1] * link.scale * e,
    mix(start[2], -1, e),
  ];
  const dist = Math.max(cam[2] + 1, 1e-5);

  // Pintu mulai membuka saat sudah cukup besar di layar, dihitung pada skala logaritma supaya
  // rasanya sama untuk pintu utama yang lebar maupun pintu kamar yang kecil di kejauhan.
  const first = Math.min(doorOnScreen(opening, outerLens, 1 + start[2]), 0.9);
  const now = doorOnScreen(opening, lens, dist);
  const m = Math.log(now / first) / Math.log(1 / first);
  const swing = OPEN * smooth(span(m, 0.2, 0.64)) + (FOLDED - OPEN) * smooth(span(q, 0.84, 1));
  const lit = smooth(span(swing, 0, 1.2));

  return {
    index,
    t,
    stop: null,
    format,
    a: { shot: segment.outer, cam },
    b: { shot: segment.inner, cam: throughDoor(cam, link, rest) },
    opening,
    scale: link.scale,
    swing,
    lens,
    light: [segment.light[0], segment.light[1], segment.light[2], segment.light[3] * lit],
    inside: 1,
    outside: mix(1, 0.62, smooth(span(m, 0.5, 1.05))),
    clock,
  };
}
