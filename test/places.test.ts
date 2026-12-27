import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";
import { places, getPlace } from "../lib/places.ts";

const ROOT = path.resolve(import.meta.dirname, "..");

test("places: unique slugs, every item has images with alt text that exist on disk", () => {
  assert.equal(new Set(places.map((c) => c.slug)).size, places.length);
  for (const c of places) {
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

test("places: linked products exist, stockists are the known ones", () => {
  const floatie = getPlace("palm-springs")!.items.find((i) => i.id === "ps-ufo-floatie")!;
  assert.equal(floatie.href, "/classic-ufo-floatie-alpaca-tee");
  assert.deepEqual(getPlace("palm-springs")!.stockists!.map((s) => s.name), ["Music Heals Inc.", "Desert Mischief"]);
  assert.equal(getPlace("oceanside")!.stockists, undefined);
  assert.equal(getPlace("la-jolla")!.stockists, undefined);
});

test("places: every old /cities URL redirects permanently to /places", async () => {
  const { default: config } = await import("../next.config.ts");
  const rules = await config.redirects!();
  const find = (src: string) => rules.find((r) => r.source === src)!;
  assert.deepEqual([find("/cities").destination, find("/cities").statusCode], ["/places", 301]);
  assert.deepEqual([find("/cities/:slug").destination, find("/cities/:slug").statusCode], ["/places/:slug", 301]);
  for (const p of places) assert.equal(p.slug.length > 0 && !p.slug.includes("/"), true);
});
