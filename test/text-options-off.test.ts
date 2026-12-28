// The Shooting Star is a preview product: with its switch off (the default) it is not in the sitemap, the home
// page, the Places pages, the feeds or the like button, its checkout is refused, and the UFO page and its
// Palm Springs text (safe without the new page) work as usual.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import products, { isLiveProduct } from "../public/products.ts";
import { buildItem, checkoutBlock } from "../lib/orders/build-items.ts";
import { sitemapPaths } from "../lib/sitemap.ts";
import { classicCards, homeCards } from "../lib/shop-cards.ts";
import { getPlace } from "../lib/places.ts";
import { googleFeedXml } from "../lib/google-feed.ts";
import { shopProducts } from "../lib/catalog/index.ts";
import { feedIndex } from "../lib/orders/meta-checkout.ts";
import { isPreviewLive } from "../lib/preview-flags.ts";

const STAR = "classic-shooting-star-tee";
// these describe the switch-off state, so they are skipped when the whole suite runs with it on
const skip = process.env.MOP_SHOOTING_STAR === "1" ? "MOP_SHOOTING_STAR is on" : false;
const star = products.products.find((p) => p.id === STAR)!;

test("the switch is off unless the variable is exactly 1", { skip }, () => {
  assert.equal(process.env.MOP_SHOOTING_STAR, undefined, "off in this test process");
  assert.equal(isLiveProduct(star), false);
  assert.equal(isPreviewLive("shooting-star", { MOP_SHOOTING_STAR: "1" }), true);
  for (const v of ["", "0", "true", "yes", "on", " 1"]) assert.equal(isPreviewLive("shooting-star", { MOP_SHOOTING_STAR: v }), false, v);
  assert.equal(isPreviewLive(undefined, {}), true);
});

test("hidden: not in the sitemap, home page, Places pages, feeds, Meta carts; checkout refused", { skip }, () => {
  assert.ok(!sitemapPaths().includes(`/${STAR}`));
  assert.ok(!homeCards().some((c) => c.href.includes(STAR)));
  assert.ok(!classicCards().some((c) => c.href.includes(STAR)));
  assert.equal(getPlace("joshua-tree")!.items.some((i) => i.id === "jt-shooting-star"), false);
  assert.ok(!googleFeedXml(shopProducts).includes(STAR));
  assert.ok(!Array.from(feedIndex().values()).some((v) => v.slug === STAR));
  assert.deepEqual(checkoutBlock(STAR), { status: 404, error: "not found" });
  // an order already paid (webhook) is not affected by the switch
  assert.equal(buildItem(STAR, { text: "Los Angeles", size: "M" }, 1, {}).item.yoycol!.designCode, "QKTPM");
});

test("the UFO Desert Visitors page, with its Palm Springs text, is live with the switch off, and Palm Springs links to it", () => {
  assert.equal(checkoutBlock("classic-ufo-desert-alpaca-tee"), null);
  assert.ok(sitemapPaths().includes("/classic-ufo-desert-alpaca-tee"));
  assert.equal(getPlace("palm-springs")!.items.find((i) => i.id === "ps-desert-visitors")!.href, "/classic-ufo-desert-alpaca-tee?text=palm-springs");
  assert.ok(googleFeedXml(shopProducts).includes("classic-ufo-desert-alpaca-tee-palm-springs-m"));
});

test("the page and the like button honour the switch (source check: they run in Next, not in node:test)", () => {
  const root = path.resolve(import.meta.dirname, "..");
  const page = readFileSync(path.join(root, "app/[productId]/page.tsx"), "utf8");
  assert.match(page, /if \(isHidden\(product\)\) notFound\(\);/);
  assert.match(readFileSync(path.join(root, "app/api/likes/route.ts"), "utf8"), /isLiveProduct\(x\)/);
});
