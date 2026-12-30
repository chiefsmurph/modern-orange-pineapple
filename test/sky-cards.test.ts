// The Sky Tee shows as one card per sky in More All-Overs (John 12/29).
import { test } from "node:test";
import assert from "node:assert/strict";
import { getShopProduct } from "../lib/catalog/index.ts";
import { homeSections, slugOf } from "../lib/home-sections.ts";
import { shopCards } from "../lib/shop-cards.ts";

const product = getShopProduct("sky-tee");

test("More All-Overs shows one card per sky, each linking to its own sky", { skip: !product }, () => {
  const section = homeSections().find((s) => s.id === "more-all-overs")!;
  const cards = section.cards.filter((c) => slugOf(c) === "sky-tee");
  const skies = product!.options.sky;
  assert.equal(cards.length, skies.length);
  assert.deepEqual(cards.map((c) => c.href).sort(), skies.map((s) => `/sky-tee?sky=${s}`).sort());
  assert.match(cards[0].title, /^Milky Way/);
  assert.equal(new Set(cards.map((c) => c.image)).size, skies.length);
  assert.equal(new Set(cards.map((c) => c.title)).size, skies.length);
  const base = shopCards().find((c) => c.href === "/sky-tee")!;
  for (const c of cards) {
    assert.match(c.title, / Sky Tee$/);
    assert.ok(!c.title.includes("—"));
    assert.equal(c.swatches, undefined);
    assert.equal(c.price, base.price);
    assert.equal(c.delivery, base.delivery);
  }
});

test("the product card itself is unchanged (feed and sitemap use it)", { skip: !product }, () => {
  assert.equal(shopCards().filter((c) => c.href === "/sky-tee").length, 1);
});
