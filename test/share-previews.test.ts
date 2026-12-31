// Every buyable product has its own 1200x630 link preview (never the home image), every place page
// has an image of a product sold there, and product pages carry schema.org Product data with the live price.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import legacy from "../public/products.ts";
import { shopProducts } from "../lib/catalog/index.ts";
import { legacyPageProduct } from "../lib/product-page.ts";
import { places } from "../lib/places.ts";
import { shareImages } from "../lib/share-images.generated.ts";
import { placeShareImages, placesIndexShareImage, productShareImage, productShareMeta, legacyShareMetaFor, SITE_URL } from "../lib/share-meta.ts";
import { jsonLdScript, productJsonLd } from "../lib/structured-data.ts";
import { priceRange } from "../lib/catalog/select.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const buyableLegacy = legacy.products.filter((p) => !p.retired && !p.comingSoon && !p.superseded);

async function assertShareFile(src: string | undefined, label: string) {
  assert.ok(src, `${label}: no share image`);
  assert.notEqual(src, shareImages.home, `${label}: falls back to the home image`);
  const file = path.join(ROOT, "public", src!);
  assert.ok(existsSync(file), `${label}: ${file} missing`);
  const m = await sharp(file).metadata();
  assert.equal(m.format, "jpeg", label);
  assert.equal(m.width, 1200, label);
  assert.equal(m.height, 630, label);
  assert.ok(readFileSync(file).length < 300_000, `${label}: too heavy`);
}

test("every buyable product (catalog and hand-written) has its own existing 1200x630 share image", async () => {
  for (const p of shopProducts) await assertShareFile(productShareImage(p.slug), p.slug);
  for (const p of buyableLegacy) await assertShareFile(productShareImage(p.id), p.id);
});

test("a hand-written product's page metadata uses that image, with and without a text choice", () => {
  for (const p of buyableLegacy) {
    const m = legacyShareMetaFor(p, p.options.text?.[0], "d");
    const og = m.openGraph as Record<string, any>;
    assert.notEqual(og.images[0].url, `${SITE_URL}${shareImages.home}`, p.id);
    assert.deepEqual((m.twitter as any).images, [og.images[0].url]);
  }
  const og = productShareMeta(shopProducts[0]).openGraph as Record<string, any>;
  assert.equal(og.images[0].url, `${SITE_URL}${productShareImage(shopProducts[0].slug)}`);
});

test("every place page and /places has its own image, from a product sold on that page, never another town's", async () => {
  await assertShareFile(placesIndexShareImage, "/places");
  const townOf: Record<string, string[]> = {
    oceanside: ["oceanside"], carlsbad: ["carlsbad"], "los-angeles": ["los-angeles"], "palm-springs": ["palm-springs"],
    "la-jolla": ["la-jolla"], "joshua-tree": ["joshua-tree"], "morro-bay": ["morro-bay"], naples: ["naples"], "florida-gulf-coast": ["coast"],
  };
  for (const c of places) {
    const img = placeShareImages[c.slug];
    await assertShareFile(img, c.slug);
    // the image's file name names its town or product, and it must be one of this place's own items
    const hrefs = c.items.map((i) => (i.href ?? "").replace(/^\//, "").split("?")[0]);
    const base = path.basename(img).replace(/\.[0-9a-f]{8}\.jpg$|(--[a-z-]+)?(-\d+)?\.jpg$/, "");
    assert.ok(hrefs.includes(base) || townOf[c.slug]?.some((t) => base.includes(t)) || img === shareImages["coast-tee"], `${c.slug}: ${img} is not one of its items`);
    for (const other of Object.keys(townOf)) {
      if (other === c.slug) continue;
      for (const t of townOf[other]) if (t !== "coast") assert.ok(!path.basename(img).includes(t) || townOf[c.slug].some((x) => path.basename(img).includes(x)), `${c.slug} shows ${other}`);
    }
  }
});

const pageProducts = [
  ...shopProducts,
  ...buyableLegacy.map((p) => legacyPageProduct(p)).filter((p): p is NonNullable<typeof p> => !!p && !shopProducts.some((s) => s.slug === p.slug)),
];

test("product JSON-LD: Product with brand, absolute images, USD offer at the live price, InStock", () => {
  for (const p of pageProducts) {
    const ld: any = productJsonLd(p)!;
    assert.equal(ld["@type"], "Product", p.slug);
    assert.equal(ld.name, p.title);
    assert.equal(ld.brand.name, "MOP Clothing");
    assert.ok(ld.image.length >= 1 && ld.image.every((u: string) => u.startsWith(`${SITE_URL}/`)), p.slug);
    assert.ok(ld.description.length > 5 && !ld.description.includes("\n"), p.slug);
    const r = priceRange(p)!;
    assert.equal(ld.offers.priceCurrency, "USD");
    assert.equal(ld.offers.availability, "https://schema.org/InStock");
    assert.equal(ld.offers.url, `${SITE_URL}/${p.slug}`);
    if (r.min === r.max) assert.equal(ld.offers.price, r.min.toFixed(2), p.slug);
    else {
      assert.equal(ld.offers["@type"], "AggregateOffer");
      assert.equal(ld.offers.lowPrice, r.min.toFixed(2));
      assert.equal(ld.offers.highPrice, r.max.toFixed(2));
    }
    for (const k of ["aggregateRating", "review", "gtin", "gtin13", "sku"]) assert.ok(!(k in ld), `${p.slug} has ${k}`);
  }
});

test("JSON-LD script text never contains a raw '<'", () => {
  const s = jsonLdScript({ name: "</script><b>" });
  assert.ok(!s.includes("<"));
  assert.deepEqual(JSON.parse(s), { name: "</script><b>" });
});
