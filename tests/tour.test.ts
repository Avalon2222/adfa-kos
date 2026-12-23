import assert from "node:assert/strict";
import { test } from "node:test";
import { chapters, scenes, spots } from "../src/data/tur.ts";
import { boxOf, linkOf, openingOf, throughDoor } from "../src/tour/math.ts";
import { doors, placeOf, shotIds, viewOf } from "../src/tour/shots.ts";
import { frameAt, rangeOf, ranges, screens, segments } from "../src/tour/timeline.ts";
import type { Frame, Pass, Stop } from "../src/tour/timeline.ts";
import type { Format, Vec3 } from "../src/tour/types.ts";

const aspects = [2.2, 16 / 9, 4 / 3, 1, 0.8, 0.62, 9 / 19.5];
const close = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) <= eps;
const sameVec = (a: Vec3, b: Vec3, eps = 1e-6) => a.every((value, index) => close(value, b[index]!, eps));
const numbers = (frame: Frame): number[] => [...frame.a.cam, ...(frame.b ? frame.b.cam : []), frame.scale, frame.swing, frame.lens.tx, frame.lens.ty, frame.lens.ox, frame.lens.oy, ...frame.light, frame.inside, frame.outside, frame.clock];

test("rentang segmen menutup seluruh scroll tanpa celah", () => {
  assert.equal(ranges.length, segments.length);
  assert.equal(ranges[0]!.from, 0);
  assert.ok(close(ranges.at(-1)!.to, 1, 1e-9));
  for (let i = 1; i < ranges.length; i++) assert.ok(close(ranges[i]!.from, ranges[i - 1]!.to, 1e-12));
  assert.ok(screens > 10 && screens < 20);
});

test("tur diawali dan diakhiri dengan bangunan, dan tiap perjalanan diapit dua perhentian", () => {
  assert.equal(segments[0]!.kind, "stop");
  assert.equal(segments.at(-1)!.kind, "stop");
  assert.equal((segments[0] as Stop).shot, "fasad-pagi");
  assert.equal((segments.at(-1) as Stop).shot, "fasad-malam");
  segments.forEach((segment, index) => {
    if (segment.kind !== "pass") return;
    const before = segments[index - 1] as Stop;
    const after = segments[index + 1] as Stop;
    assert.equal(before.kind, "stop");
    assert.equal(after.kind, "stop");
    // Perjalanan maju: dari ruang luar ke ruang dalam. Perjalanan mundur sebaliknya.
    assert.equal(placeOf[before.shot], placeOf[segment.back ? segment.inner : segment.outer]);
    assert.equal(placeOf[after.shot], placeOf[segment.back ? segment.outer : segment.inner]);
    assert.equal(doors[segment.door].on, placeOf[segment.outer]);
  });
});

test("tiga tipe kamar dikunjungi berurutan, selalu lewat Taman Dalam", () => {
  const order = segments.filter((segment): segment is Stop => segment.kind === "stop").map((segment) => placeOf[segment.shot]);
  assert.deepEqual(order, ["fasad", "taman", "cendana", "taman", "jati", "taman", "meranti", "taman", "fasad"]);
});

test("gambar tidak melompat di sambungan antara perhentian dan perjalanan", () => {
  const eps = 1e-9;
  for (const aspect of aspects) {
    segments.forEach((segment, index) => {
      if (segment.kind !== "pass") return;
      const range = ranges[index]!;
      const enter = frameAt(range.from + eps, aspect);
      const leave = frameAt(range.to - eps, aspect);
      const before = frameAt(range.from - eps, aspect);
      const after = frameAt(range.to + eps, aspect);
      const pass = segment as Pass;
      // Sisi ruang luar: kamera dan lensa sama dengan perhentiannya, pintu masih tertutup.
      const outerFrame = pass.back ? leave : enter;
      const outerStop = pass.back ? after : before;
      assert.equal(outerFrame.a.shot, outerStop.a.shot);
      assert.ok(sameVec(outerFrame.a.cam, outerStop.a.cam, 1e-5), `kamera luar segmen ${index} aspek ${aspect}`);
      assert.ok(close(outerFrame.lens.tx, outerStop.lens.tx, 1e-5) && close(outerFrame.lens.ty, outerStop.lens.ty, 1e-5));
      assert.ok(outerFrame.swing < 1e-3);
      assert.ok(close(outerFrame.outside, 1, 1e-3));
      // Sisi ruang dalam: kamera di balik pintu sama dengan perhentian di dalam.
      const innerFrame = pass.back ? enter : leave;
      const innerStop = pass.back ? before : after;
      assert.equal(innerFrame.b!.shot, innerStop.a.shot);
      assert.ok(sameVec(innerFrame.b!.cam, innerStop.a.cam, 1e-4), `kamera dalam segmen ${index} aspek ${aspect}`);
      assert.ok(close(innerFrame.lens.tx, innerStop.lens.tx, 1e-5) && close(innerFrame.lens.ty, innerStop.lens.ty, 1e-5));
    });
  }
});

test("seluruh tur menghasilkan angka yang sah dan gerak yang halus", () => {
  for (const aspect of aspects) {
    let last: Frame | null = null;
    for (let step = 0; step <= 4000; step++) {
      const frame = frameAt(step / 4000, aspect, [0.6, -0.4]);
      for (const value of numbers(frame)) assert.ok(Number.isFinite(value), `aspek ${aspect} p ${step / 4000}`);
      assert.ok(frame.swing >= 0 && frame.swing <= 2.56);
      assert.ok(frame.outside > 0.5 && frame.outside <= 1);
      if (last && last.index === frame.index) {
        // Dalam satu segmen, kamera tidak boleh berpindah jauh antara dua langkah kecil.
        assert.ok(Math.abs(frame.a.cam[2] - last.a.cam[2]) < 0.02, `lompatan z di p ${step / 4000}`);
        assert.ok(Math.abs(frame.a.cam[0] - last.a.cam[0]) < 0.02);
        assert.ok(Math.abs(frame.swing - last.swing) < 0.2);
      }
      last = frame;
    }
  }
});

test("kamera berhenti tepat di ambang pintu, lalu muncul di tempat berdiri ruang dalam", () => {
  for (const format of ["wide", "tall"] as Format[]) {
    for (const segment of segments) {
      if (segment.kind !== "pass") continue;
      const opening = openingOf(viewOf(segment.outer, format), doors[segment.door].views[format]);
      const link = linkOf(opening, boxOf(viewOf(segment.inner, format)));
      assert.ok(link.scale > 0);
      assert.ok(link.at[0] > opening.x0 && link.at[0] < opening.x1);
      assert.ok(sameVec(throughDoor(link.at, link, [0.1, -0.05, 0.2]), [0.1, -0.05, 0.2]));
    }
  }
});

test("jam berjalan maju dari pagi sampai malam", () => {
  let last = -1;
  for (let step = 0; step <= 2000; step++) {
    const clock = frameAt(step / 2000, 16 / 9).clock;
    assert.ok(clock >= last - 1e-6);
    last = clock;
  }
  assert.equal(frameAt(0, 16 / 9).clock, 6 * 60 + 30);
  assert.equal(frameAt(1, 16 / 9).clock, 22 * 60 + 30);
});

test("layar tegak memakai foto tegak", () => {
  assert.equal(frameAt(0.1, 9 / 19.5).format, "tall");
  assert.equal(frameAt(0.1, 0.8).format, "tall");
  assert.equal(frameAt(0.1, 0.81).format, "wide");
  assert.equal(frameAt(0.1, 16 / 9).format, "wide");
});

test("pintu berada di dinding belakang fotonya", () => {
  for (const format of ["wide", "tall"] as Format[]) {
    for (const segment of segments) {
      if (segment.kind !== "pass") continue;
      const view = viewOf(segment.outer, format);
      const [x0, y0, x1, y1] = doors[segment.door].views[format].rect;
      assert.ok(x0 < x1 && y0 < y1);
      // Fasad bangunan tidak punya dinding samping atau langit-langit, jadi batasnya tepi foto.
      assert.ok(x0 >= (view.wall.left ?? 0) - 0.02 && x1 <= (view.wall.right ?? 1) + 0.02, `${segment.door} ${format}`);
      assert.ok(y0 >= (view.wall.top ?? 0) - 0.02 && y1 <= view.wall.bottom + 0.03, `${segment.door} ${format}`);
    }
  }
});

test("titik hilang tiap foto ada di dalam dinding belakangnya, di atas garis lantai", () => {
  for (const shot of shotIds) {
    for (const format of ["wide", "tall"] as Format[]) {
      const view = viewOf(shot, format);
      assert.ok(view.vp[0] > (view.wall.left ?? 0) && view.vp[0] < (view.wall.right ?? 1), `${shot} ${format}`);
      assert.ok(view.vp[1] > (view.wall.top ?? 0) && view.vp[1] < view.wall.bottom, `${shot} ${format}`);
      assert.match(view.src, /^\/media\/[a-z-]+\.webp$/);
    }
  }
});

test("teks adegan, bab, dan titik keterangan menunjuk perhentian yang ada", () => {
  const stops = new Set(segments.filter((segment): segment is Stop => segment.kind === "stop").map((segment) => segment.id));
  for (const scene of scenes) {
    assert.ok(stops.has(scene.id));
    const range = rangeOf(scene.id);
    assert.ok(range.to > range.from);
    for (const text of [scene.eyebrow, scene.title, scene.body, scene.alt]) assert.ok(text.id && text.en);
  }
  assert.equal(scenes[0]!.id, "bangunan");
  assert.equal(scenes.at(-1)!.id, "penutup");
  for (const chapter of chapters) assert.ok(stops.has(chapter.id));
  for (const spot of spots) {
    assert.ok(stops.has(spot.stop));
    assert.ok(spot.label.id && spot.label.en);
    for (const at of Object.values(spot.at)) {
      if (!at) continue;
      assert.ok(at[0] >= 0 && at[0] <= 1 && at[1] >= 0 && at[1] <= 1);
    }
  }
});
