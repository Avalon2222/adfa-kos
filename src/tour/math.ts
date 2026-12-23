import type { Box, Door, Lens, Opening, Vec3, View } from "./types.ts";

const OPEN = 1e4;

export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};
/** Seberapa jauh nilai berjalan dari a ke b, dijepit 0 sampai 1. */
export const span = (value: number, a: number, b: number) => clamp((value - a) / (b - a));

export function boxOf(view: View): Box {
  const aspect = view.size[0] / view.size[1];
  const sx = 2 * aspect * view.lens;
  const sy = 2 * view.lens;
  const [u0, v0] = view.vp;
  const { left, right, top, bottom } = view.wall;
  return {
    xl: left === null ? -OPEN : (left - u0) * sx,
    xr: right === null ? OPEN : (right - u0) * sx,
    yt: top === null ? OPEN : (v0 - top) * sy,
    yb: (v0 - bottom) * sy,
    u0,
    v0,
    kx: 1 / sx,
    ky: 1 / sy,
  };
}

/**
 * Lensa layar untuk satu foto: sudut pandang dipilih supaya foto menutup seluruh layar,
 * lalu digeser supaya titik fokus tetap di tengah selama masih di dalam foto.
 */
export function lensOf(view: View, screenAspect: number, margin = 1.04): Lens {
  const aspect = view.size[0] / view.size[1];
  const box = boxOf(view);
  const ty = Math.min(view.lens, (aspect * view.lens) / screenAspect) / margin;
  const tx = ty * screenAspect;
  const [fu, fv] = view.focus ?? [0.5, 0.5];
  const left = -box.u0 / box.kx;
  const right = (1 - box.u0) / box.kx;
  const bottom = (box.v0 - 1) / box.ky;
  const top = box.v0 / box.ky;
  return {
    tx,
    ty,
    ox: clamp((fu - box.u0) / box.kx, left + tx, right - tx),
    oy: clamp((box.v0 - fv) / box.ky, bottom + ty, top - ty),
  };
}

export function mixLens(a: Lens, b: Lens, t: number): Lens {
  return { tx: mix(a.tx, b.tx, t), ty: mix(a.ty, b.ty, t), ox: mix(a.ox, b.ox, t), oy: mix(a.oy, b.oy, t) };
}

export function openingOf(view: View, door: Door): Opening {
  const box = boxOf(view);
  const [u0, v0, u1, v1] = door.rect;
  return {
    x0: (u0 - box.u0) / box.kx,
    x1: (u1 - box.u0) / box.kx,
    y1: (box.v0 - v0) / box.ky,
    y0: (box.v0 - v1) / box.ky,
    leaves: door.leaves,
    hinge: door.hinge === "right" ? 1 : -1,
  };
}

/** Kamera melewati pintu pada 60% tinggi daun pintu, kira-kira setinggi mata orang berdiri. */
const EYE = 0.6;

/**
 * Sambungan ruang luar ke ruang dalam: titik di ambang pintu yang dilewati kamera dan skalanya.
 * Tinggi mata di ambang pintu disamakan dengan tinggi mata foto ruang dalam, supaya lantai kedua
 * ruang bertemu rata saat kamera melangkah masuk.
 */
export function linkOf(opening: Opening, inner: Box): { at: Vec3; scale: number } {
  const height = opening.y0 + EYE * (opening.y1 - opening.y0);
  return { at: [(opening.x0 + opening.x1) / 2, height, -1], scale: (height - opening.y0) / -inner.yb };
}

/** Letak kamera di ruang dalam untuk kamera yang masih berada di ruang luar. `rest` adalah letak kamera ruang dalam saat tiba di ambang. */
export function throughDoor(cam: Vec3, link: { at: Vec3; scale: number }, rest: Vec3 = [0, 0, 0]): Vec3 {
  return [rest[0] + (cam[0] - link.at[0]) / link.scale, rest[1] + (cam[1] - link.at[1]) / link.scale, rest[2] + (cam[2] - link.at[2]) / link.scale];
}

/** Titik dunia yang terlihat di pecahan gambar (u, v) dari kamera foto. Sama dengan hitungan di shader. */
export function unproject(box: Box, u: number, v: number): Vec3 {
  const dx = (u - box.u0) / box.kx;
  const dy = (box.v0 - v) / box.ky;
  let s = 1;
  if (dx < 0) s = Math.min(s, box.xl / dx);
  if (dx > 0) s = Math.min(s, box.xr / dx);
  if (dy < 0) s = Math.min(s, box.yb / dy);
  if (dy > 0) s = Math.min(s, box.yt / dy);
  return [dx * s, dy * s, -s];
}

/** Letak titik dunia di layar, -1 sampai 1 pada kedua sumbu (y ke atas). null kalau di belakang kamera. */
export function project(point: Vec3, cam: Vec3, lens: Lens): readonly [number, number] | null {
  const depth = cam[2] - point[2];
  if (depth <= 1e-4) return null;
  const dx = (point[0] - cam[0]) / depth;
  const dy = (point[1] - cam[1]) / depth;
  return [(dx - lens.ox) / lens.tx, (dy - lens.oy) / lens.ty];
}

/** Lebar pintu dibanding lebar layar untuk kamera yang berjarak `dist` dari dinding. */
export function doorOnScreen(opening: Opening, lens: Lens, dist: number): number {
  return (opening.x1 - opening.x0) / (2 * lens.tx * Math.max(dist, 1e-4));
}
