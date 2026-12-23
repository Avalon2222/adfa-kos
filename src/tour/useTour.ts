"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { Painter } from "./gl";
import { boxOf, clamp, project, smooth, span, unproject } from "./math";
import { shotIds, viewOf } from "./shots";
import type { ShotId } from "./shots";
import { frameAt, segments } from "./timeline";
import type { Frame } from "./timeline";
import type { Box, Format } from "./types";

/** Muncul di a sampai b, bertahan, lalu hilang di c sampai d. */
export const band = (p: number, a: number, b: number, c: number, d: number) => Math.min(smooth(span(p, a, b)), 1 - smooth(span(p, c, d)));

export type Tick = {
  /** Posisi scroll di dalam tur, 0 sampai 1, sudah dilunakkan. */
  p: number;
  frame: Frame;
  /** Letak sebuah titik foto di layar, dalam pecahan lebar dan tinggi panggung. null kalau di luar layar. */
  place: (shot: ShotId, u: number, v: number) => readonly [number, number] | null;
};

type Options = {
  root: RefObject<HTMLElement | null>;
  canvas: RefObject<HTMLCanvasElement | null>;
  /** Dipanggil tiap frame setelah adegan digambar, misalnya untuk menggeser label dan jam. */
  after?: (tick: Tick) => void;
};

type Slot = { small: WebGLTexture | null; full: WebGLTexture | null; busy: { small: boolean; full: boolean }; used: number };

async function picture(url: string): Promise<TexImageSource> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(url);
  const blob = await response.blob();
  if ("createImageBitmap" in window) return createImageBitmap(blob);
  return new Promise((resolve, reject) => {
    const image = new Image();
    const link = URL.createObjectURL(blob);
    image.onload = () => {
      URL.revokeObjectURL(link);
      resolve(image);
    };
    image.onerror = reject;
    image.src = link;
  });
}

/**
 * Menghubungkan posisi scroll dengan adegan tur. Elemen dengan atribut data-band="a,b,c,d"
 * otomatis muncul dan hilang pada rentang scroll tersebut. Tanpa WebGL, atau saat pengunjung
 * meminta gerak dikurangi, tur ditampilkan sebagai deretan foto diam.
 */
export function useTour({ root, canvas, after }: Options) {
  const [mode, setMode] = useState<"wait" | "film" | "flat">("wait");
  const afterRef = useRef(after);
  afterRef.current = after;
  const jumpRef = useRef<(p: number) => void>(() => {});

  // Tata letak tur bergantung pada kelas "js" di <html>. Kalau isi halaman sempat diubah peramban sebelum
  // React siap (misalnya Safari di iPhone yang mengubah nomor dan tanggal jadi tautan), React merender
  // ulang halaman dan kelas itu ikut terhapus. Karena itu kelasnya dipasang lagi di sini.
  useLayoutEffect(() => {
    document.documentElement.classList.add("js");
  }, []);

  useEffect(() => {
    const host = root.current;
    const surface = canvas.current;
    if (!host || !surface) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMode("flat");
      return;
    }
    let painter: Painter;
    try {
      painter = new Painter(surface);
    } catch {
      setMode("flat");
      return;
    }

    let alive = true;
    let raf = 0;
    let onScreen = false;
    let started = false;
    let drawn = false;
    let current = -1;
    let lastTime = 0;
    let quality = 1;
    let slow = 0;
    let format: Format | "" = "";
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, live: false };
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
    const allowFull = memory > 2 && painter.maxSize >= 2600;
    const store = new Map<string, Slot>();
    const boxes = new Map<string, Box>();

    const slotOf = (key: string): Slot => {
      let slot = store.get(key);
      if (!slot) {
        slot = { small: null, full: null, busy: { small: false, full: false }, used: 0 };
        store.set(key, slot);
      }
      return slot;
    };
    const boxFor = (shot: ShotId, which: Format): Box => {
      const key = `${shot}-${which}`;
      let box = boxes.get(key);
      if (!box) {
        box = boxOf(viewOf(shot, which));
        boxes.set(key, box);
      }
      return box;
    };
    const load = (shot: ShotId, which: Format, size: "small" | "full") => {
      const slot = slotOf(`${shot}-${which}`);
      if (slot[size] || slot.busy[size]) return;
      slot.busy[size] = true;
      const view = viewOf(shot, which);
      picture(size === "small" ? view.small : view.src)
        .then((image) => {
          if (!alive) return;
          slot[size] = painter.texture(image);
          if ("close" in image) image.close();
        })
        .catch(() => {})
        .finally(() => {
          slot.busy[size] = false;
        });
    };
    const textureOf = (shot: ShotId, which: Format, now: number): WebGLTexture | null => {
      const slot = slotOf(`${shot}-${which}`);
      slot.used = now;
      return slot.full ?? slot.small;
    };
    /** Foto ukuran penuh hanya disimpan untuk ruang yang sedang dan akan segera terlihat. */
    const keep = (which: Format, index: number, now: number) => {
      const near = new Set<ShotId>();
      for (let i = index - 1; i <= index + 1; i++) {
        const segment = segments[i];
        if (!segment) continue;
        if (segment.kind === "stop") near.add(segment.shot);
        else near.add(segment.outer).add(segment.inner);
      }
      for (const shot of near) {
        load(shot, which, "small");
        if (allowFull) load(shot, which, "full");
      }
      for (const [key, slot] of store) {
        const [shot, kind] = [key.slice(0, key.lastIndexOf("-")) as ShotId, key.slice(key.lastIndexOf("-") + 1)];
        const stale = kind !== which || (!near.has(shot) && now - slot.used > 4000);
        if (stale && slot.full) {
          painter.release(slot.full);
          slot.full = null;
        }
        if (kind !== which && slot.small) {
          painter.release(slot.small);
          slot.small = null;
        }
      }
    };

    const layers = Array.from(host.querySelectorAll<HTMLElement>("[data-band]")).map((node) => ({
      node,
      range: node.dataset.band!.split(",").map(Number) as [number, number, number, number],
      shown: -1,
    }));

    const measure = () => {
      const box = host.getBoundingClientRect();
      return { top: box.top + window.scrollY, range: Math.max(1, box.height - window.innerHeight) };
    };
    jumpRef.current = (p: number) => {
      const { top, range } = measure();
      window.scrollTo({ top: top + clamp(p) * range, behavior: "smooth" });
    };

    const pin = Number(new URLSearchParams(window.location.search).get("tur"));
    if (pin > 0 && pin <= 1) {
      const { top, range } = measure();
      window.scrollTo(0, top + pin * range);
    }

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!onScreen) return;
      const began = performance.now();
      const box = host.getBoundingClientRect();
      const range = Math.max(1, box.height - window.innerHeight);
      const target = clamp(-box.top / range);
      // Pelunakan berbasis waktu, jadi rasanya sama di layar 60 Hz maupun 120 Hz.
      const dt = Math.min(120, now - (lastTime || now));
      lastTime = now;
      if (current < 0) current = target;
      current += (target - current) * (1 - Math.exp(-dt / 130));
      if (Math.abs(target - current) < 0.00004) current = target;
      const p = current;
      const follow = 1 - Math.exp(-dt / 280);
      pointer.x += (pointer.tx - pointer.x) * follow;
      pointer.y += (pointer.ty - pointer.y) * follow;

      for (const layer of layers) {
        const [a, b, c, d] = layer.range;
        const value = Math.round(band(p, a, b, c, d) * 1000) / 1000;
        if (value !== layer.shown) {
          layer.shown = value;
          layer.node.style.opacity = String(value);
          layer.node.style.transform = `translate3d(0, ${((1 - value) * 16).toFixed(2)}px, 0)`;
          layer.node.style.visibility = value < 0.004 ? "hidden" : "visible";
        }
      }

      const width = surface.clientWidth;
      const height = surface.clientHeight;
      if (width < 2 || height < 2) return;
      const aspect = width / height;
      // Kamera selalu sedikit bergerak, mengikuti kursor di desktop dan mengayun pelan di layar sentuh.
      const drift = pointer.live ? 0.35 : 1;
      const sway = [pointer.x + drift * 0.42 * Math.sin(now / 4300), pointer.y + drift * 0.3 * Math.sin(now / 5700 + 1.3)] as const;
      const frame = frameAt(p, aspect, sway);
      if (frame.format !== format) {
        format = frame.format;
        if (started) for (const shot of shotIds) load(shot, format, "small");
      }
      keep(frame.format, frame.index, now);

      const scale = Math.min(window.devicePixelRatio || 1, 2) * quality;
      painter.resize(Math.max(2, Math.round(width * scale)), Math.max(2, Math.round(height * scale)));
      const a = textureOf(frame.a.shot, frame.format, now);
      const b = frame.b ? textureOf(frame.b.shot, frame.format, now) : null;
      if (a) {
        painter.draw({
          a: { texture: a, box: boxFor(frame.a.shot, frame.format), cam: frame.a.cam },
          b: frame.b && b ? { texture: b, box: boxFor(frame.b.shot, frame.format), cam: frame.b.cam } : null,
          opening: frame.opening,
          scale: frame.scale,
          swing: frame.swing,
          lens: frame.lens,
          light: frame.light,
          inside: frame.inside,
          outside: frame.outside,
          fade: 1,
          tall: frame.format === "tall",
        });
        if (!drawn) {
          drawn = true;
          setMode("film");
        }
      }

      const place = (shot: ShotId, u: number, v: number) => {
        const layer = frame.a.shot === shot ? frame.a : frame.b && frame.b.shot === shot ? frame.b : null;
        if (!layer) return null;
        const spot = project(unproject(boxFor(shot, frame.format), u, v), layer.cam, frame.lens);
        if (!spot || Math.abs(spot[0]) > 1 || Math.abs(spot[1]) > 1) return null;
        return [(spot[0] + 1) / 2, (1 - spot[1]) / 2] as const;
      };
      afterRef.current?.({ p, frame, place });

      // Kalau perangkat kewalahan, resolusi adegan diturunkan sedikit demi sedikit.
      const cost = performance.now() - began;
      slow = cost > 24 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 24 && quality > 0.56) {
        quality = Math.max(0.55, quality - 0.15);
        slow = 0;
      }
    };

    const watcher = new IntersectionObserver(
      ([entry]) => {
        onScreen = Boolean(entry?.isIntersecting);
        if (onScreen && !started) {
          started = true;
          const which: Format = surface.clientWidth / Math.max(1, surface.clientHeight) <= 0.8 ? "tall" : "wide";
          for (const shot of shotIds) load(shot, which, "small");
        }
        if (onScreen) lastTime = 0;
      },
      { rootMargin: "40% 0px" },
    );
    watcher.observe(host);

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointer.live = true;
      pointer.tx = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (event.clientY / window.innerHeight) * 2 - 1;
    };
    const onLost = (event: Event) => {
      event.preventDefault();
      // Kembali ke deretan foto diam: gaya yang dipasang tiap frame dilepas dulu.
      for (const layer of layers) layer.node.removeAttribute("style");
      onScreen = false;
      watcher.disconnect();
      setMode("flat");
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    surface.addEventListener("webglcontextlost", onLost);
    raf = requestAnimationFrame(tick);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      watcher.disconnect();
      window.removeEventListener("pointermove", onMove);
      surface.removeEventListener("webglcontextlost", onLost);
      for (const slot of store.values()) {
        if (slot.small) painter.release(slot.small);
        if (slot.full) painter.release(slot.full);
      }
      painter.dispose();
    };
  }, [root, canvas]);

  const jump = useCallback((p: number) => jumpRef.current(p), []);
  return { mode, jump };
}
