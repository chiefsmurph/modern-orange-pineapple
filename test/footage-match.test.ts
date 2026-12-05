// 2026-12-05 "footage match": new colours on the Printful crop tops (Pale Pink, Orchid, Hazy Pink on
// AS Colour 4062), the Alpaca Crop Top, the Pelican / Alpaca / Rabbit racer tanks (Bella+Canvas 1019,
// Pink / Navy / White) and the Sky Rabbit Crop Top (all-over, Printful 1474). Every new variant must
// map to its own Printful sync variant at the right price, and the order path must resolve it
// (ORDER_DRY_RUN: nothing is ever sent to Printful).
import { test } from "node:test";
import assert from "node:assert/strict";
import { getShopProduct, shopProducts } from "../lib/catalog/index.ts";
import { catalogFulfilment } from "../lib/catalog/fulfilment.generated.ts";
import { catalogProductIdFor, variantKey } from "../lib/catalog/select.ts";
import { googleFeedXml } from "../lib/google-feed.ts";
import { buildItem } from "../lib/orders/build-items.ts";
import { handleStripeEvent } from "../lib/orders/process.ts";
import { makeDeps, makeEvent, makeSession, printfulItem, happyResponder, fakeFetch, tmpDir } from "./helpers.ts";

const NEW = ["Pale Pink", "Orchid", "Hazy Pink"];
const SIZES = ["XS", "S", "M", "L", "XL"];

// slug -> [colours that are new on it, price, catalog product id of the new variants, extra option(s)]
const CROPS: { slug: string; extra?: Record<string, string>[]; price: number; catalog: number; colors: string[] }[] = [
  { slug: "pelican-crop-top", extra: [{ style: "classic" }, { style: "beanie" }], price: 33.46, catalog: 636, colors: NEW },
  { slug: "rabbit-crop-top", price: 33.46, catalog: 636, colors: NEW },
  { slug: "star-crop-top", price: 33.46, catalog: 636, colors: NEW },
  { slug: "alpaca-crop-top", price: 33.46, catalog: 636, colors: ["White", "Natural", ...NEW] },
  { slug: "pelican-tank", price: 37.73, catalog: 1635, colors: ["Pink", "Navy", "White"] },
  { slug: "alpaca-tank", price: 37.73, catalog: 1635, colors: ["Pink", "Navy", "White"] },
  { slug: "rabbit-tank", price: 37.73, catalog: 1635, colors: ["Pink", "Navy", "White"] },
];

test("every new variant: on the page, priced, mapped to a distinct Printful sync variant, right blank, cents never round", () => {
  const seen = new Set<number>();
  for (const c of CROPS) {
    const p = getShopProduct(c.slug)!;
    assert.ok(p, c.slug);
    for (const color of c.colors) assert.ok(p.options.color!.includes(color), `${c.slug} ${color}`);
    assert.ok(Object.keys(p.options).length <= 3, `${c.slug}: at most 3 pickers`);
    for (const extra of c.extra ?? [{}])
      for (const color of c.colors)
        for (const size of SIZES) {
          const opts = { ...extra, color, size };
          const v = p.variants.find((x) => Object.entries(opts).every(([k, val]) => x.opts[k] === val));
          assert.ok(v, `${c.slug} ${JSON.stringify(opts)}`);
          assert.equal(v!.price, c.price, `${c.slug} ${JSON.stringify(opts)}`);
          assert.notEqual(Math.round(v!.price * 100) % 100, 0);
          assert.equal(catalogProductIdFor(p, v!.opts) ?? p.printfulCatalogProductId, c.catalog, c.slug);
          const entry = catalogFulfilment[c.slug].variants[variantKey(opts)];
          assert.ok(entry?.syncVariantId > 5_000_000_000, `${c.slug} ${variantKey(opts)}`);
          assert.ok(!seen.has(entry.syncVariantId), `duplicate sync variant ${entry.syncVariantId}`);
          seen.add(entry.syncVariantId);
          const { item } = buildItem(c.slug, opts, 1, {});
          assert.equal(item.unitAmount, Math.round(c.price * 100));
          assert.equal(item.printful?.syncVariantId, entry.syncVariantId);
        }
  }
});

test("Printful sync variant ids and catalog variants of the new colours (checked live against the store on 2026-12-05)", () => {
  const f = catalogFulfilment;
  // AS Colour 4062 catalog variants: Pale Pink 17255-9, Orchid 16104-8, Hazy Pink 17250-4 (XS..XL)
  const base = { "Pale Pink": 17255, Orchid: 16104, "Hazy Pink": 17250 } as Record<string, number>;
  for (const [color, first] of Object.entries(base))
    SIZES.forEach((s, i) => {
      assert.equal(f["rabbit-crop-top"].variants[variantKey({ color, size: s })].catalogVariantId, first + i);
      assert.equal(f["star-crop-top"].variants[variantKey({ color, size: s })].catalogVariantId, first + i);
      assert.equal(f["alpaca-crop-top"].variants[variantKey({ color, size: s })].catalogVariantId, first + i);
      for (const style of ["classic", "beanie"])
        assert.equal(f["pelican-crop-top"].variants[variantKey({ style, color, size: s })].catalogVariantId, first + i);
    });
  // Bella+Canvas 1019: Navy 51617-21, Pink 51623-27, White 51635-39
  const tank = { Navy: 51617, Pink: 51623, White: 51635 } as Record<string, number>;
  for (const slug of ["pelican-tank", "alpaca-tank", "rabbit-tank"])
    for (const [color, first] of Object.entries(tank))
      SIZES.forEach((s, i) => assert.equal(f[slug].variants[variantKey({ color, size: s })].catalogVariantId, first + i, slug));
  // existing Alpaca Crop Top sync variants (store product 487473762)
  assert.equal(f["alpaca-crop-top"].variants["White|XS"].syncVariantId, 5607252496);
  assert.equal(f["alpaca-crop-top"].variants["Natural|XL"].syncVariantId, 5607252507);
});

test("Sky Rabbit Crop Top: one picker (size), $38.73, Printful 1474 sync product 487487075, in the crop-top area (no all-over group)", () => {
  const p = getShopProduct("sky-rabbit-crop-top")!;
  assert.equal(p.title, "Sky Rabbit Crop Top");
  assert.equal(p.group, undefined);
  assert.deepEqual(p.options, { size: SIZES });
  assert.deepEqual(catalogFulfilment["sky-rabbit-crop-top"].variants["XS"], { syncVariantId: 5607311875, catalogVariantId: 46224 });
  assert.deepEqual(catalogFulfilment["sky-rabbit-crop-top"].variants["XL"], { syncVariantId: 5607311882, catalogVariantId: 46228 });
  for (const s of SIZES) assert.equal(buildItem("sky-rabbit-crop-top", { size: s }, 1, {}).item.unitAmount, 3873);
});

test("Alpaca products pay Austin $1.50 an item like the other alpaca products; the beanie Pelican Crop pays Janette in the new colours too", () => {
  for (const slug of ["alpaca-crop-top", "alpaca-tank"]) assert.deepEqual(catalogFulfilment[slug].royalties, [{ artist: "austin", perItem: 1.5 }]);
  const janette = catalogFulfilment["pelican-crop-top"].royalties.find((r) => r.artist === "janette");
  assert.deepEqual(janette?.when, { style: "beanie" });
});

test("the new products are female-cut in the feeds, every variant has an item, and prices read 33.46 / 37.73 / 38.73", () => {
  for (const flavor of ["google", "meta"] as const) {
    const xml = googleFeedXml(shopProducts, new Date("2026-12-05T12:00:00Z"), flavor);
    for (const [slug, n] of [["alpaca-crop-top", 25], ["pelican-tank", 15], ["alpaca-tank", 15], ["rabbit-tank", 15], ["sky-rabbit-crop-top", 5]] as const) {
      const items = xml.split("<item>").filter((i) => i.includes(`<g:item_group_id>${slug}</g:item_group_id>`));
      assert.equal(items.length, n, `${flavor} ${slug}`);
      for (const it of items) assert.match(it, /<g:gender>female<\/g:gender>/, slug);
    }
    assert.match(xml, /<g:price>37\.73 USD<\/g:price>/);
    assert.match(xml, /<g:price>38\.73 USD<\/g:price>/);
    assert.match(xml, /<g:color>Orchid<\/g:color>/);
    assert.match(xml, /<g:color>Navy<\/g:color>/);
  }
});

test("ORDER_DRY_RUN: one new variant per product resolves to its sync variant, nothing sent to Printful", async () => {
  const dir = tmpDir();
  const { fetch, calls } = fakeFetch(happyResponder);
  const deps = makeDeps(dir, fetch, { ORDER_DRY_RUN: "1" });
  const picks: { slug: string; title: string; opts: Record<string, string> }[] = [
    { slug: "pelican-crop-top", title: "Pelican Crop Top", opts: { style: "classic", color: "Pale Pink", size: "M" } },
    { slug: "pelican-crop-top", title: "Pelican Crop Top", opts: { style: "beanie", color: "Orchid", size: "S" } },
    { slug: "rabbit-crop-top", title: "Rabbit Crop Top", opts: { color: "Hazy Pink", size: "L" } },
    { slug: "star-crop-top", title: "Star Crop Top", opts: { color: "Orchid", size: "XL" } },
    { slug: "alpaca-crop-top", title: "Alpaca Crop Top", opts: { color: "Orchid", size: "M" } },
    { slug: "pelican-tank", title: "Pelican Tank", opts: { color: "Pink", size: "M" } },
    { slug: "alpaca-tank", title: "Alpaca Tank", opts: { color: "Navy", size: "S" } },
    { slug: "rabbit-tank", title: "Rabbit Tank", opts: { color: "White", size: "L" } },
    { slug: "sky-rabbit-crop-top", title: "Sky Rabbit Crop Top", opts: { size: "M" } },
  ];
  for (const [i, pick] of picks.entries()) {
    const expectSync = catalogFulfilment[pick.slug].variants[variantKey(pick.opts)].syncVariantId;
    const { item } = buildItem(pick.slug, pick.opts, 1, {});
    assert.equal(item.printful?.syncVariantId, expectSync, pick.slug);
    const session = makeSession(
      [printfulItem({ slug: pick.slug, title: pick.title, opts: pick.opts, unitAmount: item.unitAmount, printful: { syncVariantId: expectSync } })],
      { id: `cs_test_footage_${i}_a1B2c3D4e5F6g7H8i9J0kLmNoPqRsTuVwXyZ0123456789abcdefghijklmnop` }
    );
    assert.equal((await handleStripeEvent(makeEvent(session), deps)).status, 200, pick.slug);
  }
  assert.equal(calls.length, 0);
  const dry = deps.logs.filter((l) => l.startsWith("[orders] DRY-RUN Printful POST"));
  assert.equal(dry.length, picks.length);
  for (const [i, pick] of picks.entries()) {
    const body = JSON.parse(dry[i].slice(dry[i].indexOf("\n") + 1));
    assert.equal(body.items[0].sync_variant_id, catalogFulfilment[pick.slug].variants[variantKey(pick.opts)].syncVariantId, pick.slug);
  }
});
