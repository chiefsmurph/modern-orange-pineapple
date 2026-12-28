// With MOP_NEW_CLASSICS off (the default) the new shirts do not exist: no card, no page option, checkout refuses them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildItem, checkoutBlock } from "../lib/orders/build-items.ts";
import { homeSections, slugOf } from "../lib/home-sections.ts";
import legacy, { liveOptions } from "../public/products.ts";
import { legacyPageProduct } from "../lib/product-page.ts";
import { sitemapPaths } from "../lib/sitemap.ts";

test("flag off: no pineapple, no Navy, checkout refuses both", { skip: process.env.MOP_NEW_CLASSICS === "1" }, () => {
  assert.ok(!homeSections().flatMap((s) => s.cards).some((c) => slugOf(c) === "classic-pineapple-tee" || c.href.includes("Navy")));
  const bolt = legacy.products.find((p) => p.id === "classic-bolt-tee")!;
  assert.deepEqual(liveOptions(bolt).color, ["White", "Red"]);
  assert.deepEqual(legacyPageProduct(bolt)!.options.color, ["White", "Red"]);
  assert.match(bolt.description, /Colors: White, Red\n/);
  assert.throws(() => buildItem("classic-bolt-tee", { color: "Navy", size: "M" }, 1, {}), /invalid color/);
  assert.equal(checkoutBlock("classic-pineapple-tee", { size: "M" })?.status, 404);
  assert.ok(!JSON.stringify(sitemapPaths?.() ?? "").includes("pineapple"));
});
