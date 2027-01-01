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
  assert.ok(FAVORITE_CLASSICS.length <= 6 && FAVORITE_ALLOVERS.length <= 9);
});

test("favorites are on sale, hidden ones are skipped, and the old Dusk/Night never lead", () => {
  const byId = Object.fromEntries(homeSections().map((s) => [s.id, s.cards.map(slugOf)]));
  assert.ok(byId["favorite-classics"].includes("classic-pelican-tee"));
  assert.ok(!(byId["favorite-all-overs"] ?? []).some((s) => /dusk|night/.test(s)));
  assert.equal(byId["favorite-all-overs"][0], "shooting-star-allover-tee"); // leads (John 12/28); place shirts live in Shop by Place
  assert.ok(!JSON.stringify(byId).includes("classic-oceanside"));
  assert.ok(byId.womens.includes("clouds-skater-dress") && byId.womens.includes("star-crop-top"));
  assert.ok(byId.embroidered.includes("star-snapback") && byId.embroidered.includes("rabbit-polo"));
});

test("the page uses the sections with jump links, and no dashes in the copy", () => {
  const page = readFileSync(path.join(ROOT, "app/HomePage.tsx"), "utf8");
  assert.match(readFileSync(path.join(ROOT, "app/page.tsx"), "utf8"), /homeSections\(\)/);
  assert.match(page, /sections: HomeSection\[\]/);
  assert.match(page, /href=\{`#\$\{j\.id\}`\}/);
  assert.match(page, /\{ id: s\.id, label: s\.jump \}/);
  for (const s of homeSections()) assert.doesNotMatch(s.heading + (s.sub ?? "") + s.jump, /[–—]/);
});

test("the home page shows the gold Palm Springs shirt once: it is in Shop by Place, not in the favorites (John 12/28)", async () => {
  const { placeCards } = await import("../lib/places.ts");
  const card = placeCards().find((c) => c.href.endsWith("/palm-springs"))!;
  assert.match(card.image, /palm-springs-gold/);
  assert.doesNotMatch(JSON.stringify(homeSections()), /palm-springs|joshua-tree|los-angeles|carlsbad|oceanside|coast-tee/);
  const { existsSync } = await import("node:fs");
  assert.ok(existsSync(path.join(ROOT, "public", card.image)));
});

test("the all-over shooting star orders QLHVH one size up, at the all-over price, and pays the star's artist (John 12/28)", async () => {
  const { buildItem } = await import("../lib/orders/build-items.ts");
  const { legacyRoyalties } = await import("../lib/orders/royalties.ts");
  const { item, shippingCents } = buildItem("shooting-star-allover-tee", { size: "L" }, 1, {});
  assert.deepEqual(item.yoycol, { designCode: "QLHVH", skuCode: "ADS-3MTXVYM32-00000-FFFFFF-XL" });
  assert.equal(item.unitAmount + shippingCents, 4476);
  assert.deepEqual(legacyRoyalties["shooting-star-allover-tee"], [{ artist: "sunshine", perItem: 1.5 }]);
});

test("the all-over shooting star sends the new centred template QLHVH (not QL5XP) for every size, white blank, black thread template", async () => {
  const { buildItem } = await import("../lib/orders/build-items.ts");
  for (const size of ["XS", "S", "M", "L", "XL", "2XL"]) {
    const { item } = buildItem("shooting-star-allover-tee", { size }, 1, {});
    assert.equal(item.yoycol.designCode, "QLHVH", size);
    assert.match(item.yoycol.skuCode, /^ADS-3MTXVYM32-00000-FFFFFF-(XS|S|M|L|XL|2XL|3XL)$/, size);
  }
});

test("Milky Way all-over: its own page in the favorites, QL6G1 one size up, the required photo credit on it (John 12/28)", async () => {
  const { buildItem, checkoutBlock } = await import("../lib/orders/build-items.ts");
  const { designs } = await import("../lib/artists.ts");
  assert.ok(homeSections().find((s) => s.id === "favorite-all-overs")!.cards.some((c) => c.href === "/milky-way-allover-tee"));
  assert.equal(checkoutBlock("milky-way-allover-tee", { size: "L" }), null);
  assert.deepEqual(buildItem("milky-way-allover-tee", { size: "L" }, 1, {}).item.yoycol, { designCode: "QL6G1", skuCode: "ADS-3MTXVYM32-00000-FFFFFF-XL" });
  assert.match(designs["milky-way"].notes!.join(), /ESO\/B\. Tafreshi.*CC BY 4\.0/);
});
