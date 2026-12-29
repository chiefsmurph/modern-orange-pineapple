// Classic Tees (John 11/29): Gildan 5000 via Yoycol SPU 2MTXMD79, and the home-page store section.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { buildItem } from "../lib/orders/build-items.ts";
import legacy, { getProductImages, getPriceLabel, getTotalPrice, getBaseTotalPrice, liveOptions } from "../public/products.ts";
import { classicCards, homeCards, legacyCard, onSaleLegacy } from "../lib/shop-cards.ts";
import { stores, mapsHref } from "../lib/stores.ts";
import { googleFeedXml } from "../lib/google-feed.ts";
import { imageVersionOf } from "../lib/feed-image-version.ts";
import { shopProducts } from "../lib/catalog/index.ts";

const DESIGNS: [string, string, string][] = [
  ["classic-big-alpaca-tee", "Q9815", "E8E7E0"],
  ["classic-ufo-desert-alpaca-tee", "Q9824", "B3C6E7"],
  ["classic-ufo-floatie-alpaca-tee", "Q981F", "F6CAD2"],
  ["classic-star-tee", "Q97Z7", "E8E7E0"],
  ["classic-pelican-tee", "QKLV9", "E8E7E0"],
  ["classic-oceanside-pelican-tee", "QKMWX", "E8E7E0"],
  ["classic-rabbit-tee", "QKRTB", "C5B9AC"],
];
const SIZES = ["S", "M", "L", "XL", "2XL"];
const BEFORE = Date.parse("2026-11-29T12:00:00Z");
const DURING = Date.parse("2026-12-02T12:00:00Z");
const AFTER = Date.parse("2026-12-08T12:00:00Z");

test("SKU per design and size: ADS-2MTXMD79-<template>-<colour hex>-<size>", () => {
  for (const [slug, code, hex] of DESIGNS)
    for (const size of SIZES) {
      const { item } = buildItem(slug, { size }, 1, {}, { now: BEFORE });
      assert.equal(item.supplier, "yoycol");
      assert.equal(item.manual, undefined, "no one-size-up shift for classic tees");
      assert.deepEqual(item.yoycol, { designCode: code, skuCode: `ADS-2MTXMD79-${code}-${hex}-${size}` });
    }
});

test("Star Classic White: its own Yoycol template QC6AZ, white garment hex FFFFFF, same price as Natural", () => {
  for (const size of SIZES) {
    const { item, shippingCents, description } = buildItem("classic-star-tee", { color: "White", size }, 1, {}, { now: BEFORE });
    assert.equal(item.supplier, "yoycol");
    assert.equal(item.manual, undefined);
    assert.deepEqual(item.yoycol, { designCode: "QC6AZ", skuCode: `ADS-2MTXMD79-QC6AZ-FFFFFF-${size}` });
    assert.equal(item.unitAmount + shippingCents, size === "2XL" ? 2973 : 2773);
    assert.match(description, /White/);
    assert.equal(item.opts.color, "White");
  }
  // Natural is explicit or the default (old bags / feed links have no colour): still Q97Z7 / E8E7E0
  for (const opts of [{ color: "Natural", size: "M" }, { size: "M" }]) {
    const { item } = buildItem("classic-star-tee", opts, 1, {}, { now: BEFORE });
    assert.deepEqual(item.yoycol, { designCode: "Q97Z7", skuCode: "ADS-2MTXMD79-Q97Z7-E8E7E0-M" });
  }
  assert.throws(() => buildItem("classic-star-tee", { color: "Black", size: "M" }, 1, {}), /invalid color/);
  // YOYCOL_DESIGN_CODES can re-point just the White template
  const { item } = buildItem("classic-star-tee", { color: "White", size: "L" }, 1, { YOYCOL_DESIGN_CODES: "classic-star-tee:White=ZZZZZ" }, { now: BEFORE });
  assert.equal(item.yoycol?.skuCode, "ADS-2MTXMD79-ZZZZZ-FFFFFF-L");
});

test("Star Classic colors: Natural first (default), White has its own photos, description lists both", () => {
  const p = legacy.products.find((x) => x.id === "classic-star-tee")!;
  assert.deepEqual(p.options.color, ["Natural", "White"]);
  assert.deepEqual(getProductImages(p), ["/images/classic-star-tee/real-front.webp", "/images/classic-star-tee/front.webp", "/images/classic-star-tee/model-front.webp"]);
  assert.deepEqual(getProductImages(p, "White"), ["/images/classic-star-tee/white-front.webp", "/images/classic-star-tee/white-model-front.webp"]);
  for (const src of [...getProductImages(p, "White"), "/images/classic-star-tee/white-checkout.jpg"])
    assert.ok(existsSync(new URL(`../public${src}`, import.meta.url)), src);
  assert.match(p.description, /Colors: Natural, White/);
  assert.doesNotMatch(p.description, /Color: Natural/);
});

test("Google feed lists Star Classic White (new ids) and keeps the Natural ids unchanged", () => {
  const xml = googleFeedXml(shopProducts, new Date(BEFORE));
  for (const size of SIZES) {
    assert.ok(xml.includes(`<g:id>classic-star-tee-white-${size.toLowerCase()}</g:id>`), `white ${size}`);
    assert.ok(xml.includes(`<g:id>classic-star-tee-${size.toLowerCase()}</g:id>`), `natural ${size}`);
  }
  assert.ok(xml.includes("/images/classic-star-tee/white-checkout.jpg"));
  assert.match(xml, /Star Classic Tee - White, size M/);
});

test("Bolt Classic: White (default, FFFFFF) and Red (FF0000), both template QKTNY, own SKUs, same price as the other classics", () => {
  const p = legacy.products.find((x) => x.id === "classic-bolt-tee")!;
  assert.deepEqual(liveOptions(p).color, process.env.MOP_NEW_CLASSICS === "1" ? ["White", "Red", "Navy", "Black"] : ["White", "Red"]);
  assert.deepEqual(p.options.size, SIZES);
  for (const [color, code, hex] of [["White", "QKTNY", "FFFFFF"], ["Red", "QKTNY", "FF0000"]])
    for (const size of SIZES) {
      const { item, shippingCents } = buildItem("classic-bolt-tee", { color, size }, 1, {}, { now: BEFORE });
      assert.equal(item.supplier, "yoycol");
      assert.equal(item.manual, undefined);
      assert.deepEqual(item.yoycol, { designCode: code, skuCode: `ADS-2MTXMD79-${code}-${hex}-${size}` });
      assert.equal(item.unitAmount + shippingCents, size === "2XL" ? 2973 : 2773);
      assert.equal(buildItem("classic-bolt-tee", { color, size }, 1, {}, { now: DURING }).item.unitAmount, size === "2XL" ? 2573 : 2373);
    }
  assert.throws(() => buildItem("classic-bolt-tee", { color: "Sand", size: "M" }, 1, {}), /invalid color/);
  assert.match(p.description, /Classic Tee: Gildan heavyweight cotton, printed in the USA/);
  assert.match(p.description, /Colors: White, Red/); // also true with Navy added
  assert.deepEqual(getProductImages(p), ["/images/classic-bolt-tee/white-front-small.webp", "/images/classic-bolt-tee/white-model-front-small.webp"]);
  for (const src of [...getProductImages(p, "White"), ...getProductImages(p, "Red"), "/images/classic-bolt-tee/white-checkout-small.jpg", "/images/classic-bolt-tee/red-checkout-small.jpg"])
    assert.ok(existsSync(new URL(`../public${src}`, import.meta.url)), src);
  assert.equal(getBaseTotalPrice(p, "M"), 27.73);
  assert.equal(getBaseTotalPrice(p, "2XL"), 29.73);
});

test("Google feed lists the Bolt Classic in White and Red, nothing for the retired Bolt Tee", () => {
  const xml = googleFeedXml(shopProducts, new Date(BEFORE));
  for (const c of ["white", "red"]) for (const size of SIZES) assert.ok(xml.includes(`<g:id>classic-bolt-tee-${c}-${size.toLowerCase()}</g:id>`), `${c} ${size}`);
  assert.ok(xml.includes("/images/classic-bolt-tee/red-checkout-small.jpg") && xml.includes("/images/classic-bolt-tee/white-checkout-small.jpg"));
  assert.match(xml, /Bolt Classic Tee - Red, size M/);
  assert.doesNotMatch(xml, /original-star-tee/);
});

test("Nolli Classic: White (default), Natural, Sand all on template QCFET (12/06 bigger print), own SKUs, same price; the Printful Nolli is retired to it", async () => {
  const p = legacy.products.find((x) => x.id === "classic-nolli-tee")!;
  assert.equal(p.title, "Mr. Buckley's Nolli Classic Tee");
  assert.equal(p.collection, "classic-tees");
  assert.deepEqual(p.options.color, ["White", "Natural", "Sand"]);
  assert.deepEqual(p.options.size, SIZES);
  for (const [color, code, hex] of [["White", "QCFET", "FFFFFF"], ["Natural", "QCFET", "E8E7E0"], ["Sand", "QCFET", "C5B9AC"]])
    for (const size of SIZES) {
      const { item, shippingCents } = buildItem("classic-nolli-tee", { color, size }, 1, {}, { now: BEFORE });
      assert.equal(item.supplier, "yoycol");
      assert.deepEqual(item.yoycol, { designCode: code, skuCode: `ADS-2MTXMD79-${code}-${hex}-${size}` });
      assert.equal(item.unitAmount + shippingCents, size === "2XL" ? 2973 : 2773);
    }
  assert.deepEqual(getProductImages(p, "Sand"), ["/images/classic-nolli-tee/sand-front.4a7f4009.webp"]);
  const { isRetiredCatalog, retiredCatalog } = await import("../lib/catalog/retired.ts");
  assert.ok(isRetiredCatalog("nolli-extra-fancy-tee"));
  assert.equal(retiredCatalog["nolli-extra-fancy-tee"].redirectTo, "/classic-nolli-tee");
  const xml = googleFeedXml(shopProducts, new Date(BEFORE));
  assert.ok(xml.includes("<g:id>classic-nolli-tee-sand-m</g:id>"));
  assert.ok(!xml.includes("nolli-extra-fancy-tee"));
});

test("only S-2XL are sold", () => {
  for (const [slug] of DESIGNS) {
    assert.deepEqual(legacy.products.find((p) => p.id === slug)!.options.size, SIZES);
    assert.throws(() => buildItem(slug, { size: "3XL" }, 1, {}), /invalid size/);
  }
});

test("prices: 27.73 (S-XL) / 29.73 (2XL), 23.73 / 25.73 in the sale window, back to normal after", () => {
  for (const [slug] of DESIGNS) {
    const p = legacy.products.find((x) => x.id === slug)!;
    for (const size of SIZES) {
      const normal = size === "2XL" ? 29.73 : 27.73;
      const sale = size === "2XL" ? 25.73 : 23.73;
      assert.equal(getBaseTotalPrice(p, size), normal);
      assert.equal(getTotalPrice(p, size, BEFORE), normal);
      assert.equal(getTotalPrice(p, size, DURING), sale);
      assert.equal(getTotalPrice(p, size, AFTER), normal);
      // the checkout charges exactly the shown price, with no shipping on top
      for (const [now, shown] of [[BEFORE, normal], [DURING, sale], [AFTER, normal]] as const) {
        const { item, shippingCents } = buildItem(slug, { size }, 1, {}, { now });
        assert.equal(item.unitAmount + shippingCents, Math.round(shown * 100));
        assert.equal(shippingCents, 0);
      }
    }
  }
});

test("other products' prices are untouched", () => {
  const otter = legacy.products.find((p) => p.id === "curious-otter-allover-tee")!;
  assert.equal(getTotalPrice(otter, "M", BEFORE), 44.76);
  assert.equal(getTotalPrice(otter, "M", DURING), 34.76);
});

test("cards: Classic Tees come first and are not repeated in the main grid", () => {
  const cards = classicCards();
  // the Bolt Classic (John 12/05) sits after the Star in the row; the Nolli Classic follows the Bolt
  const row = DESIGNS.map(([s]) => `/${s}`);
  const star = process.env.MOP_SHOOTING_STAR === "1" ? ["/classic-shooting-star-tee"] : [];
  const pineapple = process.env.MOP_NEW_CLASSICS === "1" ? ["/classic-pineapple-tee"] : [];
  row.splice(row.indexOf("/classic-star-tee") + 1, 0, ...star, "/classic-bolt-tee", ...pineapple, "/classic-nolli-tee");
  row.splice(row.indexOf("/classic-oceanside-pelican-tee"), 1); // hidden from the home page (12/27, copy.ts hiddenFromHome)
  assert.deepEqual(cards.map((c) => c.href), row);
  const main = new Set(homeCards().map((c) => c.href));
  for (const c of cards) assert.ok(!main.has(c.href));
  assert.match(legacyCard(legacy.products.find((p) => p.id === "classic-star-tee")!).price, /^From \$/);
  assert.equal(getPriceLabel(legacy.products.find((p) => p.id === "classic-star-tee")!, "M", BEFORE), "$27.73");
});

test("Google feed: sale_price inside the window only", () => {
  const during = googleFeedXml(shopProducts, new Date(DURING));
  const before = googleFeedXml(shopProducts, new Date(BEFORE));
  assert.match(during, /27.73 USD/);
  assert.match(during, /23.73 USD/);
  assert.match(during, /25.73 USD/);
  assert.doesNotMatch(before, /23.73 USD/);
});

test("copy never claims Comfort Colors", () => {
  for (const [slug] of DESIGNS) {
    const p = legacy.products.find((x) => x.id === slug)!;
    assert.doesNotMatch(p.description, /comfort colors/i);
    assert.match(p.description, /Gildan heavyweight cotton, printed in the USA/);
  }
});

test("Find MOP in stores: both shops, right addresses and maps links, between the grid and Out in the wild", () => {
  assert.deepEqual(stores.map((s) => s.name), ["Music Heals Inc.", "Harborwalk Convenience / Under The Sea Gallery"]);
  const [ps, mb] = stores;
  assert.equal(ps.street, "280 N Palm Canyon Dr");
  assert.equal(ps.cityLine, "Palm Springs, CA 92262");
  assert.equal(mapsHref(ps.mapsQuery), "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Music Heals Inc., 280 N Palm Canyon Dr, Palm Springs, CA 92262"));
  assert.equal(mb.street, "833B Embarcadero");
  assert.equal(mb.cityLine, "Morro Bay, CA 93442");
  assert.equal(mapsHref(mb.mapsQuery), "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Under the Sea Gallery, 833B Embarcadero, Morro Bay, CA 93442"));
  assert.doesNotMatch(mapsHref(mb.mapsQuery), /725/);
  assert.equal(ps.carries, "MOP tees, including the Rabbit, Alpaca and the Music Heals Edition.");
  assert.match(mb.edition!, /Premium Pelican In Clouds, Morro Bay Edition/);
  assert.equal(mb.site!.href, "https://undertheseagallery.com/");
  // the component renders every store from this list; the page places it after the grid, before the wild section
  const comp = readFileSync(new URL("../components/StoreSection.tsx", import.meta.url), "utf8");
  assert.match(comp, /stores\.map/);
  assert.match(comp, /Get directions/);
  assert.match(comp, /Find MOP in stores/);
  const home = readFileSync(new URL("../app/HomePage.tsx", import.meta.url), "utf8");
  const at = (s: string) => home.indexOf(s);
  assert.ok(at("sections.map((s, n)") > 0 && at("sections.map((s, n)") < at("<StoreSection />"));
  assert.ok(at("<StoreSection />") < at("<OutInTheWild"));
  assert.doesNotMatch(home, /underthesea-web\.mp4/);
  // videos are small web encodes that ship with the repo (.gitignore allows *-web.mp4)
  for (const s of stores) {
    assert.match(s.video, /-web\.mp4$/);
    assert.ok(readFileSync(new URL(`../public${s.video}`, import.meta.url)).length < 2_500_000);
    assert.ok(readFileSync(new URL(`../public${s.poster}`, import.meta.url)).length < 60_000);
  }
});

test("John's real photos (12/05) lead: Big Alpaca, Star Natural, Gold Stripes; checkout/feed use the same hanger shot", () => {
  const exists = (src: string) => existsSync(new URL(`../public${src}`, import.meta.url));
  const rabbit = legacy.products.find((x) => x.id === "classic-rabbit-tee")!;
  assert.deepEqual(getProductImages(rabbit), ["/images/classic-rabbit-tee/sand-front.webp", "/images/classic-rabbit-tee/sand-model-front.webp"]);
  // the smaller print (12/28) replaced the hanger photos, which show the old big one
  for (const c of ["Sand", "Navy"]) for (const f of getProductImages(rabbit, c)) assert.ok(exists(f), f);
  const alpaca = legacy.products.find((x) => x.id === "classic-big-alpaca-tee")!;
  assert.equal(getProductImages(alpaca)[0], "/images/classic-big-alpaca-tee/real-front.webp");
  assert.equal(getProductImages(legacy.products.find((x) => x.id === "classic-star-tee")!, "White")[0], "/images/classic-star-tee/white-front.webp");
  for (const slug of ["classic-big-alpaca-tee", "classic-star-tee"]) {
    assert.ok(exists(`/images/${slug}/real-front.webp`) && exists(`/images/${slug}/real-checkout.jpg`), slug);
    assert.ok(googleFeedXml(shopProducts, new Date(BEFORE)).includes(`/images/${slug}/real-checkout.jpg`), slug);
  }
  const gold = shopProducts.find((x) => x.slug === "gold-stripes")!;
  assert.match(gold.images[0].images[0], /\/real-front\.[0-9a-f]{8}\.webp$/);
  assert.match(gold.images[0].images[1], /\/real-back\.[0-9a-f]{8}\.webp$/);
  for (const s of gold.images[0].images.slice(0, 2)) assert.ok(exists(s), s);
});

test("Clouds Skater Dress: John's real hanger photos (12/05) lead, front then back, checkout = the front", () => {
  const p = shopProducts.find((x) => x.slug === "clouds-skater-dress")!;
  const set = p.images[0];
  assert.match(set.images[0], /\/real-front\.[0-9a-f]{8}\.webp$/);
  assert.match(set.images[1], /\/real-back\.[0-9a-f]{8}\.webp$/);
  assert.match(set.checkout ?? "", /\/real-front\.[0-9a-f]{8}-checkout\.jpg$/);
  for (const s of [...set.images.slice(0, 2), set.checkout!]) assert.ok(existsSync(new URL(`../public${s}`, import.meta.url)), s);
});

test("feed image links carry ?v=<content hash> (cache-buster) on image_link and additional_image_link", () => {
  const xml = googleFeedXml(shopProducts, new Date(BEFORE), "meta", imageVersionOf);
  const links = [...xml.matchAll(/<g:(?:additional_)?image_link>([^<]+)<\/g:(?:additional_)?image_link>/g)].map((m) => m[1]);
  assert.ok(links.length > 50);
  for (const l of links) assert.match(l, /\?v=[0-9a-f]{8}$/, l);
  const rabbit = links.find((l) => l.includes("/classic-rabbit-tee/sand-checkout.jpg"))!;
  assert.ok(rabbit, "rabbit hero present");
  const want = createHash("sha256").update(readFileSync(new URL("../public/images/classic-rabbit-tee/sand-checkout.jpg", import.meta.url))).digest("hex").slice(0, 8);
  assert.ok(rabbit.endsWith(`?v=${want}`), "hash follows the file's bytes");
});

test("classic-pelican-tee is in the home Classic Tees row once, and on sale (John 12/28)", () => {
  assert.ok(!homeCards().some((c) => c.href === "/classic-pelican-tee"));
  assert.equal(classicCards().filter((c) => c.href === "/classic-pelican-tee").length, 1);
  assert.ok(onSaleLegacy(legacy.products.find((p) => p.id === "classic-pelican-tee")!));
});

test("Pelican Classic Military Green = the beanie pelican: template QKLXA (read from John's Yoycol dashboard 12/27), hex 63655A, same price; Natural stays QKLV9", () => {
  for (const size of SIZES) {
    const { item, shippingCents } = buildItem("classic-pelican-tee", { color: "Military Green", size }, 1, {}, { now: BEFORE });
    assert.equal(item.supplier, "yoycol");
    assert.equal(item.manual, undefined);
    assert.deepEqual(item.yoycol, { designCode: "QKLXA", skuCode: `ADS-2MTXMD79-QKLXA-63655A-${size}` });
    assert.equal(item.unitAmount + shippingCents, size === "2XL" ? 2973 : 2773);
  }
  for (const opts of [{ color: "Natural", size: "M" }, { size: "M" }]) {
    const { item } = buildItem("classic-pelican-tee", opts, 1, {}, { now: BEFORE });
    assert.deepEqual(item.yoycol, { designCode: "QKLV9", skuCode: "ADS-2MTXMD79-QKLV9-E8E7E0-M" });
  }
  assert.throws(() => buildItem("classic-pelican-tee", { color: "Black", size: "M" }, 1, {}), /invalid color/);
  const p = legacy.products.find((x) => x.id === "classic-pelican-tee")!;
  assert.deepEqual(p.options.color, ["Natural", "Military Green"]);
  for (const c of p.options.color!) for (const f of getProductImages(p, c)) assert.ok(existsSync(new URL(`../public${f}`, import.meta.url)), f);
});

test("Oceanside Pelican Classic Tee: SKU, Natural only, title, true to size, off the home grid, in the feed and sitemap", async () => {
  const p = legacy.products.find((x) => x.id === "classic-oceanside-pelican-tee")!;
  assert.equal(p.title, "Oceanside Pelican Classic Tee");
  assert.equal(p.options.color, undefined);
  assert.match(p.sizeNote ?? "", /True to size/);
  for (const size of SIZES) {
    const { item } = buildItem("classic-oceanside-pelican-tee", { size }, 1, {}, { now: BEFORE });
    assert.equal(item.yoycol?.skuCode, `ADS-2MTXMD79-QKMWX-E8E7E0-${size}`);
  }
  for (const src of [...getProductImages(p), "/images/classic-oceanside-pelican-tee/checkout.jpg"]) assert.ok(existsSync(new URL(`../public${src}`, import.meta.url)), src);
  assert.ok(!homeCards().some((c) => c.href === "/classic-oceanside-pelican-tee"));
  assert.ok(!classicCards().some((c) => c.href === "/classic-oceanside-pelican-tee"));
  const xml = googleFeedXml(shopProducts, new Date(BEFORE));
  assert.ok(xml.includes("<g:id>classic-oceanside-pelican-tee-m</g:id>"));
  assert.ok(xml.includes("/images/classic-oceanside-pelican-tee/checkout.jpg"));
  const { sitemapPaths } = await import("../lib/sitemap.ts");
  assert.ok(sitemapPaths().includes("/classic-oceanside-pelican-tee"));
});

test("Rabbit Classic (12/28): Sand is the old default (QKRTB), Navy is its own template (QL3RU)", () => {
  for (const [opts, sku] of [[{ size: "L" }, "ADS-2MTXMD79-QKRTB-C5B9AC-L"], [{ color: "Sand", size: "L" }, "ADS-2MTXMD79-QKRTB-C5B9AC-L"], [{ color: "Navy", size: "L" }, "ADS-2MTXMD79-QL3RU-222953-L"]] as const)
    assert.equal(buildItem("classic-rabbit-tee", { ...opts }, 1, {}, { now: BEFORE }).item.yoycol?.skuCode, sku);
  assert.throws(() => buildItem("classic-rabbit-tee", { color: "Black", size: "M" }, 1, {}), /invalid color/);
  const xml = googleFeedXml(shopProducts, new Date(BEFORE));
  assert.ok(xml.includes("<g:id>classic-rabbit-tee-m</g:id>") && xml.includes("<g:id>classic-rabbit-tee-navy-m</g:id>"), "old Sand feed ids stay, Navy gets its own");
  assert.ok(xml.includes("/images/classic-rabbit-tee/navy-checkout.jpg"));
});
