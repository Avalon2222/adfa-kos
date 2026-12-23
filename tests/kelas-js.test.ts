import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path: string) => readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8");

test("kelas js dipasang lagi setelah React siap, supaya tata letak tur tidak hilang di Safari iPhone", () => {
  assert.match(read("tour/useTour.ts"), /useLayoutEffect\(\(\) => \{\s*document\.documentElement\.classList\.add\("js"\)/);
  assert.match(read("app/layout.tsx"), /formatDetection: \{ telephone: false, date: false, address: false/);
});
