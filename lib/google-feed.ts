// Product feeds: RSS 2.0 with the g: namespace, one <item> per purchasable
// variant of the Printful line-up, grouped by product (item_group_id = slug).
//   /feeds/google.xml  Google Merchant Center (free listings)
//   /feeds/meta.xml    Meta Commerce Manager (Instagram / Facebook Shop): the same
//                      feed in Meta's spelling ("in stock") and with JPEG images
//                      only (Meta's catalog takes JPG/PNG/GIF; our extra photos are WebP).
import { PHONE_MODEL_SKU_SIZE } from "./orders/yoycol-config.ts";
import { shopProducts, type ShopProduct } from "./catalog/index.ts";
import { catalogProductIdFor, imageSetFor, imagesFor, optionNames, syncedQuery, variantPrice } from "./catalog/select.ts";
import { SALE_FEED_DATES } from "./sale.ts";
import { valueLabel } from "./catalog/copy.ts";
import { withoutAddedDefaults } from "./catalog/added.ts";
import legacy, { colorForText, getBaseTotalPrice, getTotalPrice, getProductImages, legacyVariantCombos, type Product } from "../public/products.ts";
import { onSaleLegacy } from "./shop-cards.ts";

/**
 * Pre-generated checkout JPEGs (scripts/gen-catalog.mjs makes these for every
 * generated product; these hand-written products get one by hand, the same
 * way: 600px wide, white-flattened, quality 80 mozjpeg) for the older
 * products (public/products.ts) that aren't covered by a generated catalog
 * product under the same slug. Only one of the three older on-sale products
 * needs this: clouds-skater-dress and pelican-beanie-t-shirt already have a
 * generated catalog product at their slug (resp. a direct replacement and the
 * Pelican Tee's beanie style), so they're already in shopProducts and this
 * file's main loop below.
 */
const LEGACY_CHECKOUT_JPEG: Record<string, string> = {
  "blue-sky-cotton-shorts": "/images/blue-sky-cotton-shorts/royal-checkout.jpg",
  "curious-otter-allover-tee": "/images/curious-otter-allover-tee/checkout-bright.jpg",
  "classic-big-alpaca-tee": "/images/classic-big-alpaca-tee/real-checkout-2.jpg",
  "classic-ufo-desert-alpaca-tee": "/images/classic-ufo-desert-alpaca-tee/light-blue-checkout.jpg",
  "classic-ufo-floatie-alpaca-tee": "/images/classic-ufo-floatie-alpaca-tee/light-pink-checkout.jpg",
  "classic-star-tee": "/images/classic-star-tee/natural-checkout-small.jpg",
  "classic-bolt-tee": "/images/classic-bolt-tee/white-checkout-small.jpg",
  "classic-nolli-tee": "/images/classic-nolli-tee/white-checkout.b1cf818f.jpg",
  "classic-pelican-tee": "/images/classic-pelican-tee/natural-checkout.jpg",
  "classic-oceanside-pelican-tee": "/images/classic-oceanside-pelican-tee/checkout.jpg",
  "classic-rabbit-tee": "/images/classic-rabbit-tee/sand-checkout.jpg",
  "classic-joshua-tree-ufo-tee": "/images/classic-joshua-tree-ufo-tee/checkout.jpg",
  "shooting-star-allover-tee": "/images/shooting-star-allover-tee/checkout-3.jpg",
  "milky-way-allover-tee": "/images/milky-way-allover-tee/checkout.jpg",
  "carlsbad-allover-tee": "/images/carlsbad-allover-tee/checkout-2.jpg",
  "oceanside-pelican-allover-tee": "/images/oceanside-pelican-allover-tee/checkout-2.jpg",
  "classic-la-jolla-sea-lion-tee": "/images/classic-la-jolla-sea-lion-tee/checkout.jpg",
  "classic-naples-rabbit-tee": "/images/classic-naples-rabbit-tee/forest-checkout-v7.jpg",
  "classic-pineapple-tee": "/images/classic-pineapple-tee/white-checkout.jpg",
  "sea-lion-phone-case": "/images/sea-lion-phone-case/checkout.jpg",
  "pelican-clouds-phone-case": "/images/pelican-clouds-phone-case/checkout.jpg",
  "rabbit-phone-case": "/images/rabbit-phone-case/checkout.jpg",
  "sea-otter-phone-case": "/images/sea-otter-phone-case/checkout.jpg",
};

/** Same idea as LEGACY_CHECKOUT_JPEG, for an older product with a color option: one JPEG per color. */
const LEGACY_CHECKOUT_JPEG_BY_COLOR: Record<string, Record<string, string>> = {
  "classic-bolt-tee": {
    White: "/images/classic-bolt-tee/white-checkout-small.jpg",
    Red: "/images/classic-bolt-tee/red-checkout-small.jpg",
    Navy: "/images/classic-bolt-tee/navy-checkout.jpg",
    Black: "/images/classic-bolt-tee/black-checkout.jpg",
  },
  "classic-nolli-tee": {
    White: "/images/classic-nolli-tee/white-checkout.b1cf818f.jpg",
    Natural: "/images/classic-nolli-tee/natural-checkout.1def8785.jpg",
    Sand: "/images/classic-nolli-tee/sand-checkout.8b73ae1c.jpg",
  },
  "classic-star-tee": {
    Natural: "/images/classic-star-tee/natural-checkout-small.jpg",
    White: "/images/classic-star-tee/white-checkout-small.jpg",
  },
  "classic-pineapple-tee": {
    White: "/images/classic-pineapple-tee/white-checkout.jpg",
    Natural: "/images/classic-pineapple-tee/checkout.jpg",
  },
  "classic-rabbit-tee": {
    Sand: "/images/classic-rabbit-tee/sand-checkout.jpg",
    Navy: "/images/classic-rabbit-tee/navy-checkout.jpg",
  },
  "classic-naples-rabbit-tee": {
    Forest: "/images/classic-naples-rabbit-tee/forest-checkout-v7.jpg",
    Navy: "/images/classic-naples-rabbit-tee/navy-checkout-v7.jpg",
  },
  "supersize-alpaca-tee": {
    White: "/images/supersize-alpaca-tee/white-checkout.jpg",
    Sky: "/images/supersize-alpaca-tee/sky-checkout.jpg",
    Black: "/images/supersize-alpaca-tee/black-real-checkout.jpg",
    Space: "/images/supersize-alpaca-tee/space-checkout-2.jpg",
  },
};

/** One JPEG per value of a product's "text" option (Meta takes no WebP): the city versions of one shirt. */
const LEGACY_CHECKOUT_JPEG_BY_TEXT: Record<string, Record<string, string>> = {
  "classic-shooting-star-tee": {
    "No text": "/images/classic-shooting-star-tee/no-text-checkout.jpg",
    "Los Angeles": "/images/classic-shooting-star-tee/los-angeles-checkout.jpg",
    "Joshua Tree": "/images/classic-shooting-star-tee/joshua-tree-checkout.jpg",
  },
  "classic-ufo-desert-alpaca-tee": {
    "Palm Springs": "/images/classic-ufo-desert-alpaca-tee/palm-springs-gold-checkout.jpg",
  },
  "curious-otter-allover-tee": {
    "Morro Bay": "/images/curious-otter-allover-tee/morro-bay-checkout-bright.jpg",
  },
};

/**
 * Instagram/Facebook show ONE card per item_group_id, so two versions of a shirt in one group hide each other
 * (John 12/29: the light blue "Out of This World" UFO tee was missing, only Palm Springs showed). In the Meta feed
 * every text version is its own group; ids are unchanged, so tags and orders keep working.
 */
export const metaGroupId = (id: string, text: string | undefined, defaultText: string | undefined) =>
  text && text !== defaultText ? `${id}-${text.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` : id;
/** What the default version is called in the feeds when its option value ("No city") says nothing to a shopper. */
const FEED_TEXT_LABEL: Record<string, Record<string, string>> = {
  "classic-ufo-desert-alpaca-tee": { "No city": "Out of This World" },
};
/** Garment colour per text, for the feeds only (the page shows no colour line for these). */
const FEED_TEXT_COLOR: Record<string, Record<string, string>> = {
  "classic-ufo-desert-alpaca-tee": { "No city": "Light Blue", "Palm Springs": "Light Gold" },
};

export const SITE = "https://mopclothing.com";
export const BRAND = "Modern Orange Pineapple";

const xml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
    // control characters aren't allowed in XML 1.0
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");

/**
 * Cache-buster for feed image URLs: ?v=<version> on every image link, so Meta/Google re-download
 * an image whose filename didn't change (static serving ignores the query). The feed routes pass
 * a version function from lib/feed-image-version.ts (8 hex of the file's content, server only:
 * this file is also bundled for the browser via lib/bag.ts, so it can't touch node:fs).
 * Without one (tests, any other caller) every link carries the fixed IMAGE_VERSION.
 */
export const IMAGE_VERSION = "20261205";
let imageVersion: (p: string) => string = () => IMAGE_VERSION;
const abs = (p: string) => `${SITE}${encodeURI(p)}?v=${imageVersion(p)}`;

/** Google's product taxonomy, by Printful catalog product. */
export const categoryFor = (p: Pick<ShopProduct, "printfulCatalogProductId" | "slug">) =>
  p.printfulCatalogProductId === 99
    ? "Apparel & Accessories > Clothing Accessories > Hats"
    : p.printfulCatalogProductId === 315 || /dress/.test(p.slug)
      ? "Apparel & Accessories > Clothing > Dresses"
      : p.printfulCatalogProductId === 1481 || /shorts/.test(p.slug)
        ? "Apparel & Accessories > Clothing > Shorts"
        : "Apparel & Accessories > Clothing > Shirts & Tops";

/** Crop top, racer tank and dress are cut for women; everything else is unisex. */
export const genderFor = (p: Pick<ShopProduct, "printfulCatalogProductId" | "slug">) =>
  p.printfulCatalogProductId === 636 || p.printfulCatalogProductId === 315 || p.printfulCatalogProductId === 1635 || p.printfulCatalogProductId === 1474 || /crop|dress|tank/.test(p.slug) ? "female" : "unisex";

/**
 * A stable id per variant (Google allows 50 characters). An option added to a
 * product later (lib/catalog/added.ts) is left out at its old value, so the ids
 * that existed before it (bags, Meta carts, the listings) stay the same.
 */
/**
 * The feed (and Meta cart) listings of an older product: one per color (a "back" option isn't its own
 * listing), and no phone model whose Yoycol SKU label isn't confirmed yet (it can't be ordered).
 */
export const legacyFeedCombos = (p: Product) =>
  legacyVariantCombos(p).filter(
    (o) => (!p.options.back || o.back === p.options.back[0]) && (!o.model || PHONE_MODEL_SKU_SIZE[o.model])
  );

export const feedId = (slug: string, opts: Record<string, string>) => {
  const id = [slug, ...Object.values(withoutAddedDefaults(slug, opts))].join("-").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (id.length <= 50) return id;
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return `${id.slice(0, 41)}-${h.toString(36)}`.slice(0, 50);
};

const plain = (s: string) =>
  s
    .replace(/^- /gm, "")
    .replace(/\s*\n+\s*/g, ". ")
    .replace(/\.\.+/g, ".")
    .replace(/:\./g, ":")
    .trim();

export type FeedFlavor = "google" | "meta";

/**
 * Campaign tags on every feed link, after the variant's picks (John, 2026-10-12), so
 * Umami shows which visits came from a listing. The product page keeps them through
 * its URL rewrite (syncedQuery). Meta can't say Facebook or Instagram in the link:
 * /meta-checkout's cart_origin and the referrer tell those apart.
 */
export const FEED_UTM: Record<FeedFlavor, string> = {
  google: "utm_source=google&utm_medium=shopping&utm_campaign=free_listings",
  meta: "utm_source=meta&utm_medium=shop&utm_campaign=catalog",
};

export function googleFeedXml(products: ShopProduct[], now = new Date(), flavor: FeedFlavor = "google", versionOf?: (p: string) => string): string {
  imageVersion = versionOf ?? (() => IMAGE_VERSION);
  const items: string[] = [];
  // Inside the sale window: g:price stays the normal price, g:sale_price + effective date carry the sale.
  const nowMs = now.getTime();
  const saleLines = (base: number, sale: number) =>
    sale < base
      ? [`<g:sale_price>${sale.toFixed(2)} USD</g:sale_price>`, `<g:sale_price_effective_date>${SALE_FEED_DATES}</g:sale_price_effective_date>`]
      : [];
  for (const p of products) {
    const names = optionNames(p);
    for (const v of p.variants) {
      const sel = { ...v.opts };
      const set = imageSetFor(p, sel);
      const images = imagesFor(p, sel);
      const hero = set?.checkout ?? images[0];
      if (!hero) continue;
      const summary = names
        .filter((n) => n !== "size")
        .map((n) => valueLabel(n, v.opts[n], p.optionLabels) + (n === "version" ? " print" : ""))
        .join(", ");
      const title = `${p.title}${summary ? ` - ${summary}` : ""}${v.opts.size ? `, size ${v.opts.size}` : ""}`.slice(0, 150);
      const query = syncedQuery("", names, sel);
      const color = v.opts.color ?? (p.group === "allover" || /dress|shorts/.test(p.slug) ? "Multicolor" : undefined);
      const extra = flavor === "meta" ? [] : images.filter((src) => src !== images[0]).slice(0, 3);
      // A variant can be on a different Printful catalog product than the product-level
      // default (e.g. the Rabbit Crop Top's White/Black blank vs its Washed Black blank):
      // category/gender follow this variant's own garment.
      const variantId = { printfulCatalogProductId: catalogProductIdFor(p, v.opts), slug: p.slug };
      items.push(
        [
          "<item>",
          `<g:id>${xml(feedId(p.slug, v.opts))}</g:id>`,
          `<g:item_group_id>${xml(p.slug)}</g:item_group_id>`,
          `<g:title>${xml(title)}</g:title>`,
          `<g:description>${xml(plain(p.description).slice(0, 4900))}</g:description>`,
          `<g:link>${xml(`${SITE}/${p.slug}?${[query, FEED_UTM[flavor]].filter(Boolean).join("&")}`)}</g:link>`,
          `<g:image_link>${xml(abs(hero))}</g:image_link>`,
          ...extra.map((src) => `<g:additional_image_link>${xml(abs(src))}</g:additional_image_link>`),
          `<g:price>${v.price.toFixed(2)} USD</g:price>`,
          ...saleLines(v.price, variantPrice(p, v, nowMs)),
          `<g:availability>${flavor === "meta" ? "in stock" : "in_stock"}</g:availability>`,
          "<g:condition>new</g:condition>",
          `<g:brand>${xml(BRAND)}</g:brand>`,
          "<g:identifier_exists>no</g:identifier_exists>",
          `<g:google_product_category>${xml(categoryFor(variantId))}</g:google_product_category>`,
          color ? `<g:color>${xml(color)}</g:color>` : "",
          v.opts.size ? `<g:size>${xml(v.opts.size)}</g:size>` : "",
          `<g:gender>${genderFor(variantId)}</g:gender>`,
          "<g:age_group>adult</g:age_group>",
          "<g:shipping><g:country>US</g:country><g:service>Standard</g:service><g:price>0.00 USD</g:price></g:shipping>",
          "</item>",
        ]
          .filter(Boolean)
          .join("\n    ")
      );
    }
  }

  // Older hand-written products (public/products.ts) still on sale and not
  // already covered above under a generated catalog product at the same slug
  // (lib/shop-cards.ts onSaleLegacy): one size-only variant per size, or a
  // single item for a one-size product. comingSoon / retired / superseded
  // (replaced) products are left out by onSaleLegacy. Only for the real,
  // whole-site feed (products === shopProducts): a caller passing a subset,
  // like a single product for a test, gets only that product's own items.
  for (const p of products === shopProducts ? legacy.products.filter(onSaleLegacy) : []) {
    // One item per color (Logo back, the default): a "back" option (the
    // Supersize Alpaca Tee) doesn't change the garment enough to warrant its
    // own listing, so pin it instead of exploding every combo (John, 11/08).
    const combos = legacyFeedCombos(p);
    const heroByColor = LEGACY_CHECKOUT_JPEG_BY_COLOR[p.id];
    const heroPath = LEGACY_CHECKOUT_JPEG[p.id];
    const isCase = /phone-case/.test(p.id);
    const category = isCase
      ? "Electronics > Electronics Accessories > Mobile Phone Accessories > Mobile Phone Cases"
      : /dress/.test(p.id)
      ? "Apparel & Accessories > Clothing > Dresses"
      : /shorts/.test(p.id)
        ? "Apparel & Accessories > Clothing > Shorts"
        : "Apparel & Accessories > Clothing > Shirts & Tops";
    const gender = /crop|dress/.test(p.id) ? "female" : "unisex";
    for (const opts of combos) {
      const images = getProductImages(p, opts.color, opts.text) ?? [];
      // Meta disallows WebP, so a multi-color product needs its own JPEG per color
      // (LEGACY_CHECKOUT_JPEG_BY_COLOR); everything else falls back to its own images.
      const hero =
        (opts.text ? LEGACY_CHECKOUT_JPEG_BY_TEXT[p.id]?.[opts.text] : undefined) ??
        (opts.color ? heroByColor?.[opts.color] : undefined) ??
        heroPath ??
        images[0];
      if (!hero) continue;
      const extra = flavor === "meta" ? [] : images.filter((src) => src !== images[0]).slice(0, 3);
      // The catalog's v.price above already includes US shipping (freeShippingMode);
      // getTotalPrice is the same all-in total for an older product.
      const price = getBaseTotalPrice(p, opts.size);
      const salePrice = getTotalPrice(p, opts.size, nowMs);
      // a text still at the value the shirt sold as before (UFO "No city") adds nothing unless FEED_TEXT_LABEL names it
      const shownText = (opts.text && FEED_TEXT_LABEL[p.id]?.[opts.text]) ?? withoutAddedDefaults(p.id, opts).text;
      const color = opts.color ?? colorForText(p, opts.text) ?? (opts.text ? FEED_TEXT_COLOR[p.id]?.[opts.text] : undefined);
      const groupId = flavor === "meta" ? metaGroupId(p.id, opts.text, p.options.text?.[0]) : p.id;
      const summary = [shownText, color, opts.model].filter(Boolean).join(", ");
      const title = `${p.title}${summary ? ` - ${summary}` : ""}${opts.size ? `, size ${opts.size}` : ""}`.slice(0, 150);
      const query = Object.entries(opts)
        .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
        .join("&");
      items.push(
        [
          "<item>",
          `<g:id>${xml(feedId(p.id, opts))}</g:id>`,
          `<g:item_group_id>${xml(groupId)}</g:item_group_id>`,
          `<g:title>${xml(title)}</g:title>`,
          `<g:description>${xml(plain(p.description).slice(0, 4900))}</g:description>`,
          `<g:link>${xml(`${SITE}/${p.id}?${[query, FEED_UTM[flavor]].filter(Boolean).join("&")}`)}</g:link>`,
          `<g:image_link>${xml(abs(hero))}</g:image_link>`,
          ...extra.map((src) => `<g:additional_image_link>${xml(abs(src))}</g:additional_image_link>`),
          `<g:price>${price.toFixed(2)} USD</g:price>`,
          ...saleLines(price, salePrice),
          `<g:availability>${flavor === "meta" ? "in stock" : "in_stock"}</g:availability>`,
          "<g:condition>new</g:condition>",
          `<g:brand>${xml(BRAND)}</g:brand>`,
          "<g:identifier_exists>no</g:identifier_exists>",
          `<g:google_product_category>${xml(category)}</g:google_product_category>`,
          color ? `<g:color>${xml(color)}</g:color>` : "",
          opts.size ? `<g:size>${xml(opts.size)}</g:size>` : "",
          isCase ? "" : `<g:gender>${gender}</g:gender>`,
          isCase ? "" : "<g:age_group>adult</g:age_group>",
          "<g:shipping><g:country>US</g:country><g:service>Standard</g:service><g:price>0.00 USD</g:price></g:shipping>",
          "</item>",
        ]
          .filter(Boolean)
          .join("\n    ")
      );
    }
  }

  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">\n` +
    `<channel>\n` +
    `<title>${xml(BRAND)}</title>\n` +
    `<link>${SITE}</link>\n` +
    `<description>${xml("Art on clothing, made to order: the MOP shop.")}</description>\n` +
    `<lastBuildDate>${now.toUTCString()}</lastBuildDate>\n` +
    items.map((i) => `  ${i}`).join("\n") +
    `\n</channel>\n</rss>\n`
  );
}
