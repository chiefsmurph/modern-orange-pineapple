// "Text" choice on one product page (city versions), from the picked option all the way to the exact Yoycol SKU.
// The Shooting Star page is a preview product (previewFlag), so this file turns its switch on; the file
// text-options-off.test.ts checks the same product is invisible and unbuyable with the switch off.
import "./flag-shooting-star-on.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { existsSync } from "node:fs";
import products, { colorForText, getProductImages, isLiveProduct, legacyVariantCombos } from "../public/products.ts";
import { buildItem, checkoutBlock, CheckoutError, itemSummary } from "../lib/orders/build-items.ts";
import { yoycolForText, yoycolTextProducts, yoycolProducts, yoycolSku } from "../lib/orders/yoycol-config.ts";
import { cartSessionParams } from "../lib/orders/checkout.ts";
import { itemsFromSessionMetadata, lineItemMetadata } from "../lib/orders/metadata.ts";
import { itemsFromLineItems } from "../lib/orders/session.ts";
import { handleStripeEvent } from "../lib/orders/process.ts";
import { royaltyRows } from "../lib/orders/royalties.ts";
import { orderEmail } from "../lib/orders/notify.ts";
import { confirmationInput } from "../lib/orders/confirmation.ts";
import { confirmationEmail } from "../lib/orders/confirmation-email.ts";
import { parseItemName, imageFor } from "../lib/orders/item-display.ts";
import { legacyPageProduct } from "../lib/product-page.ts";
import { imagesFor, normalizeSelection, creditLinesFor, findVariant } from "../lib/catalog/select.ts";
import { feedId, googleFeedXml } from "../lib/google-feed.ts";
import { shopProducts } from "../lib/catalog/index.ts";
import { feedIndex } from "../lib/orders/meta-checkout.ts";
import { sitemapPaths } from "../lib/sitemap.ts";
import { classicCards, homeCards } from "../lib/shop-cards.ts";
import { legacyShareMetaFor } from "../lib/share-meta.ts";
import { getPlace } from "../lib/places.ts";
import { fakeFetch, happyResponder, makeDeps, makeEvent, makeSession, tmpDir } from "./helpers.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const SIZES = ["S", "M", "L", "XL", "2XL"];
const STAR = "classic-shooting-star-tee";
const UFO = "classic-ufo-desert-alpaca-tee";
const OTTER = "curious-otter-allover-tee";
const get = (slug: string) => products.products.find((p) => p.id === slug)!;

// slug, text, colour, template, colour hex: the whole table, written out (not read from the config under test).
// Navy 222953, Black 000000, Natural E8E7E0 are Yoycol's own valueRgb for SPU 2MTXMD79.
const TABLE: [string, string, string | undefined, string, string][] = [
  [STAR, "No text", "Navy", "QKW76", "222953"],
  [STAR, "Los Angeles", "Black", "QKTPM", "000000"],
  [STAR, "Joshua Tree", "Black", "QKTPP", "000000"],
  [UFO, "No city", undefined, "Q9824", "B3C6E7"],
  [UFO, "Palm Springs", undefined, "QL4V5", "F2B150"],
];

test("every text x size of every text product orders the exact Yoycol template and SKU", () => {
  for (const [slug, text, color, code, hex] of TABLE) {
    for (const size of SIZES) {
      const { item } = buildItem(slug, { text, size }, 1, {});
      assert.equal(item.supplier, "yoycol");
      assert.equal(item.yoycol!.designCode, code, `${slug} ${text}`);
      assert.equal(item.yoycol!.skuCode, `ADS-2MTXMD79-${code}-${hex}-${size}`, `${slug} ${text} ${size}`);
      assert.equal(item.opts.text, text);
      assert.equal(item.opts.size, size);
      assert.equal(item.opts.color, color, `${slug} ${text} colour`);
      assert.equal(item.manual, undefined); // a Gildan Classic is not shifted a size
    }
  }
});

test("the table covers every offered text, and every offered text is buyable (no dead option, no unbuyable pair)", () => {
  for (const slug of [STAR, UFO, OTTER]) {
    const offered = get(slug).options.text!;
    if (slug !== OTTER) assert.deepEqual(offered, TABLE.filter((r) => r[0] === slug).map((r) => r[1]), slug); // the Otter is another blank, tested below
    assert.deepEqual(Object.keys(yoycolTextProducts[slug].texts), offered, `${slug}: config and page list the same texts`);
    for (const t of offered) assert.ok(yoycolForText(slug, t, {}), `${slug} ${t}`);
    assert.deepEqual(Object.keys(get(slug).textImages!), offered);
    for (const t of offered) for (const src of get(slug).textImages![t]) assert.ok(existsSync(path.join(ROOT, "public", src)), src);
  }
  // pairs: the star's text decides its colour, only these three exist
  assert.deepEqual(get(STAR).textColors, { "No text": "Navy", "Los Angeles": "Black", "Joshua Tree": "Black" });
  assert.equal(get(STAR).options.color, undefined, "no colour picker: the text sets the colour");
  assert.equal(legacyVariantCombos(get(STAR)).length, 3 * SIZES.length);
});

test("a text whose colour hex is not confirmed cannot be bought, and is refused rather than swapped", () => {
  const cfg = yoycolTextProducts[STAR].texts["Los Angeles"];
  for (const broken of [{ buyable: false }, { colorHex: "" }]) {
    Object.assign(cfg, broken);
    try {
      assert.equal(yoycolForText(STAR, "Los Angeles", {}), undefined);
      assert.throws(() => buildItem(STAR, { text: "Los Angeles", size: "M" }, 1, {}), /isn't available/);
    } finally {
      cfg.buyable = undefined;
      cfg.colorHex = "000000";
    }
  }
  assert.ok(buildItem(STAR, { text: "Los Angeles", size: "M" }, 1, {}));
});

test("tampered or unknown options are refused, never defaulted", () => {
  const bad = (slug: string, opts: Record<string, unknown>, re: RegExp) =>
    assert.throws(() => buildItem(slug, opts, 1, {}), (e) => e instanceof CheckoutError && e.status === 400 && re.test(e.message), JSON.stringify(opts));
  bad(STAR, { text: "Paris", size: "M" }, /invalid text/);
  bad(STAR, { text: "los angeles", size: "M" }, /invalid text/); // exact values only at checkout
  bad(STAR, { text: "joshua-tree", size: "M" }, /invalid text/); // the link form is for pages, not orders
  bad(STAR, { text: "", size: "M" }, /invalid text/);
  bad(STAR, { text: ["Joshua Tree"], size: "M" }, /invalid text/);
  bad(STAR, { text: "__proto__", size: "M" }, /invalid text/);
  bad(STAR, { text: "constructor", size: "M" }, /invalid text/);
  bad(STAR, { size: "M" }, /invalid text/); // new product: no silent default
  bad(STAR, { text: "Los Angeles" }, /invalid size/);
  bad(STAR, { text: "Los Angeles", size: "5XL" }, /invalid size/);
  // text and colour must be a real pair
  bad(STAR, { text: "Los Angeles", color: "Navy", size: "M" }, /invalid color/);
  bad(STAR, { text: "No text", color: "Black", size: "M" }, /invalid color/);
  bad(STAR, { text: "Joshua Tree", color: "Red", size: "M" }, /invalid color/);
  assert.equal(buildItem(STAR, { text: "Joshua Tree", color: "Black", size: "M" }, 1, {}).item.yoycol!.designCode, "QKTPP");
  bad(UFO, { text: "Los Angeles", size: "M" }, /invalid text/); // another product's text
  bad(UFO, { text: "Palm Springs ", size: "M" }, /invalid text/);
  bad(UFO, { text: "No city", color: "Black", size: "M" }, /invalid color/);
  bad(OTTER, { text: "Los Angeles", size: "M" }, /invalid text/);
});

test("old links, bags, feed ids and orders without a text keep working", () => {
  // the UFO sold as "No city" before the option existed
  const old = buildItem(UFO, { size: "L" }, 1, {}).item;
  assert.equal(old.opts.text, "No city");
  assert.equal(old.yoycol!.skuCode, "ADS-2MTXMD79-Q9824-B3C6E7-L");
  // the old config table still describes the default
  assert.deepEqual(
    { d: yoycolProducts[UFO].designCode, h: yoycolProducts[UFO].colorHex },
    { d: yoycolTextProducts[UFO].texts["No city"].designCode, h: yoycolTextProducts[UFO].texts["No city"].colorHex }
  );
  // the Otter sold as "No text" before the option existed: the order is the default QLAS7 / 3MTXVYM32 shirt, shifted one size up as before
  assert.deepEqual(get(OTTER).options.text, ["No text", "Morro Bay"]);
  const otter = buildItem(OTTER, { size: "M" }, 1, {}).item;
  assert.equal(otter.yoycol!.designCode, "QLAS7");
  assert.equal(otter.yoycol!.skuCode, "ADS-3MTXVYM32-00000-FFFFFF-L");
  assert.deepEqual(otter.opts, { text: "No text", size: "M" });
  const mb = buildItem(OTTER, { text: "Morro Bay", size: "M" }, 1, {}).item;
  assert.deepEqual(mb.yoycol, { designCode: "QLAR2", skuCode: "ADS-3MTXVYM32-00000-FFFFFF-L" });
  assert.equal(mb.unitAmount, otter.unitAmount);
  // an env override still works for the default text and for a named one
  assert.equal(buildItem(UFO, { text: "No city", size: "M" }, 1, { YOYCOL_DESIGN_CODES: `${UFO}=ZZZZZ` }).item.yoycol!.designCode, "ZZZZZ");
  assert.equal(buildItem(UFO, { text: "Palm Springs", size: "M" }, 1, { YOYCOL_DESIGN_CODES: `${UFO}=ZZZZZ` }).item.yoycol!.designCode, "QL4V5");
  assert.equal(buildItem(UFO, { text: "Palm Springs", size: "M" }, 1, { YOYCOL_DESIGN_CODES: `${UFO}:Palm Springs=YYYYY` }).item.yoycol!.designCode, "YYYYY");
  // a legacy feed/Meta id for the default UFO is unchanged; Palm Springs gets its own
  assert.equal(feedId(UFO, { text: "No city", size: "M" }), "classic-ufo-desert-alpaca-tee-m");
  assert.equal(feedId(UFO, { text: "Palm Springs", size: "M" }), "classic-ufo-desert-alpaca-tee-palm-springs-m");
  // sizes, price and slug are unchanged
  assert.equal(buildItem(UFO, { size: "2XL" }, 1, {}).item.unitAmount, 2973);
  assert.equal(buildItem(UFO, { text: "Palm Springs", size: "M" }, 1, {}).item.unitAmount, 2773);
  assert.equal(get(UFO).price, 27.73);
});

test("price: $27.73 (2XL $29.73), same for every text, free shipping", () => {
  for (const text of get(STAR).options.text!) {
    assert.equal(buildItem(STAR, { text, size: "M" }, 1, {}).item.unitAmount, 2773);
    assert.equal(buildItem(STAR, { text, size: "2XL" }, 1, {}).item.unitAmount, 2973);
    assert.equal(buildItem(STAR, { text, size: "M" }, 1, {}).shippingCents, 0);
  }
});

test("selected option -> Stripe session -> metadata -> order record -> Yoycol order body: same SKU at every step", async () => {
  for (const [slug, text, color, code, hex] of TABLE) {
    const priced = buildItem(slug, { text, size: "L" }, 1, {});
    const want = `ADS-2MTXMD79-${code}-${hex}-L`;
    // Stripe: session metadata and the line item's product metadata carry text, colour and SKU
    const params = cartSessionParams([priced]);
    const back = itemsFromSessionMetadata(params.metadata as Record<string, string>)!;
    assert.deepEqual(back[0], priced.item);
    assert.equal(back[0].yoycol!.skuCode, want);
    const li = (params.line_items![0].price_data as any).product_data;
    assert.equal(li.metadata.text, text);
    assert.equal(li.metadata.yoycol_sku_code, want);
    assert.equal(li.metadata.yoycol_design_code, code);
    assert.equal(li.metadata.color, color);
    assert.match(String(params.metadata!.mop_summary), new RegExp(text));
    // the older path (no mop_* metadata): rebuilt from the line item gives the same item
    const rebuilt = itemsFromLineItems([{ quantity: 1, price: { unit_amount: 2773, product: { name: priced.item.title, metadata: li.metadata } } }], {});
    assert.equal(rebuilt[0].yoycol!.skuCode, want);
    assert.equal(rebuilt[0].opts.text, text);
    // the webhook: the order sent to Yoycol, John's email, royalties
    const { fetch, calls } = fakeFetch(happyResponder);
    const dir = tmpDir();
    const session = makeSession([priced.item]);
    const res = await handleStripeEvent(makeEvent(session), makeDeps(dir, fetch, {}));
    assert.equal(res.body.status, "done", slug + text);
    const yc = calls.find((c) => c.url.startsWith("https://www.yoycol.com"))!;
    assert.equal(yc.body.items.length, 1);
    assert.equal(yc.body.items[0].designCode, code);
    assert.equal(yc.body.items[0].skuCode, want);
    assert.match(yc.body.items[0].title, new RegExp(`\\(.*${text}.*L\\)`));
    const mail = calls.find((c) => c.url.endsWith("/email"))!.body;
    assert.match(mail.subject, new RegExp(text));
    assert.match(mail.body, new RegExp(text));
    if (color) assert.match(mail.body, new RegExp(color));
  }
});

test("royalties: $1.50 to sunshine on every Shooting Star version, none on the UFO", () => {
  for (const text of get(STAR).options.text!) {
    const { item } = buildItem(STAR, { text, size: "M" }, 2, {});
    const rows = royaltyRows({ session_id: "cs_1", order_ref: "mop-1", livemode: false, items: [item] } as any, "2026-12-28T00:00:00Z", {});
    assert.deepEqual(rows.map((r) => [r.artist, r.per_item, r.qty, r.amount]), [["sunshine", 1.5, 2, 3]], text);
    assert.equal(rows[0].options.text, text);
  }
  const ufo = buildItem(UFO, { text: "Palm Springs", size: "M" }, 1, {}).item;
  assert.deepEqual(royaltyRows({ items: [ufo] } as any, "x", {}), []);
});

test("customer confirmation and John's order email name the text; photos follow the text", () => {
  const { item } = buildItem(STAR, { text: "Joshua Tree", size: "M" }, 1, {});
  assert.equal(itemSummary(item), "Joshua Tree · Black · M");
  const input = confirmationInput({ items: [item], amount_subtotal: 2773, amount_discount: 0, amount_shipping: 0, amount_tax: 0, amount_total: 2773, order_ref: "mop-1", currency: "usd", customer: { name: "Ana" } } as any);
  assert.equal(input.items[0].options, "Joshua Tree · Black · M");
  assert.equal(input.items[0].image, "https://mopclothing.com/images/classic-shooting-star-tee/joshua-tree-front.webp");
  const email = confirmationEmail(input);
  assert.match(email.text, /Joshua Tree · Black · M/);
  const order = orderEmail({ items: [item], customer: { name: "A", email: "", phone: "", address: {} }, amount_total: 2773, livemode: false, session_id: "s", order_ref: "mop-1" } as any, {}, []);
  assert.match(order.subject, /Joshua Tree · Black · M/);
  assert.equal(imageFor(UFO, { text: "Palm Springs", size: "M" }), "https://mopclothing.com/images/classic-ufo-desert-alpaca-tee/palm-springs-gold-front.webp");
  assert.equal(imageFor(UFO, { size: "M" }), "https://mopclothing.com/images/classic-ufo-desert-alpaca-tee/light-blue-front.webp");
});

test("past orders: a Yoycol/Printful item name 'Title (Text · Colour · Size)' parses back to the product and text", () => {
  const p = parseItemName("Shooting Star Classic Tee (Los Angeles · Black · L)");
  assert.equal(p.slug, STAR);
  assert.deepEqual(p.opts, { text: "Los Angeles", size: "L" });
  const u = parseItemName("UFO Desert Visitors Alpaca Classic Tee (Palm Springs · M)");
  assert.equal(u.slug, UFO);
  assert.deepEqual(u.opts, { text: "Palm Springs", size: "M" });
  // an old order with no text still parses
  assert.deepEqual(parseItemName("UFO Desert Visitors Alpaca Classic Tee (M)").opts, { size: "M" });
});

test("page: Text picker first, photos follow the text, deep link ?text=joshua-tree preselects, unknown text is ignored", () => {
  const page = legacyPageProduct(get(STAR))!;
  assert.deepEqual(page.options.text, ["No text", "Los Angeles", "Joshua Tree"]);
  assert.deepEqual(Object.keys(page.options), ["text", "size"]);
  assert.deepEqual(page.textColors, get(STAR).textColors);
  const photo = (text: string) => imagesFor(page, { text, size: "M" })[0];
  assert.equal(photo("No text"), "/images/classic-shooting-star-tee/no-text-front.webp");
  assert.equal(photo("Los Angeles"), "/images/classic-shooting-star-tee/los-angeles-front.webp");
  assert.equal(photo("Joshua Tree"), "/images/classic-shooting-star-tee/joshua-tree-front.webp");
  for (const q of ["joshua-tree", "Joshua Tree", "JOSHUA-TREE", "joshua%20tree".replace("%20", " ")]) assert.equal(normalizeSelection(page, { text: q }).text, "Joshua Tree", q);
  assert.equal(normalizeSelection(page, { text: "los-angeles" }).text, "Los Angeles");
  assert.equal(normalizeSelection(page, {}).text, "No text");
  assert.equal(normalizeSelection(page, { text: "paris" }).text, "No text"); // page falls back to its first look; checkout never does
  assert.equal(normalizeSelection(page, { text: "joshua-tree", size: "L" }).size, "L");
  assert.ok(findVariant(page, { text: "Joshua Tree", size: "L" }));
  // credit
  assert.deepEqual(creditLinesFor(page, { text: "Joshua Tree" }), ["Original star by Sunshine Austina", "Colour & design by MOP"]);
  // UFO page: default stays the product's own photos
  const ufo = legacyPageProduct(get(UFO))!;
  assert.equal(normalizeSelection(ufo, {}).text, "No city");
  assert.equal(normalizeSelection(ufo, { text: "palm-springs" }).text, "Palm Springs");
  assert.deepEqual(imagesFor(ufo, { text: "No city" }), ["/images/classic-ufo-desert-alpaca-tee/light-blue-front.webp", "/images/classic-ufo-desert-alpaca-tee/light-blue-model-front.webp"]);
  assert.deepEqual(imagesFor(ufo, { text: "Palm Springs" }), ["/images/classic-ufo-desert-alpaca-tee/palm-springs-gold-front.webp", "/images/classic-ufo-desert-alpaca-tee/palm-springs-gold-model-front.webp"]);
  // the other options keep matching exactly as before (no slug matching for colours)
  assert.equal(normalizeSelection({ options: { color: ["Light Blue"], size: ["M"] } }, { color: "light-blue" }).color, "Light Blue");
});

test("link previews: ?text= shows that version's image; the default text has its own image too", () => {
  const og = (slug: string, text: string | undefined) => (legacyShareMetaFor(get(slug) as any, text, "d").openGraph!.images as any)[0].url as string;
  assert.match(og(STAR, "Joshua Tree"), /classic-shooting-star-tee--joshua-tree\.jpg$/);
  assert.match(og(STAR, "Los Angeles"), /classic-shooting-star-tee--los-angeles\.jpg$/);
  assert.match(og(STAR, undefined), /classic-shooting-star-tee--no-text\.jpg$/);
  assert.match(og(UFO, "Palm Springs"), /classic-ufo-desert-alpaca-tee--palm-springs-2\.jpg$/);
  assert.match(og(UFO, "No city"), /classic-ufo-desert-alpaca-tee-og\.jpg$/);
  assert.equal(legacyShareMetaFor(get(UFO) as any, "Palm Springs", "d").openGraph!.url, "https://mopclothing.com/classic-ufo-desert-alpaca-tee?text=Palm%20Springs");
  for (const f of ["classic-shooting-star-tee--no-text", "classic-shooting-star-tee--los-angeles", "classic-shooting-star-tee--joshua-tree", "classic-ufo-desert-alpaca-tee--palm-springs-2"])
    assert.ok(existsSync(path.join(ROOT, "public/images/share", `${f}.jpg`)), f);
});

test("feeds: one listing per text and size with its own link, photo (JPEG), colour and price; Meta carts map back", () => {
  const xml = googleFeedXml(shopProducts);
  const item = (id: string) => new RegExp(`<item>\\s*<g:id>${id}</g:id>[\\s\\S]*?</item>`).exec(xml)?.[0] ?? "";
  for (const [slug, text, color] of TABLE) {
    const id = feedId(slug, { text, size: "M" });
    const it = item(id);
    assert.ok(it, id);
    assert.match(it, new RegExp(`/${slug}\\?text=${encodeURIComponent(text).replace(/%20/g, "%20")}&amp;size=M`));
    assert.match(it, /<g:image_link>[^<]+\.jpg\?v=/);
    assert.match(it, /<g:price>27\.73 USD<\/g:price>/);
    if (color) assert.match(it, new RegExp(`<g:color>${color}</g:color>`));
    const hit = feedIndex().get(id)!;
    assert.deepEqual(hit.opts, { text, size: "M" });
    assert.equal(buildItem(hit.slug, hit.opts, 1, {}).item.yoycol!.skuCode.split("-")[2], TABLE.find((r) => r[0] === slug && r[1] === text)![3]);
  }
  assert.match(item("classic-shooting-star-tee-joshua-tree-m"), /classic-shooting-star-tee\/joshua-tree-checkout\.jpg/);
  assert.match(item("classic-ufo-desert-alpaca-tee-palm-springs-m"), /classic-ufo-desert-alpaca-tee\/palm-springs-gold-checkout\.jpg/);
  assert.match(item("classic-ufo-desert-alpaca-tee-m"), /classic-ufo-desert-alpaca-tee\/light-blue-checkout\.jpg/);
  assert.match(item("classic-ufo-desert-alpaca-tee-m"), /<g:title>UFO Desert Visitors Alpaca Classic Tee - Out of This World, Light Blue, size M<\/g:title>/); // unchanged
  for (const f of ["no-text", "los-angeles", "joshua-tree"]) assert.ok(existsSync(path.join(ROOT, `public/images/classic-shooting-star-tee/${f}-checkout.jpg`)));
});

test("with the switch on: in the sitemap and on the home page; Places pages link straight to their own version", () => {
  assert.ok(sitemapPaths().includes(`/${STAR}`));
  assert.ok(classicCards().some((c) => c.href === `/${STAR}`));
  assert.ok(homeCards().every((c) => c.href !== `/${STAR}`), "classics sit in their own row");
  assert.equal(getPlace("joshua-tree")!.items.find((i) => i.id === "jt-shooting-star")!.href, `/${STAR}?text=joshua-tree`);
  assert.equal(getPlace("palm-springs")!.items.find((i) => i.id === "ps-desert-visitors")!.href, `/${UFO}?text=palm-springs`);
  assert.equal(getPlace("los-angeles")!.items[0].href, "/classic-shooting-star-tee?text=los-angeles"); // its own place since 12/28 (John)
  assert.equal(checkoutBlock(STAR), null);
  // the links name real texts
  const sel = normalizeSelection(legacyPageProduct(get(STAR))!, { text: "joshua-tree" });
  assert.equal(sel.text, "Joshua Tree");
  assert.equal(colorForText(get(STAR), sel.text), "Black");
  assert.equal(getProductImages(get(STAR), undefined, "Los Angeles")[0], "/images/classic-shooting-star-tee/los-angeles-front.webp");
});

test("page copy: no em dashes; credit line; nothing says John drew the star", () => {
  for (const slug of [STAR, UFO]) {
    const p = get(slug);
    assert.ok(!/[—–]/.test(p.description + p.title), slug);
    assert.ok(!/\bI drew|John drew|hand-drawn by John/i.test(p.description), slug);
  }
  assert.equal(isLiveProduct(get(STAR)), true);
});

test("Meta feed: each text version is its own group, with its own picture, colour and a name shoppers know (John 12/29)", () => {
  const xml = googleFeedXml(shopProducts, new Date("2026-12-29T00:00:00Z"), "meta");
  const items = xml.split("<item>").slice(1);
  const groups = new Map<string, Set<string>>();
  for (const i of items) {
    const g = i.match(/<g:item_group_id>(.*?)</)![1], link = i.match(/[?&;]text=([^&<]*)/)?.[1] ?? "";
    groups.set(g, (groups.get(g) ?? new Set()).add(link));
  }
  for (const [g, texts] of groups) assert.equal(texts.size, 1, `${g} mixes ${[...texts]}`);
  const m = items.find((i) => i.includes("<g:id>classic-ufo-desert-alpaca-tee-m</g:id>"))!;
  assert.match(m, /Out of This World, Light Blue, size M/);
  assert.match(m, /<g:item_group_id>classic-ufo-desert-alpaca-tee</);
  assert.match(items.find((i) => i.includes("<g:id>classic-ufo-desert-alpaca-tee-palm-springs-m</g:id>"))!, /<g:item_group_id>classic-ufo-desert-alpaca-tee-palm-springs</);
});
