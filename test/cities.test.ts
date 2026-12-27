import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";
import { cities, getCity } from "../lib/cities.ts";

const ROOT = path.resolve(import.meta.dirname, "..");

test("cities: unique slugs, every item has images with alt text that exist on disk", () => {
  assert.equal(new Set(cities.map((c) => c.slug)).size, cities.length);
  for (const c of cities) {
    assert.ok(c.items.length > 0, c.slug);
    for (const it of c.items) {
      assert.ok(it.images.length > 0, it.id);
      for (const im of it.images) {
        assert.ok(im.alt.length > 10, `${it.id} alt`);
        assert.ok(existsSync(path.join(ROOT, "public", im.src)), `${im.src} missing`);
      }
    }
  }
});

test("cities: linked products exist, stockists are the known ones", () => {
  const floatie = getCity("palm-springs")!.items.find((i) => i.id === "ps-ufo-floatie")!;
  assert.equal(floatie.href, "/classic-ufo-floatie-alpaca-tee");
  assert.deepEqual(getCity("palm-springs")!.stockists!.map((s) => s.name), ["Music Heals Inc.", "Desert Mischief"]);
  assert.equal(getCity("oceanside")!.stockists, undefined);
  assert.equal(getCity("la-jolla")!.stockists, undefined);
});
