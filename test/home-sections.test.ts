// The home shop in sections (John 12/28): every card shows exactly once, sections are
// derived from the catalog, favorites are skipped when not on sale, empty sections hide.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { classicCards, homeCards } from "../lib/shop-cards.ts";
import { homeSections, slugOf } from "../lib/home-sections.ts";
import { checkEveryProductShowsOnce } from "./home-sections-check.ts";
import { FAVORITE_ALLOVERS, FAVORITE_CLASSICS, FAVORITE_CLASSICS_BASIC } from "../lib/home-favorites.ts";

const ROOT = path.resolve(import.meta.dirname, "..");

test("every product on the home page shows, and no two cards share a link (new classics off)", { skip: process.env.MOP_NEW_CLASSICS === "1" }, () => {
  checkEveryProductShowsOnce();
  const all = homeSections().flatMap((s) => s.cards.map(slugOf));
  assert.ok(!all.includes("classic-pineapple-tee"));
  assert.deepEqual(homeSections()[0].cards.map(slugOf), FAVORITE_CLASSICS_BASIC.map((f) => f.slug));
});

test("section order, no empty sections, favorites stay short", () => {
  const ids = homeSections().map((s) => s.id);
  const order = ["favorite-classics", "favorite-all-overs", "more-classics", "more-all-overs", "womens", "embroidered", "phone-cases", "more"];
  assert.deepEqual(ids, order.filter((i) => ids.includes(i)));
  for (const s of homeSections()) assert.ok(s.cards.length > 0, s.id);
  assert.ok(FAVORITE_CLASSICS.length <= 6 && FAVORITE_ALLOVERS.length <= 8);
});

test("favorites are on sale, hidden ones are skipped, and the old Dusk/Night never lead", () => {
  const byId = Object.fromEntries(homeSections().map((s) => [s.id, s.cards.map(slugOf)]));
  assert.ok(byId["favorite-classics"].includes("classic-pelican-tee"));
  assert.ok(!(byId["favorite-all-overs"] ?? []).some((s) => /dusk|night/.test(s)));
  assert.equal(byId["favorite-all-overs"][0], "oceanside-pelican-allover-tee"); // leads (John 12/28)
  assert.ok(!JSON.stringify(byId).includes("classic-oceanside"));
  assert.ok(byId.womens.includes("clouds-skater-dress") && byId.womens.includes("star-crop-top"));
  assert.ok(byId.embroidered.includes("star-snapback") && byId.embroidered.includes("rabbit-polo"));
});

test("the page uses the sections with jump links, and no dashes in the copy", () => {
  const page = readFileSync(path.join(ROOT, "app/HomePage.tsx"), "utf8");
  assert.match(readFileSync(path.join(ROOT, "app/page.tsx"), "utf8"), /homeSections\(\)/);
  assert.match(page, /sections: HomeSection\[\]/);
  assert.match(page, /href=\{`#\$\{s\.id\}`\}/);
  for (const s of homeSections()) assert.doesNotMatch(s.heading + (s.sub ?? "") + s.jump, /[–—]/);
});
