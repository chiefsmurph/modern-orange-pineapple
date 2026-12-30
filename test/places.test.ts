import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";
import { places, getPlace, placeCards } from "../lib/places.ts";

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
  assert.equal(getPlace("palm-springs")!.items.find((i) => i.id === "ps-ufo-floatie"), undefined);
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

test("places: Florida Gulf Coast holds the Gulf Coast Tee with its real price and no ', CA'", async () => {
  const { placeLabel, itemPrice, placePath } = await import("../lib/places.ts");
  const { getShopProduct } = await import("../lib/catalog/index.ts");
  const fl = getPlace("florida-gulf-coast")!;
  assert.equal(fl.name, "Florida Gulf Coast");
  assert.equal(placeLabel(fl), "Florida Gulf Coast");
  assert.equal(placeLabel(getPlace("oceanside")!), "Oceanside, CA");
  assert.equal(placePath(fl), "/places/florida-gulf-coast");
  assert.match(fl.blurb, /Pensacola Beach and Perdido Key/);
  const tee = fl.items[0];
  assert.equal(tee.href, "/coast-tee");
  assert.ok(getShopProduct("coast-tee"));
  assert.equal(itemPrice(tee), "$44.76");
  for (const c of places) for (const s of [c.blurb, ...c.items.map((i) => i.line + i.name)]) assert.ok(!s.includes("—"), s);
  assert.ok(!/, CA/.test(fl.blurb + fl.items[0].line));
});

test("sitemap: sold products, places and info pages in; retired, coming-soon, preview, checkout out", async () => {
  const { sitemapPaths } = await import("../lib/sitemap.ts");
  const { default: robots } = await import("../app/robots.ts");
  const { default: config } = await import("../next.config.ts");
  const paths = sitemapPaths();
  assert.equal(new Set(paths).size, paths.length);
  for (const p of ["/", "/coast-tee", "/places", "/places/florida-gulf-coast", "/places/oceanside", "/about", "/shipping-returns"]) assert.ok(paths.includes(p), p);
  for (const p of paths) {
    assert.ok(!/^\/(preview|bag|register|redeem|meta-checkout|moderate|api|cities)(\/|$)/.test(p), p);
  }
  const redirects = (await config.redirects!()).map((r) => r.source);
  for (const p of paths) assert.ok(!redirects.includes(p), `${p} redirects`);
  const { default: products } = await import("../public/products.ts");
  for (const p of products.products.filter((x) => x.retired || x.comingSoon)) assert.ok(!paths.includes(`/${p.id}`), p.id);
  const r = robots() as { rules: { disallow: string[] }; sitemap: string };
  for (const d of r.rules.disallow) assert.ok(!paths.some((p) => p.startsWith(d)), d);
  assert.equal(r.sitemap, "https://mopclothing.com/sitemap.xml");
});

test("places: Oceanside tee is on sale with its price; the all-over says just 'Coming soon'; Palm Springs keeps 'available in shops'", async () => {
  const { itemPrice, soonLabel } = await import("../lib/places.ts");
  const o = getPlace("oceanside")!;
  const tee = o.items.find((i) => i.kind === "classic")!;
  assert.equal(tee.href, "/classic-oceanside-pelican-tee");
  assert.equal(itemPrice(tee), "$27.73");
  assert.equal(soonLabel(o), "Coming soon");
  assert.equal(soonLabel(getPlace("palm-springs")!), "Coming soon / available in shops");
});

test("places: Morro Bay holds the Curious Otter All-Over at its real price", async () => {
  const { itemPrice, placeLabel, placePath } = await import("../lib/places.ts");
  const m = getPlace("morro-bay")!;
  assert.equal(placeLabel(m), "Morro Bay, CA");
  assert.equal(placePath(m), "/places/morro-bay");
  assert.equal(m.items[0].href, "/curious-otter-allover-tee?text=morro-bay");
  assert.equal(itemPrice(m.items[0]), "$44.76");
  const { sitemapPaths } = await import("../lib/sitemap.ts");
  assert.ok(sitemapPaths().includes("/places/morro-bay"));
});

test("places: Naples, FL sells the golf rabbit in Navy and Forest from one template, and it stays off the home page", async () => {
  const { itemPrice, placeLabel } = await import("../lib/places.ts");
  const { buildItem, checkoutBlock } = await import("../lib/orders/build-items.ts");
  const { sitemapPaths } = await import("../lib/sitemap.ts");
  const { homeSections, slugOf } = await import("../lib/home-sections.ts");
  const slug = "classic-naples-rabbit-tee";
  const n = getPlace("naples")!;
  assert.equal(placeLabel(n), "Naples, FL");
  assert.equal(n.items[0].href, `/${slug}`);
  assert.equal(itemPrice(n.items[0]), "$27.73");
  for (const [color, hex] of [["Navy", "222953"], ["Forest", "193129"]]) {
    assert.equal(checkoutBlock(slug, { color, size: "L" }), null);
    assert.deepEqual(buildItem(slug, { color, size: "L" }, 1, {}).item.yoycol, { designCode: "QLTE4", skuCode: `ADS-2MTXMD79-QLTE4-${hex}-L` });
  }
  assert.throws(() => buildItem(slug, { color: "Sand", size: "L" }, 1, {}), /invalid color/);
  for (const p of ["/places/naples", `/${slug}`]) assert.ok(sitemapPaths().includes(p), p);
  assert.ok(!homeSections().flatMap((s) => s.cards).some((c) => slugOf(c) === slug));
});

test("the Naples and Pineapple links preview their own shirt", async () => {
  const { legacyShareMetaFor } = await import("../lib/share-meta.ts");
  const { existsSync } = await import("node:fs");
  const { default: products } = await import("../public/products.ts");
  for (const [id, file] of [["classic-naples-rabbit-tee", "classic-naples-rabbit-tee-7"], ["classic-pineapple-tee", "classic-pineapple-tee-2"]]) {
    const p = products.products.find((x) => x.id === id)!;
    const og = legacyShareMetaFor(p, undefined, "d").openGraph as { images: { url: string }[]; url: string };
    assert.equal(og.images[0].url, `https://mopclothing.com/images/share/${file}.jpg`);
    assert.equal(og.url, `https://mopclothing.com/${id}`);
    assert.ok(existsSync(new URL(`../public/images/share/${file}.jpg`, import.meta.url)));
  }
});

test("home page: Shop by Place has one card per place, each with a real photo and its own page", () => {
  const cards = placeCards();
  assert.deepEqual(cards.map((c) => c.href), places.map((c) => `/places/${c.slug}`));
  for (const c of cards) assert.ok(existsSync(new URL(`../public${c.image}`, import.meta.url)), c.image);
});

test("places: La Jolla sells the sea lion tee (QKTQN Natural) at the classic price, off the home page", async () => {
  const { itemPrice } = await import("../lib/places.ts");
  const { buildItem, checkoutBlock } = await import("../lib/orders/build-items.ts");
  const { sitemapPaths } = await import("../lib/sitemap.ts");
  const { homeSections, slugOf } = await import("../lib/home-sections.ts");
  const slug = "classic-la-jolla-sea-lion-tee";
  const item = getPlace("la-jolla")!.items[0];
  assert.equal(item.href, `/${slug}`);
  assert.equal(itemPrice(item), "$27.73");
  assert.equal(checkoutBlock(slug, { size: "L" }), null);
  assert.deepEqual(buildItem(slug, { size: "L" }, 1, {}).item.yoycol, { designCode: "QKTQN", skuCode: "ADS-2MTXMD79-QKTQN-E8E7E0-L" });
  assert.ok(sitemapPaths().includes(`/${slug}`));
  assert.ok(!homeSections().flatMap((s) => s.cards).some((c) => slugOf(c) === slug));
});

test("Oceanside all-over and Joshua Tree UFO tee: for sale from their places, exact Yoycol SKUs", async () => {
  const { itemPrice } = await import("../lib/places.ts");
  const { buildItem } = await import("../lib/orders/build-items.ts");
  const by = (slug: string, id: string) => getPlace(slug)!.items.find((i) => i.id === id)!;
  assert.equal(itemPrice(by("oceanside", "oceanside-allover")), "$44.76");
  assert.equal(itemPrice(by("joshua-tree", "jt-ufo-tortoise")), "$27.73");
  assert.deepEqual(buildItem("oceanside-pelican-allover-tee", { size: "L" }, 1, {}).item.yoycol, { designCode: "QL694", skuCode: "ADS-3MTXVYM32-00000-FFFFFF-XL" });
  assert.deepEqual(buildItem("classic-joshua-tree-ufo-tee", { size: "L" }, 1, {}).item.yoycol, { designCode: "Q8UWH", skuCode: "ADS-2MTXMD79-Q8UWH-B3C6E7-L" });
});

test("Carlsbad all-over: on sale from its place at the all-over price, QL6HU one size up, JCM royalty (John 12/28)", async () => {
  const { itemPrice } = await import("../lib/places.ts");
  const { buildItem, checkoutBlock } = await import("../lib/orders/build-items.ts");
  const { legacyRoyalties } = await import("../lib/orders/royalties.ts");
  const item = getPlace("carlsbad")!.items[0];
  assert.equal(item.href, "/carlsbad-allover-tee");
  assert.equal(itemPrice(item), "$44.76");
  assert.equal(checkoutBlock("carlsbad-allover-tee", { size: "L" }), null);
  assert.deepEqual(buildItem("carlsbad-allover-tee", { size: "L" }, 1, {}).item.yoycol, { designCode: "QL6HU", skuCode: "ADS-3MTXVYM32-00000-FFFFFF-XL" });
  assert.equal(legacyRoyalties["carlsbad-allover-tee"][0].perItem, 1.5);
});

test("Los Angeles is a place only while the Shooting Star is on sale; Joshua Tree leads with its star then", () => {
  const on = process.env.MOP_SHOOTING_STAR === "1";
  assert.equal(!!getPlace("los-angeles"), on);
  assert.equal(getPlace("joshua-tree")!.items[0].id, on ? "jt-shooting-star" : "jt-ufo-tortoise");
});

test("Naples tee order path: every colour and size reaches Yoycol with template QLTE4 and that colour's SKU", async () => {
  const { buildItem } = await import("../lib/orders/build-items.ts");
  const { checkoutSessionParams } = await import("../lib/orders/checkout.ts");
  const { itemsFromSessionMetadata } = await import("../lib/orders/metadata.ts");
  const { yoycolOrderBody } = await import("../lib/orders/yoycol.ts");
  const slug = "classic-naples-rabbit-tee";
  const record = {
    order_ref: "mop-test",
    created: "2026-12-29T00:00:00Z",
    customer: { name: "Test Person", email: "t@example.com", phone: "5555550100", address: { country: "US" } },
  } as any;
  for (const [color, hex] of [["Navy", "222953"], ["Forest", "193129"]]) {
    for (const size of ["S", "M", "L", "XL", "2XL"]) {
      const priced = buildItem(slug, { color, size }, 1, {});
      assert.deepEqual(priced.item.yoycol, { designCode: "QLTE4", skuCode: `ADS-2MTXMD79-QLTE4-${hex}-${size}` }, `${color} ${size}`);
      // through Stripe metadata and back, as the webhook sees it, into the Yoycol order body
      const params = checkoutSessionParams(priced);
      const items = itemsFromSessionMetadata(params.metadata as Record<string, string>)!;
      const line = yoycolOrderBody(record, items, {}).items[0];
      assert.equal(line.designCode, "QLTE4", `${color} ${size}`);
      assert.equal(line.skuCode, `ADS-2MTXMD79-QLTE4-${hex}-${size}`, `${color} ${size}`);
    }
  }
});

test("Naples tee: Forest is the default and first colour, Navy stays available, and the pictures are the waist-up v7 set", async () => {
  const { default: products } = await import("../public/products.ts");
  const { existsSync } = await import("node:fs");
  const p = products.products.find((x) => x.id === "classic-naples-rabbit-tee")!;
  assert.deepEqual(p.options.color, ["Forest", "Navy"]);
  assert.deepEqual(Object.keys(p.images as Record<string, string[]>), ["Forest", "Navy"]);
  for (const imgs of Object.values(p.images as Record<string, string[]>)) {
    for (const src of imgs) {
      assert.match(src, /-v7\.webp$/);
      assert.ok(existsSync(new URL(`../public${src}`, import.meta.url)), src);
    }
  }
  assert.doesNotMatch(p.description, /\b(full|ball on the ground)\b/i);
});
