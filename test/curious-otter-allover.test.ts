// Curious Otter All-Over Tee (John 11/19): a Yoycol product, never sent to Printful.
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildItem } from "../lib/orders/build-items.ts";
import legacy from "../public/products.ts";
import { legacyPageProduct } from "../lib/product-page.ts";
import { creditText, getDesign } from "../lib/artists.ts";

test("the otter tee orders from Yoycol (design QL5SJ, one size up) at the all-over price", () => {
  const { item, shippingCents } = buildItem("curious-otter-allover-tee", { size: "L" }, 1, {});
  assert.equal(item.supplier, "yoycol");
  assert.deepEqual(item.yoycol, { designCode: "QL5SJ", skuCode: "ADS-3MTXVYM32-00000-FFFFFF-XL" }, "customer L ships as XL: this blank runs small");
  assert.match(item.manual!, /customer picked L, ordered Yoycol XL/);
  assert.equal(item.opts.size, "L");
  assert.equal(item.unitAmount + shippingCents, 4476);
});

test("the otter tee page describes the new back and no longer the Morro Rock badge", () => {
  const p = legacy.products.find((x) => x.id === "curious-otter-allover-tee")!;
  assert.equal(p.title, "Curious Otter All-Over Tee");
  assert.doesNotMatch(p.title + p.description, /Morro Bay/);
  assert.doesNotMatch(p.description + creditText(getDesign(p.design as never)!), /Morro Rock|bunny|Vanessa/);
});

test("the page's credit lines carry the otter photo's credit unaltered", () => {
  const p = legacy.products.find((x) => x.id === "curious-otter-allover-tee")!;
  const lines = legacyPageProduct(p)!.credits.flatMap((c) => c.lines);
  assert.ok(lines.includes("Otter photo: \"Sea Otter Surprise\" by Erin Strand / USFWS (public domain)"));
});
