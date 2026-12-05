// Cyber Week sale (lib/sale.ts): prices, checkout, feeds, banner labels. Every function takes an
// injected "now"; `npm test` also pins MOP_SALE_NOW to a date before the sale so the older
// tests keep passing while the sale is live.
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildItem } from "../lib/orders/build-items.ts";
import { checkoutSessionParams } from "../lib/orders/checkout.ts";
import { googleFeedXml } from "../lib/google-feed.ts";
import { shopProducts, getShopProduct } from "../lib/catalog/index.ts";
import { priceLabel, wasPriceLabel, variantPrice } from "../lib/catalog/select.ts";
import { productShareTitle } from "../lib/share-meta.ts";
import legacy, { getBaseTotalPrice, getTotalPrice } from "../public/products.ts";
import { SALE_RULES, saleActive, saleClockNow, saleLabels, salePriceFor } from "../lib/sale.ts";
import { lineView } from "../lib/bag.ts";
import { feedId } from "../lib/google-feed.ts";
import { catalogCard } from "../lib/shop-cards.ts";

const T = (iso: string) => Date.parse(iso);
const BEFORE = T("2026-11-30T04:59:59Z");
const START = T("2026-11-30T05:00:00Z");
const MONDAY_LAST = T("2026-12-01T07:59:59Z");
const TUE = T("2026-12-01T08:00:00Z");
const LAST = T("2026-12-07T07:59:59Z");
const AFTER = T("2026-12-07T08:00:00Z");

const cents = (n: number) => Math.round(n * 100);

test("window: on at 00:00:00 PST Mon 11/30, off after 23:59:59 PST Sun 12/6", () => {
  assert.equal(saleActive(BEFORE), false);
  assert.equal(saleActive(START), true);
  assert.equal(saleActive(LAST), true);
  assert.equal(saleActive(AFTER), false);
});

test("forced clock: MOP_SALE_NOW (server)", () => {
  assert.equal(saleClockNow({ MOP_SALE_NOW: "2026-12-02T00:00:00Z" }), T("2026-12-02T00:00:00Z"));
  assert.ok(Math.abs(saleClockNow({}) - Date.now()) < 1000);
  assert.ok(Math.abs(saleClockNow({ MOP_SALE_NOW: "garbage" }) - Date.now()) < 1000);
});

test("banner label: Cyber Monday on Mon 11/30 Pacific, Cyber Week from Tue 12/1", () => {
  assert.equal(saleLabels(START).headline, "CYBER MONDAY");
  assert.equal(saleLabels(MONDAY_LAST).headline, "CYBER MONDAY");
  assert.match(saleLabels(START).detail, /\$10 off everything/);
  assert.equal(saleLabels(TUE).headline, "CYBER WEEK SALE");
  assert.equal(saleLabels(LAST).headline, "CYBER WEEK SALE");
  assert.match(saleLabels(TUE).detail, /\$10 off everything, ends Sunday/);
});

const first = (slug: string, size: string) => {
  const p = getShopProduct(slug)!;
  return p.variants.find((v) => v.opts.size === size)!;
};

// The brief's targets: [slug, size, normal, sale]
const TARGETS: [string, string, number, number][] = [
  ["pelican-tee", "M", 34.73, 24.73],
  ["pelican-tee", "2XL", 36.73, 26.73],
  ["pelican-tee", "3XL", 38.73, 28.73],
  ["original-star-tee", "S", 34.73, 24.73],
  ["sky-tee", "M", 44.76, 34.76], // all-over
  ["day-all-over", "L", 44.76, 34.76],
  ["pelican-polo", "M", 41.42, 31.42],
  ["star-snapback", "One size", 33.27, 26.27],
  ["clouds-skater-dress", "M", 54.27, 44.27],
];

test("catalog prices: sale inside the window, byte-identical outside", () => {
  for (const [slug, size, normal, sale] of TARGETS) {
    const p = getShopProduct(slug)!;
    const v = first(slug, size);
    assert.equal(v.price, normal, `${slug} normal`);
    assert.equal(variantPrice(p, v, BEFORE), normal);
    assert.equal(variantPrice(p, v, AFTER), normal);
    assert.equal(variantPrice(p, v, START), sale, `${slug} ${size}`);
    assert.equal(variantPrice(p, v, LAST), sale);
  }
});

test("cost floor: sizes where the target would leave under ~$3 get a higher price with the same cents", () => {
  assert.equal(variantPrice(getShopProduct("pelican-tee")!, first("pelican-tee", "4XL"), START), 31.73);
  assert.equal(variantPrice(getShopProduct("pelican-polo")!, first("pelican-polo", "5XL"), START), 37.42);
  assert.equal(variantPrice(getShopProduct("day-all-over")!, first("day-all-over", "2XL"), START), 36.76);
  assert.equal(variantPrice(getShopProduct("clouds-skater-dress")!, first("clouds-skater-dress", "3XL"), START), 48.27);
  // never a round number, never above the normal price
  for (const [slug, rules] of Object.entries(SALE_RULES))
    for (const r of rules) {
      assert.notEqual(r.sale % 100, 0, slug);
      for (const s of Object.values(r.sizes ?? {})) {
        assert.notEqual(s % 100, 0, slug);
        assert.ok(s < r.base, `${slug} size sale below normal`);
      }
      assert.ok(r.sale < r.base);
    }
});

test("crop tops", () => {
  for (const slug of ["pelican-crop-top", "star-crop-top", "rabbit-crop-top"]) {
    const p = getShopProduct(slug)!;
    for (const v of p.variants) {
      const sale = variantPrice(p, v, START);
      assert.ok(sale < v.price && sale > 0, `${slug} ${JSON.stringify(v.opts)}`);
      assert.equal(variantPrice(p, v, AFTER), v.price);
    }
  }
});

test("every product with a sale rule: every variant is either on sale or unchanged, never higher", () => {
  for (const p of shopProducts) for (const v of p.variants) assert.ok(variantPrice(p, v, TUE) <= v.price, p.slug);
  // each rule's base matches a real variant (no dead rules)
  for (const [slug, rules] of Object.entries(SALE_RULES)) {
    const cat = getShopProduct(slug);
    if (cat) for (const r of rules) assert.ok(cat.variants.some((v) => cents(v.price) === r.base), `${slug} ${r.base}`);
  }
});

test("labels, was-price, bag, card, link preview", () => {
  const pelican = getShopProduct("pelican-tee")!;
  assert.equal(priceLabel(pelican, {}, BEFORE), "From $34.73");
  assert.equal(priceLabel(pelican, {}, START), "From $24.73");
  assert.equal(wasPriceLabel(pelican, {}, START), "From $34.73");
  assert.equal(wasPriceLabel(pelican, {}, BEFORE), undefined);
  assert.equal(wasPriceLabel(pelican, {}, AFTER), undefined);
  assert.equal(productShareTitle(pelican), `Pelican Tee · from $34.73`); // real clock: before the sale
  // the bag line
  const v = first("pelican-tee", "M");
  const id = feedId("pelican-tee", v.opts);
  const line = lineView({ id, qty: 1 })!;
  assert.equal(line.unitPrice, 34.73); // clock is before the sale (MOP_SALE_NOW pinned by npm test)
  assert.equal(line.wasPrice, undefined);
  assert.equal(catalogCard(pelican).wasPrice, undefined);
});

test("legacy Yoycol products: getTotalPrice", () => {
  const shorts = legacy.products.find((p) => p.id === "blue-sky-cotton-shorts")!;
  assert.equal(getBaseTotalPrice(shorts, "M"), 44.43);
  assert.equal(getTotalPrice(shorts, "M", BEFORE), 44.43);
  assert.equal(getTotalPrice(shorts, "M", START), 34.43);
  assert.equal(getTotalPrice(shorts, "4XL", START), 36.43);
  assert.equal(getTotalPrice(shorts, "5XL", START), 38.43);
  assert.equal(getTotalPrice(shorts, "5XL", AFTER), 48.43);
  for (const id of ["supersize-alpaca-tee", "curious-otter-allover-tee"]) {
    const p = legacy.products.find((x) => x.id === id)!;
    assert.equal(getTotalPrice(p, "M", START), 34.76);
    assert.equal(getTotalPrice(p, "M", AFTER), 44.76);
  }
});

test("checkout charges exactly the shown sale price inside the window, the normal price outside", () => {
  const charged = (slug: string, opts: Record<string, string>, now: number) =>
    checkoutSessionParams(buildItem(slug, opts, 1, {}, { now })).line_items![0].price_data!.unit_amount;
  for (const [slug, size, normal, sale] of TARGETS) {
    const opts = first(slug, size).opts;
    assert.equal(charged(slug, opts, START), cents(sale), `${slug} in window`);
    assert.equal(charged(slug, opts, LAST), cents(sale));
    assert.equal(charged(slug, opts, BEFORE), cents(normal), `${slug} before`);
    assert.equal(charged(slug, opts, AFTER), cents(normal), `${slug} after`);
  }
  // 2 sizes with a cost-floor price are charged that price
  assert.equal(charged("pelican-tee", first("pelican-tee", "4XL").opts, START), 3173);
  // a legacy Yoycol product
  assert.equal(charged("blue-sky-cotton-shorts", { size: "M" }, START), 3443);
  assert.equal(charged("blue-sky-cotton-shorts", { size: "M" }, AFTER), 4443);
  assert.equal(charged("supersize-alpaca-tee", { color: "White", back: "Logo", size: "M" }, START), 3476);
  assert.equal(charged("curious-otter-allover-tee", { size: "M" }, TUE), 3476);
  // the shown price and the charged price are the same number for every variant
  for (const p of shopProducts)
    for (const v of p.variants) assert.equal(buildItem(p.slug, v.opts, 1, {}, { now: START }).item.unitAmount, cents(variantPrice(p, v, START)), p.slug);
});

test("feeds: g:price never changes; g:sale_price + effective date only inside the window", () => {
  for (const flavor of ["google", "meta"] as const) {
    const before = googleFeedXml(shopProducts, new Date(BEFORE), flavor);
    const after = googleFeedXml(shopProducts, new Date(AFTER), flavor);
    const during = googleFeedXml(shopProducts, new Date(TUE), flavor);
    assert.ok(!before.includes("sale_price"));
    assert.ok(!after.includes("sale_price"));
    assert.ok(during.includes("<g:sale_price>24.73 USD</g:sale_price>"));
    assert.ok(during.includes("<g:sale_price_effective_date>2026-11-29T21:00-0800/2026-12-06T23:59-0800</g:sale_price_effective_date>"));
    // stripping the sale lines and the build date gives exactly the normal feed
    const strip = (x: string) =>
      x.replace(/\n\s*<g:sale_price(_effective_date)?>[^\n]*<\/g:sale_price(_effective_date)?>/g, "").replace(/<lastBuildDate>[^\n]*\n/, "");
    assert.equal(strip(during), strip(before));
    assert.equal(strip(after), strip(before));
  }
  // legacy items (shorts) carry the sale too
  const during = googleFeedXml(shopProducts, new Date(START));
  assert.ok(during.includes("<g:price>44.43 USD</g:price>"));
  assert.ok(during.includes("<g:sale_price>34.43 USD</g:sale_price>"));
});
