// What the product page (app/[productId]/CatalogProductView.tsx) shows: a product
// from the generated line-up (lib/catalog), or one of the older hand-written ones
// (public/products.ts, e.g. the Yoycol Blue Sky Cotton Shorts) in the same layout.
//
// A hand-written product keeps its own checkout: "Buy now" posts to
// /api/checkout, where buildItem() prices it and maps it to Yoycol exactly as
// before. It can't go in the bag yet (lib/bag.ts and the bag checkout only know
// the line-up), so its page has "Buy now" and no "Add to bag".
import type { ShopProduct } from "./catalog/index.ts";
import { deliveryKey, getBaseTotalPrice, legacyVariantCombos, liveOptions, type DeliveryKey, type Product } from "../public/products.ts";
import { getArtist, getDesign } from "./artists.ts";

export type PageProduct = Pick<
  ShopProduct,
  | "slug"
  | "title"
  | "description"
  | "fabricNote"
  | "sizeNote"
  | "printfulCatalogProductId"
  | "optionLabels"
  | "options"
  | "variants"
  | "images"
  | "credits"
> & {
  /** Key into vendorDelivery (public/products.ts). */
  delivery: DeliveryKey;
  /** Not in the bag: the page offers "Buy now" (its own Stripe checkout) only. */
  buyNowOnly?: boolean;
  /** Public products.ts `pageBackground`; default on (CatalogProductView's Ghost). */
  pageBackground?: boolean | Record<string, string>;
  /** One line under the back picker, when a plain-back photo isn't available for every color. */
  backNote?: string;
  /** Products whose Text decides the shirt colour: text value -> colour name (shown under the Text picker). */
  textColors?: Record<string, string>;
};

/**
 * A hand-written product as a page product, or null when this page can't show
 * it faithfully and it keeps the older template (ProductClientView): the page
 * says "Free US shipping" (so free-shipping products only), and a `design`
 * that varies by option value (e.g. the retired pelican-beanie-t-shirt, one
 * design per color) isn't supported here - only one design for the whole
 * product (e.g. supersize-alpaca-tee: every color is the same alpaca).
 */
export function legacyPageProduct(p: Product): PageProduct | null {
  if (!p.freeShippingMode || (p.design && typeof p.design !== "string")) return null;
  const options = Object.fromEntries(
    Object.entries(liveOptions(p)).filter((e): e is [string, string[]] => !!e[1]?.length)
  );
  // every combination of the options, e.g. each size (or color x size)
  const combos = legacyVariantCombos(p);
  // A single design (public/products.ts) -> one free-text credit line set,
  // in the same "<role> by <name>" shape as the generated catalog's credits
  // (lib/catalog/products.generated.ts), read back by designFromCreditLines.
  const design = typeof p.design === "string" ? getDesign(p.design) : undefined;
  const credits = design
    ? [
        {
          lines: [
            ...design.credits.map(({ artist, role }) => (role ? `${role} by ${getArtist(artist).name}` : getArtist(artist).name)),
            // plain source lines (photo credits, licences) are shown as written
            ...(design.notes ?? []),
          ],
          when: {},
        },
      ]
    : [];
  return {
    slug: p.id,
    title: p.title,
    description: p.description,
    fabricNote: p.fabricNote,
    sizeNote: p.sizeNote,
    options,
    // the normal price (CatalogProductView applies the sale by slug, lib/sale.ts); as on the old page and in buildItem (free shipping: price + shipping)
    variants: combos.map((opts) => ({ opts, price: getBaseTotalPrice(p, opts.size), status: "DECIDED" })),
    images: p.textImages
      ? // one photo set per text, the way colours have one (the page switches photos when the text changes)
        [{ when: {}, images: Array.isArray(p.images) ? p.images : [] }, ...Object.entries(p.textImages).map(([text, images]) => ({ when: { text }, images }))]
      : Array.isArray(p.images)
      ? [{ when: {}, images: p.images }]
      : Object.entries(p.images).flatMap(([color, images]) => {
          const sets: { when: Record<string, string>; images: string[] }[] = [{ when: { color }, images }];
          // A dedicated set for back=Plain, when that color has a plain-back
          // mockup (public/products.ts plainBackImages); imageSetFor's "most
          // specific `when` wins" picks this over the plain {color} set once
          // back=Plain is selected, and falls back to the Logo set otherwise.
          const plain = p.plainBackImages?.[color];
          if (plain) sets.push({ when: { color, back: "Plain" }, images: plain });
          return sets;
        }),
    credits,
    delivery: deliveryKey(p),
    buyNowOnly: true,
    pageBackground: p.pageBackground,
    ...(p.textColors ? { textColors: p.textColors } : {}),
    // Products.ts, keyed by color: which colors are missing a plain-back photo
    // (shown as a one-line note under the picker instead - app/[productId]/CatalogProductView.tsx).
    backNote: p.options.back && !Object.keys(p.images).every((c) => p.plainBackImages?.[c])
      ? "Plain back: no logo"
      : undefined,
  };
}
