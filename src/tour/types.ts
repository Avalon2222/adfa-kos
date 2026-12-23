/** Kiri, atas, kanan, bawah. Semuanya pecahan ukuran gambar: u dari kiri, v dari atas. */
export type Rect = readonly [number, number, number, number];
export type Vec3 = readonly [number, number, number];

/**
 * Satu foto beserta ruang kotak di baliknya. Foto diambil lurus menghadap dinding belakang,
 * sehingga lantai, plafon, dan dinding samping bisa dihitung dari letak dinding belakang
 * dan titik hilangnya. Nilai null berarti sisi itu terbuka (fasad tidak punya plafon).
 */
export type View = {
  src: string;
  /** Versi setengah ukuran, dimuat lebih dulu. */
  small: string;
  size: readonly [number, number];
  /** Titik hilang: tempat garis lantai dan plafon bertemu. */
  vp: readonly [number, number];
  wall: { left: number | null; top: number | null; right: number | null; bottom: number };
  /** tan setengah sudut pandang tegak lensa. */
  lens: number;
  /** Titik gambar yang dijaga tetap terlihat saat layar memotong foto. */
  focus?: readonly [number, number];
};

export type Door = {
  rect: Rect;
  leaves: 1 | 2;
  /** Sisi engsel untuk pintu berdaun satu. */
  hinge?: "left" | "right";
};

export type Format = "wide" | "tall";

/** Ruang kotak dalam satuan dunia: kamera foto di titik nol, dinding belakang di z = -1. */
export type Box = {
  xl: number;
  xr: number;
  yb: number;
  yt: number;
  u0: number;
  v0: number;
  /** Pengali dari koordinat bidang gambar ke pecahan gambar. */
  kx: number;
  ky: number;
};

export type Lens = { tx: number; ty: number; ox: number; oy: number };

/** Lubang pintu di dinding belakang, dalam satuan dunia. */
export type Opening = { x0: number; x1: number; y0: number; y1: number; leaves: 1 | 2; hinge: -1 | 1 };
