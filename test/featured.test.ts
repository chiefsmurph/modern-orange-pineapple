// The first cards on the home grid (lib/catalog/copy.ts `featured`, lib/shop-cards.ts).
// Until 10/16 they were a "Featured" section above the grid; now they're its top.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { featured } from "../lib/catalog/copy.ts";
import { getShopProduct } from "../lib/catalog/index.ts";
import { featuredCardImages } from "../lib/catalog/featured.generated.ts";
import { featuredCards, homeCards, restCards, shopCards } from "../lib/shop-cards.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const slugOf = (href: string) => href.split("?")[0].slice(1);

test("the home grid opens with Supersize Alpaca, then Day, Sky, Pelican, then the shorts, Dusk (John 11/08; Alpaca and Rabbit retired 12/05)", () => {
  assert.deepEqual(homeCards().slice(0, 6).map((c) => slugOf(c.href)), [
    "supersize-alpaca-tee",
    "day-all-over",
    "sky-tee",
    "pelican-tee",
    "blue-sky-cotton-shorts",
    "dusk-all-over",
  ]);
  // the picks John chose on 10/13 travel with each card, at the 10/20 prices ($35 tees, $45 all-overs, $45 shorts),
  // Supersize Alpaca at the same displayed $44.76 as the other all-overs (John, approved launch 11/08)
  assert.deepEqual(
    featuredCards().map((c) => [c.href, c.price]),
    [
      ["/supersize-alpaca-tee", "$44.76"],
      ["/day-all-over?style=beanie", "$44.76"],
      ["/sky-tee?sky=orbital-sunset", "$44.76"],
      ["/pelican-tee?version=large&style=beanie", "From $34.73"],
      ["/blue-sky-cotton-shorts", "From $44.43"],
      ["/dusk-all-over", "$44.76"],
    ]
  );
});

test("the Sky Tee (3rd card) keeps its row of skies", () => {
  const sky = homeCards()[2];
  assert.equal(sky.title, "Sky Tee");
  assert.equal(sky.swatches?.length, getShopProduct("sky-tee")!.options.sky.length);
  assert.ok(sky.swatches!.length > 1);
  for (const s of sky.swatches!) assert.ok(existsSync(path.join(ROOT, "public", s.src)), s.src);
  // phones show them too (two compact cards per row): small enough for one row
  const css = readFileSync(path.join(ROOT, "components/ProductCard.module.css"), "utf8");
  const phone = css.slice(css.indexOf("@media (max-width: 768px)"));
  assert.doesNotMatch(phone, /\.swatches\s*[,{][^}]*display:\s*none/);
  assert.match(phone, /\.swatch \{[^}]*width: 12px/);
});

test("the shorts are the usual Yoycol card: their own photo, free shipping, the honest 3–4 week delivery", () => {
  const shorts = featuredCards().find((c) => c.href === "/blue-sky-cotton-shorts")!;
  assert.equal(shorts.title, "Blue Sky Cotton Shorts");
  assert.ok(shorts.freeShipping);
  assert.match(shorts.delivery, /3–4 weeks/);
  assert.ok(existsSync(path.join(ROOT, "public", shorts.image)), shorts.image);
  assert.deepEqual(shorts, shopCards().find((c) => c.href === "/blue-sky-cotton-shorts"));
});

test("Featured photos: no model twice in a row — pelican on the women's model, Sky Tee flat", async () => {
  const cards = featuredCards();
  const pel = cards.find((c) => c.href.startsWith("/pelican-tee"))!;
  assert.match(pel.image, /^\/images\/featured\/pelican-tee\.[0-9a-f]{8}\.webp$/);
  assert.match(cards.find((c) => c.href.startsWith("/sky-tee"))!.image, /\/sky-tee\/orbital-sunset-flat\.[0-9a-f]{8}\.webp$/);
  assert.match(cards.find((c) => c.href.startsWith("/day-all-over"))!.image, /\/day-all-over\/beanie-model\..*-card\.webp$/);
  for (const c of cards) {
    const file = path.join(ROOT, "public", c.image);
    assert.ok(existsSync(file), c.image);
  }
  const m = await sharp(path.join(ROOT, "public", pel.image)).metadata();
  assert.equal(m.width, 900);
  assert.equal(m.height, 900);
  // the generated list covers exactly the featured products made from the catalog (not the older shorts)
  assert.deepEqual(Object.keys(featuredCardImages), featured.items.map((f) => f.slug).filter((s) => getShopProduct(s)));
});

test("after the first six: everything else, in the usual order, no repeats; Night and Gold Stripes are still there", () => {
  const featuredPaths = featuredCards().map((c) => c.href.split("?")[0]);
  const rest = restCards().map((c) => c.href);
  for (const p of featuredPaths) assert.ok(!rest.includes(p), p);
  assert.ok(rest.includes("/night-all-over"));
  assert.ok(rest.includes("/gold-stripes"));
  assert.equal(rest.length + featuredPaths.length, shopCards().length);
  // same order as before for the rest
  assert.deepEqual(rest, shopCards().map((c) => c.href).filter((h) => !featuredPaths.includes(h)));
  assert.deepEqual(homeCards().map((c) => c.href), [...featuredCards(), ...restCards()].map((c) => c.href));
  // the Bolt Classic lives in the Classic Tees row only: once on the page, never in the main grid
  assert.ok(!homeCards().some((c) => slugOf(c.href) === "classic-bolt-tee"));
  assert.equal(new Set(homeCards().map((c) => slugOf(c.href))).size, homeCards().length);
});

test("the home page is one grid: no separate Featured heading, the first card loads first", () => {
  const src = readFileSync(path.join(ROOT, "app/HomePage.tsx"), "utf8");
  assert.match(src, /homeCards\(\)\.map\(\(card, index\)/);
  assert.match(src, /priority=\{index === 0\}/);
  assert.doesNotMatch(src, /featuredCards\(\)|restCards\(\)/);
  assert.doesNotMatch(src, /featured\.title|id="featured"/);
  assert.doesNotMatch(src, /groupSections/);
});

test("the Star Crop Top leads with the sitting photo (card, page and checkout), not the Pelican Crop Top's standing pose (John 10/16); White leads with John's real hanger photo (12/05)", () => {
  const star = getShopProduct("star-crop-top")!;
  for (const set of star.images) {
    const real = (set.when as { color?: string }).color === "White" ? 1 : 0;
    if (real) {
      assert.match(set.images[0], /\/white-real-front\.[0-9a-f]{8}\.webp$/);
      assert.match(set.checkout ?? "", /\/white-real-front\.[0-9a-f]{8}-checkout\.jpg$/);
    } else assert.match(set.checkout ?? "", /-model-womens-lifestyle-2\.[0-9a-f]{8}-checkout\.jpg$/);
    assert.match(set.images[real], /-model-womens-lifestyle-2\.[0-9a-f]{8}\.webp$/, JSON.stringify(set.when));
    assert.match(set.images[real + 1], /-model-womens-3\.[0-9a-f]{8}\.webp$/);
    assert.match(set.images[real + 2], /-flat\.[0-9a-f]{8}\.webp$/);
    assert.ok(existsSync(path.join(ROOT, "public", set.checkout!)), set.checkout);
  }
  const cards = homeCards();
  const starCard = cards.find((c) => c.href === "/star-crop-top")!;
  const pelicanCard = cards.find((c) => c.href === "/pelican-crop-top")!;
  // a seated full-body photo isn't cropped head-to-hips: the card is the photo itself
  assert.equal(star.card, undefined);
  assert.equal(starCard.image, "/images/catalog/star-crop-top/white-real-front.169dcfca.webp");
  assert.match(pelicanCard.image, /-model-womens-3\./);
});
