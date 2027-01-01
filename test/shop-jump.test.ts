import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("the phone Shop button uses the same links as the row at the top", () => {
  const page = read("app/HomePage.tsx");
  assert.match(page, /<ShopJump links=\{jumps\} watch="shop-sections" until="our-story" \/>/);
  assert.match(page, /id="shop-sections"/);
  assert.match(page, /jumps\.map/);
  assert.match(page, /id="our-story"/);
});

test("the Shop button is phones only and sits under the bag button and the photo viewer", () => {
  const css = read("components/ShopJump.module.css");
  assert.match(css, /^\.wrap \{ display: none; \}/);
  assert.match(css, /max-width: 768px/);
  assert.ok(Number(css.match(/z-index: (\d+)/)![1]) < 150);
});
