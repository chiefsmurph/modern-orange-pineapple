// iPhone cases (John 12/27): three Yoycol TPU cases, each with a model picker.
import { test } from "node:test";
import assert from "node:assert/strict";
import legacy, { deliveryKey, getTotalPrice } from "../public/products.ts";
import { buildItem, CheckoutError } from "../lib/orders/build-items.ts";
import { PHONE_CASE_TEMPLATES, PHONE_MODELS, PHONE_MODEL_SKU_SIZE, PHONE_SERIES_SPU, phoneCaseYoycol } from "../lib/orders/yoycol-config.ts";
import { royaltyRows } from "../lib/orders/royalties.ts";
import { googleFeedXml } from "../lib/google-feed.ts";
import { shopProducts } from "../lib/catalog/index.ts";
import { normalizeSelection } from "../lib/catalog/select.ts";
import { legacyPageProduct } from "../lib/product-page.ts";

const SLUGS = ["sea-lion-phone-case", "pelican-clouds-phone-case", "rabbit-phone-case", "sea-otter-phone-case"];
const find = (slug: string) => legacy.products.find((p) => p.id === slug)!;

test("the cases: title, all 16 models, price, free shipping, copy rules", () => {
  assert.deepEqual(SLUGS.map((s) => find(s).title), ["Sea Lion Phone Case", "Pelican Clouds Phone Case", "Rabbit Phone Case", "Sea Otter Phone Case"]);
  for (const slug of SLUGS) {
    const p = find(slug);
    assert.deepEqual(p.options.model, Object.keys(PHONE_MODELS));
    assert.equal(p.options.model!.length, 16);
    assert.equal(p.price, 24.67);
    assert.equal(getTotalPrice(p, undefined, 0), 24.67);
    assert.equal(p.price.toFixed(2).endsWith("0"), false, "prices never end in 0");
    assert.equal(p.freeShippingMode, true);
    assert.equal(p.shipping.cost, 0);
    assert.match(p.description, /Fits iPhone 14 to 17 only \(no Android yet\)/);
    assert.match(p.description, /Clear slim TPU/);
    assert.match(p.description, /glossy back print/);
    assert.doesNotMatch(p.title + p.description, /[—]/);
    assert.equal(deliveryKey(p), "yoycol-case");
    assert.ok(legacyPageProduct(p), "renders on the catalog page layout");
  }
});

test("templates: one per design and iPhone series", () => {
  assert.deepEqual(PHONE_CASE_TEMPLATES["pelican-clouds-phone-case"], { "14-15": "QKS49", "16": "QKS4K", "17": "QKS4C" });
  assert.deepEqual(PHONE_CASE_TEMPLATES["sea-lion-phone-case"], { "14-15": "QL4NG", "16": "QKS7S", "17": "QL4NE" });
  assert.deepEqual(PHONE_CASE_TEMPLATES["rabbit-phone-case"], { "14-15": "QL4NL", "16": "QKS81", "17": "QL4NK" });
  assert.deepEqual(PHONE_CASE_TEMPLATES["sea-otter-phone-case"], { "14-15": "QL4QZ", "16": "QL4QU", "17": "QL4QW" });
  assert.deepEqual(PHONE_SERIES_SPU, { "14-15": "2ACPPG23", "16": "2ACPPG37", "17": "2ACPPG35" });
});

test("iPhone 16 orders the right template and SKU", () => {
  for (const [slug, code] of [["sea-lion-phone-case", "QKS7S"], ["pelican-clouds-phone-case", "QKS4K"], ["rabbit-phone-case", "QKS81"], ["sea-otter-phone-case", "QL4QU"]]) {
    const { item, shippingCents } = buildItem(slug, { model: "iPhone 16" }, 1, {});
    assert.equal(item.supplier, "yoycol");
    assert.deepEqual(item.yoycol, { designCode: code, skuCode: "ADS-2ACPPG37-00000-FFFFFF-iPhone 16" });
    assert.equal(item.unitAmount + shippingCents, 2467);
    assert.equal(item.opts.model, "iPhone 16");
  }
});

test("design code can be overridden by env (swap a reworked template without a deploy)", () => {
  const y = phoneCaseYoycol("rabbit-phone-case", "iPhone 16", { YOYCOL_DESIGN_CODES: "rabbit-phone-case:16=NEW99" });
  assert.equal(y?.designCode, "NEW99");
});

test("an unknown model is refused, and a model with no confirmed SKU label is never sold", () => {
  assert.throws(() => buildItem("sea-lion-phone-case", { model: "iPhone 12" }, 1, {}), /invalid model/);
  PHONE_MODEL_SKU_SIZE["iPhone 17 Pro"] = null;
  try {
    assert.throws(() => buildItem("sea-lion-phone-case", { model: "iPhone 17 Pro" }, 1, {}), (e) => e instanceof CheckoutError && e.status === 500);
  } finally {
    PHONE_MODEL_SKU_SIZE["iPhone 17 Pro"] = "iPhone 17 Pro";
  }
});

test("royalty: pelican case pays JCM $1.50; sea lion and rabbit pay nothing", () => {
  const rows = (slug: string) => {
    const { item } = buildItem(slug, { model: "iPhone 16" }, 2, {});
    return royaltyRows({ items: [item], session_id: "cs", order_ref: "mop-x", livemode: false } as never, "2026-12-27T00:00:00Z", {});
  };
  const pel = rows("pelican-clouds-phone-case");
  assert.equal(pel.length, 1);
  assert.equal(pel[0].artist, "jcm");
  assert.equal(pel[0].amount, 3);
  assert.equal(rows("sea-lion-phone-case").length, 0);
  assert.equal(rows("rabbit-phone-case").length, 0);
});

test("feeds: every orderable model is listed with iPhone in the title, no apparel fields", () => {
  for (const flavor of ["google", "meta"] as const) {
    const xml = googleFeedXml(shopProducts, new Date("2026-12-27T20:00:00Z"), flavor);
    for (const slug of SLUGS) {
      const items = xml.split("<item>").slice(1).filter((i) => i.includes(`<g:item_group_id>${slug}</g:item_group_id>`));
      assert.equal(items.length, Object.values(PHONE_MODEL_SKU_SIZE).filter(Boolean).length, `${slug} ${flavor}`);
      assert.ok(items.length >= 1);
      for (const it of items) {
        assert.match(it, /<g:title>[^<]*Phone Case - iPhone 1[4-7][^<]*<\/g:title>/);
        assert.match(it, /<g:price>24\.67 USD<\/g:price>/);
        assert.match(it, /Mobile Phone Cases/);
        assert.doesNotMatch(it, /<g:(gender|age_group|size)>/);
        assert.match(it, new RegExp(`images/${slug}/checkout\\.jpg`));
      }
    }
  }
});

// written out from Yoycol's own variant list (Open API, 12/28), not read from the config under test
test("every model orders its exact Yoycol SKU", () => {
  const sku = (model: string) => buildItem("rabbit-phone-case", { model }, 1, {}).item.yoycol;
  assert.deepEqual(sku("iPhone 14"), { designCode: "QL4NL", skuCode: "ADS-2ACPPG23-00000-FFFFFF-14" });
  assert.deepEqual(sku("iPhone 15 Pro Max"), { designCode: "QL4NL", skuCode: "ADS-2ACPPG23-00000-FFFFFF-15 Pro Max" });
  assert.deepEqual(sku("iPhone 16 Plus"), { designCode: "QKS81", skuCode: "ADS-2ACPPG37-00000-FFFFFF-iPhone 16 Plus" });
  assert.deepEqual(sku("iPhone 17 Air"), { designCode: "QL4NK", skuCode: "ADS-2ACPPG35-00000-FFFFFF-iPhone 17 Air" });
  const missing = Object.keys(PHONE_MODELS).filter((m) => !PHONE_MODEL_SKU_SIZE[m]);
  assert.deepEqual(missing, [], `Yoycol SKU labels still unknown for: ${missing.join(", ")}`);
});

test("no iPhone is picked for the visitor, and checkout refuses a case without one", () => {
  const p = legacyPageProduct(find("rabbit-phone-case"))!;
  assert.equal(normalizeSelection(p).model, undefined);
  assert.equal(normalizeSelection(p, { model: "iPhone 17 Air" }).model, "iPhone 17 Air");
  assert.throws(() => buildItem("rabbit-phone-case", {}, 1, {}), /invalid model/);
});
