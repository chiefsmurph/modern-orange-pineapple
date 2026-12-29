// Product + picked options -> a priced, fulfilment-ready OrderItem. The checkout
// route uses it to build the Stripe session (price, metadata) and the webhook's
// fallback uses it to rebuild items from older sessions. Never trusts the
// client: every option is checked against the product, prices come from here.
import legacyProducts, {
  getDelivery,
  colorForText,
  getItemPrice,
  getProductImages,
  isLiveProduct,
  isUnavailable,
  liveOptions,
  getTotalPrice,
  vendorDelivery,
  type Delivery,
} from "../../public/products.ts";
import { getShopProduct, getShopProductIncludingRetired } from "../catalog/index.ts";
import { isRetiredCatalog, isRetiredOption } from "../catalog/retired.ts";
import { catalogFulfilment } from "../catalog/fulfilment.generated.ts";
import {
  canonicalValue,
  findVariant,
  variantPrice,
  imageSetFor,
  imagesFor,
  normalizeSelection,
  optionNames,
  variantKey,
} from "../catalog/select.ts";
import { optionTitle, valueLabel } from "../catalog/copy.ts";
import { addedDefault } from "../catalog/added.ts";
import { saleClockNow } from "../sale.ts";
import { isPhoneCase, phoneCaseYoycol, yoycolFor, yoycolForColor, yoycolForText, yoycolSku, yoycolSizeShiftUp, yoycolTextProducts, YOYCOL_RUNS_SMALL_SPUS } from "./yoycol-config.ts";

import type { OrderItem } from "./types.ts";

export class CheckoutError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

/**
 * Why a NEW checkout for this product isn't allowed (retired, in
 * public/products.ts or lib/catalog/retired.ts, a retired option value such as
 * a sky taken off the Sky Tee, or coming back soon), or null.
 * The webhook never asks: orders already paid always go through.
 */
export const checkoutBlock = (
  productId: string,
  opts: Record<string, unknown> = {}
): { status: number; error: string } | null => {
  const p = legacyProducts.products.find((x) => x.id === productId);
  if (p?.retired || isRetiredCatalog(productId)) return { status: 410, error: "no longer available" };
  if (Object.entries(opts).some(([name, value]) => typeof value === "string" && isRetiredOption(productId, name, value)))
    return { status: 410, error: "no longer available" };
  if (p?.comingSoon) return { status: 409, error: p.comingSoon.message.toLowerCase() };
  // a preview product (public/products.ts previewFlag) with its switch off does not exist yet
  if (p && !isLiveProduct(p)) return { status: 404, error: "not found" };
  if (p && isUnavailable(p, opts)) return { status: 409, error: "that combination isn't available" };
  return null;
};

export type PricedItem = {
  item: OrderItem;
  /** Shipping charged once on top, in cents (0 for free-shipping items). */
  shippingCents: number;
  shippingName: string;
  delivery: Delivery;
  /** Site path of the photo for this pick (a JPEG for the Printful line-up), shown in Stripe Checkout. */
  image: string;
  /** "Print: Big, Style: Grind Beanie, Color: Ivory, Size: M" */
  description: string;
};

const cents = (dollars: number) => Math.round(dollars * 100);

/** "Big · Grind Beanie · Ivory · M" (with the product's own labels, e.g. "Golden Hour" for golden-hour). */
export const itemSummary = (item: Pick<OrderItem, "opts"> & { slug?: string }) => {
  const labels = item.slug ? getShopProductIncludingRetired(item.slug)?.optionLabels : undefined;
  return Object.entries(item.opts)
    .map(([k, v]) => valueLabel(k, v, labels))
    .join(" · ");
};

const describe = (opts: Record<string, string>, labels?: Record<string, Record<string, string>>) =>
  Object.entries(opts)
    .map(([k, v]) => `${optionTitle(k)}: ${valueLabel(k, v, labels)}`)
    .join(", ");

export function buildItem(
  productId: string,
  rawOptions: Record<string, unknown>,
  qty = 1,
  env: Record<string, string | undefined> = process.env,
  /**
   * inFlight: the item comes from a checkout started before a legacy product was
   * superseded by a catalog product (webhook line-item fallback), so map it the
   * old way. New checkouts always get the catalog product.
   */
  { inFlight = false, now = saleClockNow() }: { inFlight?: boolean; /** epoch ms; the sale window is decided by this (tests inject it) */ now?: number } = {}
): PricedItem {
  if (!Number.isInteger(qty) || qty < 1 || qty > 20) throw new CheckoutError("invalid quantity");

  // The older hand-written products (public/products.ts).
  const legacy = legacyProducts.products.find(
    (p) => p.id === productId && (!p.superseded || inFlight || !getShopProduct(productId))
  );
  if (legacy) {
    const opts: Record<string, string> = {};
    // A product whose "text" picks the Yoycol template (yoycolTextProducts): a text it does not offer (a Morro Bay
    // Otter that is not made yet, a tampered value) is refused, never swapped for the default design.
    const textProduct = yoycolTextProducts[legacy.id];
    if (textProduct && rawOptions.text !== undefined && !legacy.options.text) throw new CheckoutError("invalid text");
    for (const [name, values] of Object.entries(liveOptions(legacy, env))) {
      // an option added to a product later (catalog/added.ts) means its old value when missing
      // (bags, feed links and carts made before the White Star Classic have no colour)
      const raw = rawOptions[name] ?? addedDefault(legacy.id, name);
      const value = typeof raw === "string" ? values.find((v) => v === raw) : undefined;
      if (!value) throw new CheckoutError(`invalid ${name}`);
      opts[name] = value;
      // The text decides the colour (only those pairs exist): carry the colour with the item, and refuse a pick
      // that names another one.
      if (name === "text" && legacy.textColors) {
        const color = colorForText(legacy, value);
        if (!color || (rawOptions.color !== undefined && rawOptions.color !== color)) throw new CheckoutError("invalid color");
        opts.color = color;
      }
    }
    // a colour the product does not offer (its text decides it, or it has none) is refused, not ignored
    if (textProduct && rawOptions.color !== undefined && rawOptions.color !== opts.color && !legacy.options.color) throw new CheckoutError("invalid color");
    const item: OrderItem = {
      slug: legacy.id,
      title: legacy.title,
      supplier: "manual",
      qty,
      opts,
      // Free shipping: the item carries the whole total. Otherwise the item is the
      // price alone and shipping is charged once (shippingCents). Either follows the
      // size when it has its own price (sizePrices: the shorts' 4XL/5XL).
      unitAmount: cents(legacy.freeShippingMode ? getTotalPrice(legacy, opts.size, now) : getItemPrice(legacy, opts.size)),
    };
    if (legacy.vendor.platform === "yoycol" && isPhoneCase(legacy.id)) {
      // Never sell a case we can't send: a model whose Yoycol SKU label isn't confirmed yet (yoycol-config.ts).
      const line = phoneCaseYoycol(legacy.id, opts.model, env);
      if (!line) throw new CheckoutError("not available right now", 500);
      item.supplier = "yoycol";
      item.yoycol = line;
    } else if (legacy.vendor.platform === "yoycol") {
      const y = textProduct
        ? yoycolForText(legacy.id, opts.text, env)
        : yoycolFor(legacy.id, env, opts.color) ?? yoycolForColor(legacy.id, opts.color, opts.back, env);
      // a text with no buyable template (colour not confirmed, template not saved) is never sold as something else
      if (textProduct && !y) throw new CheckoutError("that combination isn't available");
      if (!y || !opts.size) {
        item.manual = `Yoycol product ${legacy.vendor.productId}: no design code configured`;
      } else {
        item.supplier = "yoycol";
        // Ship one size up for every shirt on this blank (yoycol-config.ts, John 2026-11-07). The
        // customer's picked size (opts.size) is unchanged everywhere else - emails,
        // metadata, the confirmation page - only the Yoycol order's SKU shifts.
        const shift = YOYCOL_RUNS_SMALL_SPUS.has(y.spu) ? yoycolSizeShiftUp(opts.size) : undefined;
        const orderedSize = shift?.size ?? opts.size;
        item.yoycol = { designCode: y.designCode, skuCode: yoycolSku(y, orderedSize) };
        if (shift?.shifted) {
          item.manual = `Shipped one size up per fit note: customer picked ${opts.size}, ordered Yoycol ${orderedSize}.`;
        } else if (shift && shift.atTop) {
          item.manual = `TODO: ${opts.size} is the top of the size chart - can't shift it up one size. Confirm fit with John before shipping as-is.`;
        }
        // TODO (yoycol-neck-label-automation.md): the Yoycol Open API has no neck-label
        // field. Attaching the "MOP tag <size>" label needs a second, unauthenticated-by-us
        // web-session call (POST /api/trade/modify/item/orderBrandEdit) that isn't wired up
        // server-side yet. Until it is, John must add the neck label by hand in the Yoycol
        // dashboard before this order ships - the order email flags it (lib/orders/*email*).
      }
    } else {
      item.manual = `Printful product template ${legacy.vendor.productTemplate} (no sync variant: place it by hand)`;
    }
    return {
      item,
      shippingCents: legacy.freeShippingMode ? 0 : legacy.shipping.cost,
      shippingName: legacy.shipping.name,
      delivery: getDelivery(legacy),
      image: getProductImages(legacy, opts.color, opts.text)[0],
      description: describe(opts),
    };
  }

  // The generated Printful line-up (lib/catalog). A retired one still maps here, for
  // checkouts started before it was retired; new ones are refused by checkoutBlock.
  const product = getShopProductIncludingRetired(productId);
  if (!product) throw new CheckoutError("invalid product");
  const sel = normalizeSelection(product, rawOptions, { fillDefaults: false });
  for (const name of optionNames(product)) {
    if (!sel[name] && product.options[name].length === 1) sel[name] = product.options[name][0];
    // an option added after the product went on sale (the star's design): missing = what it sold as before
    if (!sel[name] && rawOptions[name] === undefined) sel[name] = canonicalValue(product, name, addedDefault(product.slug, name));
    if (!sel[name]) throw new CheckoutError(`invalid ${name}`);
  }
  const variant = findVariant(product, sel);
  if (!variant) throw new CheckoutError("that combination isn't available");
  const ids = catalogFulfilment[product.slug]?.variants[variantKey(variant.opts)];
  // Never sell something we can't send to Printful.
  if (!ids?.syncVariantId) throw new CheckoutError("not available right now", 500);

  return {
    item: {
      slug: product.slug,
      title: product.title,
      supplier: "printful",
      qty,
      opts: { ...variant.opts },
      unitAmount: cents(variantPrice(product, variant, now)),
      printful: { syncVariantId: ids.syncVariantId },
    },
    // The catalog prices include US shipping.
    shippingCents: 0,
    shippingName: "Free shipping",
    delivery: vendorDelivery[product.delivery],
    image: imageSetFor(product, sel)?.checkout ?? imagesFor(product, sel)[0],
    description: describe(variant.opts, product.optionLabels),
  };
}
