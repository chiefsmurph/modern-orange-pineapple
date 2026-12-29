// New classics (John 12/28) with MOP_NEW_CLASSICS=1: Pineapple, Navy Bolt, and the favorites that lead with them.
import "./flag-new-classics-on.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { buildItem } from "../lib/orders/build-items.ts";
import { homeSections, slugOf } from "../lib/home-sections.ts";
import { FAVORITE_CLASSICS } from "../lib/home-favorites.ts";
import { checkEveryProductShowsOnce } from "./home-sections-check.ts";
import legacy, { getProductImages, liveOptions } from "../public/products.ts";
import { legacyPageProduct } from "../lib/product-page.ts";

const SIZES = ["S", "M", "L", "XL", "2XL"];
const ON = { MOP_NEW_CLASSICS: "1" };
const BEFORE = Date.parse("2026-11-29T12:00:00Z");

test("favorites lead with the new order, each card has its own link and picture", () => {
  const fav = homeSections()[0];
  assert.equal(fav.id, "favorite-classics");
  assert.deepEqual(fav.cards.map((c) => c.href), [
    "/classic-shooting-star-tee?text=joshua-tree",
    "/classic-pelican-tee?color=Military%20Green",
    "/classic-big-alpaca-tee",
    "/classic-bolt-tee?color=Red",
    "/classic-ufo-desert-alpaca-tee?text=palm-springs",
    "/classic-pineapple-tee",
  ]);
  assert.equal(fav.cards.length, FAVORITE_CLASSICS.length);
  for (const c of fav.cards) assert.ok(existsSync(new URL(`../public${c.image}`, import.meta.url)), c.image);
  assert.doesNotMatch(JSON.stringify(fav.cards.map((c) => [c.title, c.shortTitle])), /[–—]/);
});

test("regular pelican, rabbit, star, plain Desert Visitors, Floatie and Nolli are in More Classics", () => {
  const more = homeSections().find((s) => s.id === "more-classics")!.cards.map((c) => c.href);
  for (const h of ["/classic-pelican-tee", "/classic-rabbit-tee?color=Navy", "/classic-star-tee", "/classic-ufo-desert-alpaca-tee", "/classic-ufo-floatie-alpaca-tee", "/classic-nolli-tee"])
    assert.ok(more.includes(h), h);
  assert.ok(!more.some((h) => h.startsWith("/classic-bolt-tee")), "the Bolt shows once, in the favorites");
  checkEveryProductShowsOnce();
});

test("Pineapple: QKLWY White (default), sizes S to 2XL, same price as the other classics", () => {
  for (const size of SIZES) {
    const { item, shippingCents } = buildItem("classic-pineapple-tee", { size }, 1, {}, { now: BEFORE });
    assert.deepEqual(item.yoycol, { designCode: "QKLWY", skuCode: `ADS-2MTXMD79-QKLWY-FFFFFF-${size}` });
    assert.equal(item.unitAmount + shippingCents, size === "2XL" ? 2973 : 2773);
  }
  assert.throws(() => buildItem("classic-pineapple-tee", { size: "3XL" }, 1, {}), /invalid size/);
  const p = legacy.products.find((x) => x.id === "classic-pineapple-tee")!;
  assert.doesNotMatch(p.title + p.description, /hand-drawn|hand drawn|[–—]/i);
});

test("Navy Bolt: QKTNY, Navy hex 222953, sizes S to 2XL, same price; White and Red unchanged", () => {
  for (const size of SIZES) {
    const { item, shippingCents } = buildItem("classic-bolt-tee", { color: "Navy", size }, 1, ON, { now: BEFORE });
    assert.deepEqual(item.yoycol, { designCode: "QKTNY", skuCode: `ADS-2MTXMD79-QKTNY-222953-${size}` });
    assert.equal(item.unitAmount + shippingCents, size === "2XL" ? 2973 : 2773);
    assert.equal(buildItem("classic-bolt-tee", { color: "Black", size }, 1, ON, { now: BEFORE }).item.yoycol?.skuCode, `ADS-2MTXMD79-QKTNY-000000-${size}`);
  }
  assert.equal(buildItem("classic-bolt-tee", { color: "Red", size: "M" }, 1, {}).item.yoycol?.designCode, "QKTNY");
  const p = legacy.products.find((x) => x.id === "classic-bolt-tee")!;
  assert.deepEqual(liveOptions(p).color, ["White", "Red", "Navy", "Black"]);
  assert.deepEqual(legacyPageProduct(p)!.options.color, ["White", "Red", "Navy", "Black"]);
  assert.match(p.description, /Colors: White, Red, Navy, Black/);
  for (const src of [...getProductImages(p, "Navy"), ...getProductImages(p, "Black")]) assert.ok(existsSync(new URL(`../public${src}`, import.meta.url)), src);
});
