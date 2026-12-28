// The "In stock" sections: only public fields, only real site photos, prices from the existing product.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { stockCards } from "../lib/in-stock.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const raw = readFileSync(path.join(ROOT, "lib/in-stock.generated.json"), "utf8");

test("the stock JSON holds public fields only", () => {
  assert.doesNotMatch(raw, /MOP-\d|[A-Z]{3}-\d\d-|location|notes|reg_code|consign|Jason|\bEd\b|Music Heals|Desert Mischief/);
  for (const i of JSON.parse(raw).items)
    assert.deepEqual(Object.keys(i).filter((k) => !["section", "name", "color", "slug", "linkColor", "image", "sizes"].includes(k)), []);
});

test("every card has a site photo and sizes; priced cards link to a product", () => {
  for (const s of ["classics", "allovers"] as const)
    for (const c of stockCards(s)) {
      assert.ok(existsSync(path.join(ROOT, "public", c.image)), c.image);
      assert.ok(c.sizes.length);
      assert.equal(!!c.price, !!c.href);
      assert.doesNotMatch(`${c.name} ${c.color} ${c.price ?? ""}`, /[–—]|limited/i);
    }
});

test("the home page lists the stock sections above the made-to-order Classic Tees", () => {
  const page = readFileSync(path.join(ROOT, "app/HomePage.tsx"), "utf8");
  assert.ok(page.indexOf("In stock classics") < page.indexOf("sections.map((s, n)"));
  assert.ok(page.indexOf("In stock classics") < page.indexOf("In stock all-overs"));
  assert.match(page, /process\.env\.MOP_IN_STOCK === "1" &&/); // off until the new shirts arrive
});
