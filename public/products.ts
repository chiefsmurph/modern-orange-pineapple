import type { DesignId } from "@/lib/artists";
import { saleClockNow, salePriceFor } from "../lib/sale.ts";
import { isPreviewLive, type PreviewFlag } from "../lib/preview-flags.ts";

// Read when this file loads (descriptions only; every on/off decision above reads the switch at the moment it is asked).
const NEW_CLASSICS_ON = isPreviewLive("new-classics");

export type ProductOptions = Partial<Record<"text" | "color" | "back" | "size" | "model", string[]>>;

/**
 * Which artwork (lib/artists.ts `designs`) a product shows, for its artist
 * credit. Either one design for the whole product, or one per value of an
 * option so the credit follows the customer's pick, e.g.
 * `{ option: "style", designs: { Classic: "pelican-classic", Beanie: "pelican-beanie" } }`.
 */
export type ProductDesign =
  | DesignId
  | {
      option: string;
      designs: Record<string, DesignId>;
      /** Used before anything is selected; defaults to the option's first value. */
      fallback?: DesignId;
    };

export type Product = {
  id: string;
  title: string;
  description: string;
  options: ProductOptions;
  /** The item price in dollars, before shipping (free-shipping items show and charge price + shipping). */
  price: number;
  /**
   * Item prices (like `price`, before shipping) for the sizes that cost more;
   * a size not listed costs `price`. The page, the card ("From $…"), the
   * checkout's unitAmount and the Stripe line all follow the picked size.
   */
  sizePrices?: Partial<Record<string, number>>;
  /**
   * Home-grid position among the generated products (lib/catalog/copy.ts
   * catalogRank: lower first; a tie goes after the generated ones). Unset: after
   * all of them, in this file's order.
   */
  rank?: number;
  vendor:
    | {
        platform: "yoycol";
        productId: string;
        /**
         * "usa": a blank Yoycol prints in the US (the Gildan 5000 Classics, SPU 2MTXMD79), so it
         * arrives in about 1–2 weeks (vendorDelivery["yoycol-usa"]) instead of the overseas 3–4.
         */
        printedIn?: "usa";
        /** "case": the iPhone cases (Yoycol TPU cases, 6 days to make + overseas shipping), vendorDelivery["yoycol-case"]. */
        delivery?: "case";
      }
    | {
        platform: "printful";
        productTemplate: string;
      };
  images: string[] | Record<string, string[]>;
  /**
   * Per-color image set to show instead of `images` when a "back" option is
   * set to "Plain" (lib/product-page.ts): same shape as `images`, just with
   * the back-print photo(s) swapped for a plain-back mockup. A color missing
   * here keeps the regular `images` (no plain-back mockup yet).
   */
  plainBackImages?: Record<string, string[]>;
  shipping: {
    name: string;
    cost: number;
  };
  freeShippingMode?: boolean;
  /** Shown as a label on the card and product page when the item isn't 100% cotton. */
  fabricNote?: string;
  /** One line under the size picker (fabric and fit), as on the line-up's pages. */
  sizeNote?: string;
  /**
   * Retired: off the home grid, its URL redirects (next.config.ts) and new
   * checkouts are refused. It stays here so orders from checkouts started
   * before it was retired still map to a supplier and royalty.
   */
  retired?: { redirectTo: string };
  /** Home-page collection: a product in one is shown in that section, not in the main grid. */
  collection?: "classic-tees";
  /**
   * Replaced by the generated catalog product with the SAME id (lib/catalog):
   * that one gets the page, the card and new checkouts. This entry is kept only
   * so checkouts started before the switch still map to their old supplier.
   */
  superseded?: true;
  /**
   * Temporarily off sale: off the home grid, its page says it's coming back
   * soon (no price, no buy button) and new checkouts are refused. Orders from
   * checkouts started before still go to the supplier. Delete the line to bring
   * the product back.
   */
  comingSoon?: { message: string };
  /** The artwork, for the artist credit. Leave unset when the artist isn't known. */
  design?: ProductDesign;
  /**
   * Photos per value of the "text" option (the city versions of one shirt), the way `images` is
   * per colour. A text without an entry shows `images`. Server pages, feeds and emails all read it
   * through getProductImages(product, color, text).
   */
  textImages?: Record<string, string[]>;
  /**
   * Products whose "text" decides the shirt colour (only those pairs exist, so there is no separate
   * colour picker): text value -> colour name. The colour is added to the ordered item's options
   * (build-items.ts) and shown under the Text picker.
   */
  textColors?: Record<string, string>;
  /**
   * Off sale until this switch is on (lib/preview-flags.ts: env MOP_<flag>=1). Not on the home page, the
   * Places pages, the sitemap or the feeds; its page and new checkouts say not found. Orders already paid
   * (a webhook) are not affected.
   */
  previewFlag?: PreviewFlag;
  /**
   * Option values that are off until a preview switch is on: option name -> value -> flag. A value whose switch is
   * off is not offered (page, feeds, Meta checkout) and checkout refuses it (use `liveOptions`).
   */
  valueFlags?: Record<string, Record<string, PreviewFlag>>;
  /** Combinations with no print template: not offered on the page, refused at checkout. */
  unavailable?: Record<string, string>[];
  /**
   * Desktop-only faint left/right ghost copies behind the page
   * (app/[productId]/CatalogProductView.tsx `Ghost`), normally the same URL
   * as the big photo (images[0]/[1]) - looks right when that's already a
   * background-removed cutout (the site's usual erasebg-transformed*.png
   * convention).
   *   - unset / true: the default above (images[0]/[1]).
   *   - false: off (a product whose own photos are a full scene/backdrop,
   *     e.g. a Yoycol mockup, where reusing them as a ghost looks wrong).
   *   - { [color]: path }: a dedicated cutout per color/images-key, used
   *     instead of images[0] (e.g. supersize-alpaca-tee's model cutouts -
   *     the gallery photo itself keeps its studio backdrop, only the ghost
   *     uses the cutout).
   */
  pageBackground?: boolean | Record<string, string>;
};

export type Delivery = {
  /** Total time to the customer (production + shipping), shown on the card and product page. */
  text: string;
  /** The same window in business days, for Stripe Checkout's delivery_estimate. */
  minBusinessDays: number;
  maxBusinessDays: number;
  /** How long making and packing takes, before it ships (the order confirmation email's timeline). */
  production: string;
};

// Per supplier: Yoycol makes each piece to order (~10–12 days) before ~8–15 days of shipping;
// Printful prints and ships from the US in about 1–2 weeks. Yoycol's US-printed blank (the Gildan
// 5000 Classic Tees, "Men's T-Shirt Printed in USA") is quicker: "yoycol-usa" (John 2026-12-05).
export type DeliveryKey = Product["vendor"]["platform"] | "yoycol-usa" | "yoycol-case";

export const vendorDelivery: Record<DeliveryKey, Delivery> = {
  yoycol: {
    text: "Made to order, arrives in about 3–4 weeks",
    minBusinessDays: 18,
    maxBusinessDays: 27,
    production: "about 10–12 days",
  },
  "yoycol-usa": {
    text: "Made to order, arrives in about 1–2 weeks",
    minBusinessDays: 5,
    maxBusinessDays: 12,
    production: "about 2–5 days",
  },
  // Yoycol case SPUs: 6 days to make, then YunExpress 7-15 business days to the US.
  "yoycol-case": {
    text: "Made to order, arrives in about 2–3 weeks",
    minBusinessDays: 13,
    maxBusinessDays: 21,
    production: "about 6 days",
  },
  printful: {
    text: "Made to order, arrives in about 1–2 weeks",
    minBusinessDays: 5,
    maxBusinessDays: 13,
    production: "2–5 business days",
  },
};

/** Which vendorDelivery entry a legacy product uses. */
export const deliveryKey = (product: Product): DeliveryKey =>
  product.vendor.platform === "yoycol" && product.vendor.delivery === "case"
    ? "yoycol-case"
    : product.vendor.platform === "yoycol" && product.vendor.printedIn === "usa"
      ? "yoycol-usa"
      : product.vendor.platform;

export const getDelivery = (product: Product) => vendorDelivery[deliveryKey(product)];

export const getProductImages = (
  { images, textImages, options: { color: colorOptions = [] } }: Product,
  color: string | undefined = colorOptions[0],
  text?: string
) => (text && textImages?.[text]) || (Array.isArray(images) ? images : images[color]);

/** On sale for new visitors: not hidden behind a preview switch that is off (lib/preview-flags.ts). */
export const isLiveProduct = (p: Pick<Product, "previewFlag">, env?: Record<string, string | undefined>) =>
  isPreviewLive(p.previewFlag, env);

/** A product's options with the values behind a switch that is off removed. */
export const liveOptions = (
  p: Pick<Product, "options" | "valueFlags">,
  env?: Record<string, string | undefined>
): Product["options"] => {
  if (!p.valueFlags) return p.options;
  return Object.fromEntries(
    Object.entries(p.options).map(([name, values]) => [
      name,
      values?.filter((v) => isPreviewLive(p.valueFlags?.[name]?.[v], env)),
    ])
  ) as Product["options"];
};

/** The shirt colour a text version comes in (products with `textColors`), else undefined. */
export const colorForText = (p: Pick<Product, "textColors">, text: string | undefined) =>
  text ? p.textColors?.[text] : undefined;

/**
 * Every combination of a product's options (e.g. each size, or each
 * color x size for a multi-colour one like the Supersize Alpaca Tee), in
 * option-declaration order. Shared by the product page (lib/product-page.ts),
 * the feeds (lib/google-feed.ts) and Meta Shops checkout (lib/orders/meta-checkout.ts)
 * so a product with more than one option (not just `size`) is covered everywhere.
 */
/** Does this pick match one of the product's `unavailable` combinations? */
export const isUnavailable = (p: Product, opts: Record<string, unknown>) =>
  !!p.unavailable?.some((u) => Object.entries(u).every(([k, v]) => opts[k] === v));

export const legacyVariantCombos = (p: Product): Record<string, string>[] => {
  const options = Object.fromEntries(
    Object.entries(liveOptions(p)).filter((e): e is [string, string[]] => !!e[1]?.length)
  );
  return Object.keys(options).reduce<Record<string, string>[]>(
    (acc, name) => acc.flatMap((o) => options[name].map((v) => ({ ...o, [name]: v }))),
    [{}]
  ).filter((o) => !isUnavailable(p, o));
};

/** The design for the current selection (option name → chosen value). */
export const getProductDesignId = (
  product: Product,
  selected: Record<string, string | undefined> = {}
): DesignId | undefined => {
  const { design } = product;
  if (!design) return undefined;
  if (typeof design === "string") return design;
  const values = (product.options as Record<string, string[] | undefined>)[
    design.option
  ];
  const value = selected[design.option] ?? values?.[0];
  return (value && design.designs[value]) || design.fallback;
};

/** The item price for a size (before shipping): its `sizePrices` entry, else `price`. */
export const getItemPrice = ({ price, sizePrices }: Product, size?: string) =>
  (size ? sizePrices?.[size] : undefined) ?? price;

/** Price + shipping, for a size when the price depends on it (no size: the base `price`). */
export const getBaseTotalPrice = (product: Product, size?: string) =>
  parseFloat((product.shipping.cost / 100 + getItemPrice(product, size)).toFixed(2));

/** What the customer pays now: the base total, or the sale price inside the sale window (lib/sale.ts). */
export const getTotalPrice = (product: Product, size?: string, now: number = saleClockNow()) =>
  salePriceFor(product.id, size, getBaseTotalPrice(product, size), now);

/** "$45" for a picked size or a one-price product, else "From $45" (as the catalog's priceLabel). */
export const getPriceLabel = (product: Product, size?: string, now: number = saleClockNow()) => {
  if (size || !product.sizePrices) return `$${getTotalPrice(product, size, now)}`;
  const totals = (product.options.size ?? []).map((s) => getTotalPrice(product, s, now));
  const min = Math.min(getTotalPrice(product, undefined, now), ...totals);
  const max = Math.max(getTotalPrice(product, undefined, now), ...totals);
  return min === max ? `$${min}` : `From $${min}`;
};

const products: { products: Product[] } = {
  products: [
    {
      id: "clouds-in-sky-shirt",
      // Old stock sky: back when John re-saves the new design in Yoycol (2026-10-12).
      comingSoon: { message: "Coming back soon with a new sky" },
      title: "Clouds In Sky Shirt",
      description:
        "Bring the sky everywhere you go with this all‑over cloud print T‑shirt!\n\n- Fabric: 100% cotton\n- Regular fit with classic O‑neck\n- Fabric weight: 190 g/m²",
      options: {
        size: ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL"],
      },
      price: 28.48,
      vendor: {
        platform: "yoycol",
        productId: "ID LRVV1",
      },
      images: [
        "/images/clouds-in-sky-shirt/erasebg-transformed(3).png",
        "/images/clouds-in-sky-shirt/erasebg-transformed (2).png",

        // "/images/clouds-in-sky-shirt/erasebg-transformed.png",
        // "/images/clouds-in-sky-shirt/erasebg-transformed (5).png",

        // "/images/clouds-in-sky-shirt/0.jpeg",
        // "/images/clouds-in-sky-shirt/1.jpeg",
        // "/images/clouds-in-sky-shirt/2.jpeg",
        // "/images/clouds-in-sky-shirt/3.jpeg",
        // "/images/clouds-in-sky-shirt/4.jpeg",
        // "/images/clouds-in-sky-shirt/5.jpeg",
        // "/images/clouds-in-sky-shirt/6.jpeg",
        // "/images/clouds-in-sky-shirt/7.jpeg",
      ],
      shipping: {
        name: "Standard Shipping",
        cost: 752,
      },
      freeShippingMode: true,
    },
    {
      id: "supersize-alpaca-tee",
      // Big alpaca, collar to hem, front; rabbit logo + wordmark on the back
      // (lib/orders/yoycol-config.ts yoycolColorProducts). 3 colourways, one
      // all-over print design per colour, all on the same White AOP O-neck
      // blank (3MTXVYM32). John art-directed; original alpaca sketch by
      // an anonymous artist (lib/artists.ts "smoking-alpaca").
      title: "Supersize Alpaca Tee",
      description:
        "The big alpaca, collar to hem. Rabbit logo and MODERN ORANGE PINEAPPLE on the back.\n\n- All-over print, 100% cotton\n- Regular fit with classic O-neck\n- Fabric weight: 190 g/m²\n- Made to order, ships in about 3-4 weeks",
      // Item price set so the displayed total (item + $7.52 shipping,
      // freeShippingMode) equals $44.76 - the same displayed price as the
      // other all-overs (John, approved launch 11/08).
      price: 37.24,
      unavailable: [{ color: "Space", back: "Plain" }], // no plain-back template for Space yet (yoycol-config.ts)
      options: {
        color: ["White", "Sky", "Black", "Space"],
        // Back print (John, approved 11/08): "Logo" (rabbit + wordmark, the
        // design pictured) or "Plain" (no back print), same price. Yoycol
        // design codes per (color, back) in lib/orders/yoycol-config.ts.
        back: ["Logo", "Plain"],
        size: ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL"],
      },
      vendor: {
        platform: "yoycol",
        // 3 colourways / designCodes on one SPU - see yoycolColorProducts
        // (lib/orders/yoycol-config.ts) for White/Sky/Black -> PY8DV/PY7X7/PY8EN.
        productId: "SPU 3MTXVYM32 (3 colourways)",
      },
      design: "smoking-alpaca",
      // Order: model-wearing (front, back), then the flat-lay (front, back) -
      // Yoycol regenerated the model shots 11/08 after John set them as each
      // template's default mockup (still not exposed by the Open API itself;
      // pulled via the website template endpoint instead - see
      // ~/code/_handoff/2026-11-07-big-alpaca-allover/mockups-model/).
      images: {
        White: [
          "/images/supersize-alpaca-tee/white-model-front.webp",
          "/images/supersize-alpaca-tee/white-model-back.webp",
          "/images/supersize-alpaca-tee/white-front.webp",
          "/images/supersize-alpaca-tee/white-back.webp",
        ],
        Sky: [
          "/images/supersize-alpaca-tee/sky-model-front.webp",
          "/images/supersize-alpaca-tee/sky-model-back.webp",
          "/images/supersize-alpaca-tee/sky-front.webp",
          "/images/supersize-alpaca-tee/sky-back.webp",
        ],
        Black: [
          "/images/supersize-alpaca-tee/black-real-front.webp",
          "/images/supersize-alpaca-tee/black-model-front.webp",
          "/images/supersize-alpaca-tee/black-model-back.webp",
          "/images/supersize-alpaca-tee/black-front.webp",
          "/images/supersize-alpaca-tee/black-back.webp",
        ],
        Space: [
          "/images/supersize-alpaca-tee/space-backdrop-front-2.webp", // John 12/28: real shirt on the backdrop, front only
        ],
      },
      // Same 4 photos per color, but the model-back photo is the plain-back
      // mockup (Yoycol, pulled 11/08 via the website template endpoint - see
      // ~/code/_handoff/2026-11-07-big-alpaca-allover/mockups-model/). No
      // plain-back flat-lay yet, so that photo stays the Logo one.
      plainBackImages: {
        White: [
          "/images/supersize-alpaca-tee/white-model-front.webp",
          "/images/supersize-alpaca-tee/white-model-back-plain.webp",
          "/images/supersize-alpaca-tee/white-front.webp",
        ],
        Sky: [
          "/images/supersize-alpaca-tee/sky-model-front.webp",
          "/images/supersize-alpaca-tee/sky-model-back-plain.webp",
          "/images/supersize-alpaca-tee/sky-front.webp",
        ],
        Black: [
          "/images/supersize-alpaca-tee/black-real-front.webp",
          "/images/supersize-alpaca-tee/black-model-front.webp",
          "/images/supersize-alpaca-tee/black-model-back-plain.webp",
          "/images/supersize-alpaca-tee/black-front.webp",
        ],
        Space: [
          "/images/supersize-alpaca-tee/space-backdrop-front-2.webp", // John 12/28: real shirt on the backdrop, front only
        ],
      },
      shipping: {
        name: "Standard Shipping",
        cost: 752,
      },
      freeShippingMode: true,
      sizeNote: "True to size: order your normal size.",
      // Back on (John, 11/08), per color: a transparent cut-out of the model
      // shot's FRONT photo (rembg/bria-rmbg, background removed locally; same
      // erasebg-transformed*.png convention as the rest of the site), since
      // the model photos themselves keep their studio backdrop and reusing
      // them as-is for the ghost (the default behavior) would fade in a grey
      // rectangle, not a silhouette.
      pageBackground: {
        White: "/images/supersize-alpaca-tee/white-erasebg-transformed.png",
        Sky: "/images/supersize-alpaca-tee/sky-erasebg-transformed.png",
        Black: "/images/supersize-alpaca-tee/black-erasebg-transformed.png",
      },
    },
    {
      id: "clouds-skater-dress",
      title: "All‑Over Clouds Skater Dress",
      description:
        "Dress to impress with this all‑over cloud print skater dress!\n\n- 78% polyester / 22% elastane\n- Fabric weight: 6.78 oz/yd² (230 g/m²), may vary ±5%\n- Smooth, elastic fabric\n- Mid‑thigh flared skirt with elastic waistline\n- Overlock seams & cover‑stitch hem",
      options: {
        size: ["XS", "S", "M", "L", "XL", "2XL", "3XL"],
      },
      price: 51.01,
      vendor: {
        platform: "printful",
        productTemplate: "73677360",
      },
      images: [
        "/images/clouds-skater-dress/all-over-print-skater-dress-white-front.png",
        "/images/clouds-skater-dress/all-over-print-skater-dress-white-back.png",
        // "/images/clouds-skater-dress/erasebg-transformed(8).png",
        // "/images/clouds-skater-dress/erasebg-transformed.png",
        // "/images/clouds-skater-dress/erasebg-transformed (6).png",
        // "/images/clouds-skater-dress/erasebg-transformed (4).png",
        // "/images/clouds-skater-dress/erasebg-transformed (7).png",
        // "/images/clouds-skater-dress/all-over-print-skater-dress-white-back-6817d7c9a62ed.jpg",
        // "/images/clouds-skater-dress/all-over-print-skater-dress-white-back-6817d7c9a643a.jpg",
        // "/images/clouds-skater-dress/all-over-print-skater-dress-white-back-6817d7c9a6395.jpg",
        // "/images/clouds-skater-dress/all-over-print-skater-dress-white-back-6817d7c9a6759.jpg",
        // "/images/clouds-skater-dress/all-over-print-skater-dress-white-front-6817d7c9a5cd6.jpg",
        // "/images/clouds-skater-dress/all-over-print-skater-dress-white-front-6817d7c9a5e53.jpg",
        // "/images/clouds-skater-dress/all-over-print-skater-dress-white-front-6817d7c9a5f8a.jpg",
        // "/images/clouds-skater-dress/all-over-print-skater-dress-white-front-6817d7c9a60b4.jpg",
        // "/images/clouds-skater-dress/all-over-print-skater-dress-white-front-6817d7c9a656f.jpg",
        // "/images/clouds-skater-dress/all-over-print-skater-dress-white-front-6817d7c9a6612.jpg",
        // "/images/clouds-skater-dress/all-over-print-skater-dress-white-left-6817d7c9a64da.jpg",
        // "/images/clouds-skater-dress/all-over-print-skater-dress-white-right-6817d7c9a61ef.jpg",
        // "/images/clouds-skater-dress/all-over-print-skater-dress-white-right-6817d7c9a66b8.jpg",
      ],
      shipping: {
        name: "Flat Rate",
        cost: 399,
      },
      freeShippingMode: true,
      fabricNote: "Not cotton: 78% polyester",
      // Now a real Printful sync product in catalog.json (480725889), same URL and $55 (2026-10-12).
      superseded: true,
    },
    {
      id: "pelican-beanie-t-shirt",
      title: "Pelican With Beanie T Shirt",
      description:
        "Yes, this really is the coolest Pelican you have ever met.  Wearing a beanie and with a sly, devilish grin this shirt will surely have heads turning!\n\n- Fabric: 100% cotton\n-  Taped neck and shoulders\n- Fabric weight: 170-180 g/m²",
      options: {
        size: ["S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL"],
        color: ["Yellow", "Light Blue", "White"],
      },
      price: 22.31,
      vendor: {
        platform: "printful",
        productTemplate: "85446338",
      },
      // Every colour of this tee is the beanie pelican.
      design: "pelican-beanie",
      // Replaced by the Pelican Tee's Grind Beanie style (John, 2026-10-12).
      retired: { redirectTo: "/classic-pelican-tee?color=Military%20Green" },
      images: {
        Yellow: [
          "/images/pelican-beanie-t-shirt/erasebg-transformed(11).png",
          // "/images/pelican-beanie-t-shirt/daisy/il_1588xN.6686801694_cpd5.webp",
          // "/images/pelican-beanie-t-shirt/daisy/il_1588xN.6686801682_bqee.webp",
        ],
        "Light Blue": [
          "/images/pelican-beanie-t-shirt/erasebg-transformed(10).png",
          // "/images/pelican-beanie-t-shirt/light-blue/il_1588xN.6734837877_7y1l.webp",
          // "/images/pelican-beanie-t-shirt/light-blue/il_1588xN.6734837865_ht7s.webp",
        ],
        White: [
          "/images/pelican-beanie-t-shirt/erasebg-transformed(9).png",
          // "/images/pelican-beanie-t-shirt/white/il_1588xN.6686801766_2ahp.webp",
          // "/images/pelican-beanie-t-shirt/white/il_1588xN.6686801752_4apr.webp",
        ],
      },
      shipping: {
        name: "Flat Rate",
        cost: 469,
      },
      freeShippingMode: true,
    },
    {
      id: "blue-sky-cotton-shorts",
      // The original sky shorts, back on sale through Yoycol (template "Clouds Cotton
      // Shorts", lib/orders/yoycol-config.ts). John kept these over the Printful Sky
      // Shorts, which are retired in lib/catalog/retired.ts and redirect here (2026-10-16).
      title: "Blue Sky Cotton Shorts",
      description:
        "Royal blue sky and white clouds, on soft cotton shorts.\n\n- Fabric: 100% cotton\n- Regular fit\n- Side pocket, back pocket, elastic waist\n- Fabric weight: 245 g/m²",
      // No measurements from Yoycol yet, so no Size guide: fabric and fit only.
      sizeNote: "100% cotton. True to size, size up for a longer, below-the-knee fit",
      options: {
        size: ["S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL"],
      },
      // $45 with the 14.53 shipping (free-shipping model); 4XL $47 and 5XL $49 (John, 2026-10-20;
      // were $40 / $42 / $44 from 2026-10-16).
      // 2026-10-24 (John, "Go"): non-round, mixed endings site-wide; the shorts end in .43 →
      // $44.43 total (29.90 + 14.53 shipping), 4XL $46.43, 5XL $48.43.
      price: 29.9,
      sizePrices: { "4XL": 31.9, "5XL": 33.9 },
      // Where the Printful Sky Shorts sat in the full card list (catalog rank 2). On the
      // home page they're 3rd, among the first cards (lib/catalog/copy.ts `featured`).
      rank: 2,
      vendor: {
        platform: "yoycol",
        productId: "ID QL5U7",
      },
      // Royal blue with white clouds (John 12/28, template QL5U7): Yoycol's own photos. The older photos show the lighter pair.
      images: ["/images/blue-sky-cotton-shorts/royal-front.webp", "/images/blue-sky-cotton-shorts/royal-back.webp", "/images/blue-sky-cotton-shorts/royal-detail.webp", "/images/blue-sky-cotton-shorts/royal-hem.webp"],
      pageBackground: false,
      shipping: {
        name: "Standard Shipping",
        cost: 1453,
      },
      freeShippingMode: true,
    },
    {
      id: "curious-otter-allover-tee",
      // Yoycol all-over tee (templates QLAS7 / QLAR2 since 12/29 (QL5SJ / QL5SG before), lib/orders/yoycol-config.ts), fulfilled by
      // Yoycol, NOT Printful: the order webhook makes an unpaid Yoycol order for John to pay.
      // A nature/wildlife all-over like the sky tees (John 11/19), not a city/souvenir shirt.
      // Item price + $7.52 shipping (free-shipping model) = $44.76, the other all-overs' price.
      title: "Curious Otter All-Over Tee",
      description:
        "A sea otter floating in calm blue water, front and centre, under a soft foggy sky that fades down the whole shirt. The water carries on around the back, with MOP handwritten in the corner.\n\n- All-over print, 100% cotton\n- Regular fit with classic O-neck\n- Fabric weight: 190 g/m²\n- Made to order, ships in about 3-4 weeks",
      price: 37.24,
      options: {
        // Text (12/28): "No text" (QLAS7) is the default; "Morro Bay" is QLAR2, the same shirt
        // with the name beside the otter. Same price.
        text: ["No text", "Morro Bay"],
        size: ["XS", "S", "M", "L", "XL", "2XL"],
      },
      vendor: {
        platform: "yoycol",
        productId: "SPU 3MTXVYM32 / design QLAS7 (No text), QLAR2 (Morro Bay)",
      },
      design: "curious-otter",
      // Yoycol's own model mockups for the template (Open API product_templates/17637696 (QLAS7) and 17637658 (QLAR2), 2026-12-29).
      images: [
        "/images/curious-otter-allover-tee/model-front-bright.webp",
        "/images/curious-otter-allover-tee/model-back-bright.webp",
      ],
      textImages: {
        "No text": ["/images/curious-otter-allover-tee/model-front-bright.webp", "/images/curious-otter-allover-tee/model-back-bright.webp"],
        "Morro Bay": ["/images/curious-otter-allover-tee/morro-bay-model-front-bright.webp", "/images/curious-otter-allover-tee/model-back-bright.webp"],
      },
      shipping: {
        name: "Standard Shipping",
        cost: 752,
      },
      freeShippingMode: true,
      sizeNote: "True to size: order your normal size.",
      pageBackground: false,
    },
    {
      id: "shooting-star-allover-tee",
      // Yoycol all-over tee (template QLHVH, lib/orders/yoycol-config.ts), John 12/28. Same blank, price and one-size-up shift as the
      // Curious Otter. The star is the Original Star: $1.50 royalty.
      title: "Shooting Star All-Over Tee",
      description:
        "The shooting star, lit up on a real night sky with a crescent moon. The stars carry on around the back, with MOP handwritten in the corner.\n\n- All-over print, 100% cotton\n- Regular fit with classic O-neck\n- Fabric weight: 190 g/m²\n- Made to order, ships in about 3-4 weeks",
      price: 37.24,
      options: { size: ["XS", "S", "M", "L", "XL", "2XL"] },
      vendor: { platform: "yoycol", productId: "SPU 3MTXVYM32 / design QLHVH" },
      design: "night-star",
      images: ["/images/shooting-star-allover-tee/model-front-3.webp", "/images/shooting-star-allover-tee/model-back.webp"],
      shipping: { name: "Standard Shipping", cost: 752 },
      freeShippingMode: true,
      sizeNote: "True to size: order your normal size.",
      pageBackground: false,
    },
    {
      id: "milky-way-allover-tee",
      // Yoycol all-over tee (template QL6G1, lib/orders/yoycol-config.ts), John 12/28. Same blank, price and one-size-up shift as the
      // Curious Otter. ESO photo, CC BY 4.0: the credit comes from the design (lib/artists.ts). No royalty.
      title: "Milky Way All-Over Tee",
      description:
        "The Milky Way, photographed for real and printed edge to edge. The stars carry on around the back, with MOP handwritten in the corner.\n\n- All-over print, 100% cotton\n- Regular fit with classic O-neck\n- Fabric weight: 190 g/m²\n- Made to order, ships in about 3-4 weeks",
      price: 37.24,
      options: { size: ["XS", "S", "M", "L", "XL", "2XL"] },
      vendor: { platform: "yoycol", productId: "SPU 3MTXVYM32 / design QL6G1" },
      design: "milky-way",
      images: ["/images/milky-way-allover-tee/model-front.webp", "/images/milky-way-allover-tee/model-back.webp"],
      shipping: { name: "Standard Shipping", cost: 752 },
      freeShippingMode: true,
      sizeNote: "True to size: order your normal size.",
      pageBackground: false,
    },
    {
      id: "carlsbad-allover-tee",
      // Yoycol all-over tee (template QL6HU, lib/orders/yoycol-config.ts), John 12/28: his own Leica photo of the beach stairs. Same blank,
      // price and one-size-up shift as the Curious Otter. The small pelican is JCM's: $1.50 royalty.
      title: "Carlsbad All-Over Tee",
      description:
        "The stairs down to the beach in Carlsbad, printed edge to edge, with the pelican on the chest. The view carries on around the back, with MOP handwritten in the corner.\n\n- All-over print, 100% cotton\n- Regular fit with classic O-neck\n- Fabric weight: 190 g/m²\n- Made to order, ships in about 3-4 weeks",
      price: 37.24,
      options: { size: ["XS", "S", "M", "L", "XL", "2XL"] },
      vendor: { platform: "yoycol", productId: "SPU 3MTXVYM32 / design QL6HU" },
      design: "pelican-classic",
      images: ["/images/carlsbad-allover-tee/model-front-2.webp", "/images/carlsbad-allover-tee/model-back-2.webp"],
      shipping: { name: "Standard Shipping", cost: 752 },
      freeShippingMode: true,
      sizeNote: "True to size: order your normal size.",
      pageBackground: false,
    },
    {
      id: "oceanside-pelican-allover-tee",
      // Yoycol all-over tee (template QL694, lib/orders/yoycol-config.ts), John 12/28. Same blank, price and one-size-up shift as the
      // Curious Otter. The pelican is JCM's: $1.50 royalty.
      title: "Oceanside Pelican All-Over Tee",
      description:
        "The pelican on his piling in a big blue Oceanside sky, clouds printed edge to edge, with a seagull soaring across the back and MOP handwritten in the corner.\n\n- All-over print, 100% cotton\n- Regular fit with classic O-neck\n- Fabric weight: 190 g/m²\n- Made to order, ships in about 3-4 weeks",
      price: 37.24,
      options: { size: ["XS", "S", "M", "L", "XL", "2XL"] },
      vendor: { platform: "yoycol", productId: "SPU 3MTXVYM32 / design QL694" },
      design: "pelican-classic",
      images: ["/images/oceanside-pelican-allover-tee/model-front-2.webp", "/images/oceanside-pelican-allover-tee/model-back-2.webp"],
      shipping: { name: "Standard Shipping", cost: 752 },
      freeShippingMode: true,
      sizeNote: "True to size: order your normal size.",
      pageBackground: false,
    },
    {
      id: "classic-big-alpaca-tee",
      collection: "classic-tees",
      // Gildan 5000 via Yoycol (SPU 2MTXMD79 / template Q9815, lib/orders/yoycol-config.ts). $27.73, $29.73 in 2XL, free shipping:
      // shipping cost 0 (Yoycol's ~$6.19 US shipping comes out of the price).
      title: "Big Alpaca Classic Tee",
      description:
        "The big alpaca, centered on the chest, shades on.\n\n- Classic Tee: Gildan heavyweight cotton, printed in the USA\n- Color: Natural\n- Made to order, ships in about 1-2 weeks",
      price: 27.73,
      sizePrices: { "2XL": 29.73 },
      options: { size: ["S", "M", "L", "XL", "2XL"] },
      vendor: { platform: "yoycol", productId: "SPU 2MTXMD79 / design Q9815", printedIn: "usa" },
      design: "smoking-alpaca",
      images: ["/images/classic-big-alpaca-tee/real-front-2.webp", "/images/classic-big-alpaca-tee/front.webp", "/images/classic-big-alpaca-tee/model-front.webp"],
      shipping: { name: "Free shipping", cost: 0 },
      freeShippingMode: true,
      pageBackground: false,
    },
    {
      id: "classic-ufo-desert-alpaca-tee",
      collection: "classic-tees",
      // Gildan 5000 via Yoycol (SPU 2MTXMD79 / template Q9824, lib/orders/yoycol-config.ts). $27.73, $29.73 in 2XL, free shipping:
      // shipping cost 0 (Yoycol's ~$6.19 US shipping comes out of the price).
      title: "UFO Desert Visitors Alpaca Classic Tee",
      description:
        "An alpaca in shades under a desert sunset, with a UFO on a visit. Out of this world.\n\n- Classic Tee: Gildan heavyweight cotton, printed in the USA\n- Color: Light Blue (Palm Springs: Light Gold)\n- Made to order, ships in about 1-2 weeks",
      price: 27.73,
      sizePrices: { "2XL": 29.73 },
      // Text (12/28): "No city" is today's shirt (Q9824) and the default; "Palm Springs" is QL4V5 on Light Gold, with cream and navy lettering so it reads
      // (lib/orders/yoycol-config.ts yoycolTextProducts). Same price.
      options: { text: ["No city", "Palm Springs"], size: ["S", "M", "L", "XL", "2XL"] },
      vendor: { platform: "yoycol", productId: "SPU 2MTXMD79 / design Q9824 (No city), QL4V5 (Palm Springs, Light Gold)", printedIn: "usa" },
      design: "smoking-alpaca",
      images: ["/images/classic-ufo-desert-alpaca-tee/light-blue-front.webp", "/images/classic-ufo-desert-alpaca-tee/light-blue-model-front.webp"],
      textImages: {
        "No city": ["/images/classic-ufo-desert-alpaca-tee/light-blue-front.webp", "/images/classic-ufo-desert-alpaca-tee/light-blue-model-front.webp"],
        "Palm Springs": ["/images/classic-ufo-desert-alpaca-tee/palm-springs-gold-front.webp", "/images/classic-ufo-desert-alpaca-tee/palm-springs-gold-model-front.webp"],
      },
      shipping: { name: "Free shipping", cost: 0 },
      freeShippingMode: true,
      pageBackground: false,
    },
    {
      id: "classic-ufo-floatie-alpaca-tee",
      collection: "classic-tees",
      // Gildan 5000 via Yoycol (SPU 2MTXMD79 / template Q981F, lib/orders/yoycol-config.ts). $27.73, $29.73 in 2XL, free shipping:
      // shipping cost 0 (Yoycol's ~$6.19 US shipping comes out of the price).
      title: "UFO Floatie Abduction Alpaca Classic Tee",
      description:
        "An alpaca floating in the ocean on a floatie, getting abducted by a UFO. Out of this world.\n\n- Classic Tee: Gildan heavyweight cotton, printed in the USA\n- Color: Light Pink\n- Made to order, ships in about 1-2 weeks",
      price: 27.73,
      sizePrices: { "2XL": 29.73 },
      options: { size: ["S", "M", "L", "XL", "2XL"] },
      vendor: { platform: "yoycol", productId: "SPU 2MTXMD79 / design Q981F", printedIn: "usa" },
      design: "smoking-alpaca",
      images: ["/images/classic-ufo-floatie-alpaca-tee/light-pink-front.webp", "/images/classic-ufo-floatie-alpaca-tee/light-pink-model-front.webp"],
      shipping: { name: "Free shipping", cost: 0 },
      freeShippingMode: true,
      pageBackground: false,
    },
    {
      id: "classic-star-tee",
      collection: "classic-tees",
      // Gildan 5000 via Yoycol (SPU 2MTXMD79 / template QKRTE Natural / QKRTG White, lib/orders/yoycol-config.ts). $27.73, $29.73 in 2XL, free shipping:
      // shipping cost 0 (Yoycol's ~$6.19 US shipping comes out of the price).
      title: "Star Classic Tee",
      description:
        "The original MOP star, coloured bright yellow, front and center.\n\n- Classic Tee: Gildan heavyweight cotton, printed in the USA\n- Colors: Natural, White\n- Made to order, ships in about 1-2 weeks",
      price: 27.73,
      sizePrices: { "2XL": 29.73 },
      options: { color: ["Natural", "White"], size: ["S", "M", "L", "XL", "2XL"] },
      vendor: { platform: "yoycol", productId: "SPU 2MTXMD79 / design QKRTE (Natural), QKRTG (White)", printedIn: "usa" },
      design: "original-star",
      images: {
        Natural: ["/images/classic-star-tee/natural-front-small.webp"],
        White: ["/images/classic-star-tee/white-front-small.webp"],
      },
      shipping: { name: "Free shipping", cost: 0 },
      freeShippingMode: true,
      pageBackground: false,
    },
    {
      id: "classic-shooting-star-tee",
      collection: "classic-tees",
      // PREVIEW (John 12/28): off sale until MOP_SHOOTING_STAR=1 (lib/preview-flags.ts). Gildan 5000 via Yoycol (SPU 2MTXMD79;
      // templates QKW76 No text / QKTPM Los Angeles / QKTPP Joshua Tree, lib/orders/yoycol-config.ts yoycolTextProducts).
      // The text decides the colour: No text is Navy, the two city versions are Black. $27.73 is SUGGESTED, not confirmed by John.
      title: "Shooting Star Classic Tee",
      description:
        "A shooting star with a long trail, front and center. Pick no text, Los Angeles or Joshua Tree.\n\n- Classic Tee: Gildan heavyweight cotton, printed in the USA\n- Colors: Navy with no text, Black with a city\n- Made to order, ships in about 1-2 weeks",
      price: 27.73,
      sizePrices: { "2XL": 29.73 },
      options: { text: ["No text", "Los Angeles", "Joshua Tree"], size: ["S", "M", "L", "XL", "2XL"] },
      vendor: { platform: "yoycol", productId: "SPU 2MTXMD79 / design QKW76 (No text, Navy), QKTPM (Los Angeles, Black), QKTPP (Joshua Tree, Black)", printedIn: "usa" },
      design: "original-star",
      images: ["/images/classic-shooting-star-tee/no-text-front.webp"],
      textImages: {
        "No text": ["/images/classic-shooting-star-tee/no-text-front.webp"],
        "Los Angeles": ["/images/classic-shooting-star-tee/los-angeles-front.webp"],
        "Joshua Tree": ["/images/classic-shooting-star-tee/joshua-tree-front.webp"],
      },
      textColors: { "No text": "Navy", "Los Angeles": "Black", "Joshua Tree": "Black" },
      previewFlag: "shooting-star",
      shipping: { name: "Free shipping", cost: 0 },
      freeShippingMode: true,
      pageBackground: false,
    },
    {
      id: "classic-bolt-tee",
      collection: "classic-tees",
      // Gildan 5000 via Yoycol (SPU 2MTXMD79; template QKTNY for every colour, lib/orders/yoycol-config.ts). $27.73, $29.73 in 2XL, free shipping:
      // shipping cost 0 (Yoycol's ~$6.19 US shipping comes out of the price). Replaces the Printful Bolt Tee (original-star-tee, retired 12/05).
      // Navy and Black (12/28, template QKTNY) are off until MOP_NEW_CLASSICS=1 (valueFlags, lib/preview-flags.ts).
      title: "Bolt Classic Tee",
      description: `The MOP bolt, bright yellow, front and center.\n\n- Classic Tee: Gildan heavyweight cotton, printed in the USA\n- Colors: ${NEW_CLASSICS_ON ? "White, Red, Navy, Black" : "White, Red"}\n- Made to order, ships in about 1-2 weeks`,
      price: 27.73,
      sizePrices: { "2XL": 29.73 },
      options: { color: ["White", "Red", "Navy", "Black"], size: ["S", "M", "L", "XL", "2XL"] },
      valueFlags: { color: { Navy: "new-classics", Black: "new-classics" } },
      vendor: { platform: "yoycol", productId: "SPU 2MTXMD79 / design QKTNY (White, Red, Navy, Black)", printedIn: "usa" },
      images: {
        White: ["/images/classic-bolt-tee/white-front-small.webp", "/images/classic-bolt-tee/white-model-front-small.webp"],
        Red: ["/images/classic-bolt-tee/red-front-small.webp", "/images/classic-bolt-tee/red-model-front-small.webp"],
        Navy: ["/images/classic-bolt-tee/navy-front.jpg"],
        Black: ["/images/classic-bolt-tee/black-front.webp", "/images/classic-bolt-tee/black-model-front.webp"],
      },
      shipping: { name: "Free shipping", cost: 0 },
      freeShippingMode: true,
      pageBackground: false,
    },
    {
      id: "classic-pineapple-tee",
      collection: "classic-tees",
      // NEW (12/28): off sale until MOP_NEW_CLASSICS=1. Gildan 5000 via Yoycol (SPU 2MTXMD79 / template QKLWY, White first (John 12/28) and Natural,
      // lib/orders/yoycol-config.ts). Same price and sizes as the other Classic Tees: $27.73, $29.73 in 2XL, free shipping.
      title: "Pineapple Classic Tee",
      description:
        "A pineapple in sunglasses with a pink straw, floating on a pink and white ring, with Modern Orange Pineapple lettered underneath.\n\n- Classic Tee: Gildan heavyweight cotton, printed in the USA\n- Colors: White, Natural\n- Made to order, ships in about 1-2 weeks",
      price: 27.73,
      sizePrices: { "2XL": 29.73 },
      options: { color: ["White", "Natural"], size: ["S", "M", "L", "XL", "2XL"] },
      vendor: { platform: "yoycol", productId: "SPU 2MTXMD79 / design QKLWY (White, Natural)", printedIn: "usa" },
      images: {
        White: ["/images/classic-pineapple-tee/white-front.webp", "/images/classic-pineapple-tee/white-model-front.webp"],
        Natural: ["/images/classic-pineapple-tee/front.jpg"],
      },
      previewFlag: "new-classics",
      shipping: { name: "Free shipping", cost: 0 },
      freeShippingMode: true,
      pageBackground: false,
    },
    {
      id: "classic-nolli-tee",
      collection: "classic-tees",
      // Gildan 5000 via Yoycol (SPU 2MTXMD79; template QCFET for all colours since 12/06 (was QC8VP/QC8VT/QC8VU), lib/orders/yoycol-config.ts). $27.73, $29.73 in 2XL,
      // free shipping: shipping cost 0 (Yoycol's ~$6.19 US shipping comes out of the price). Replaces the Printful Comfort Colors
      // Nolli Extra Fancy Tee (nolli-extra-fancy-tee, retired 12/05).
      title: "Mr. Buckley's Nolli Classic Tee",
      description:
        "Mr. Buckley's Nolli, Extra Fancy.\n\n- Classic Tee: Gildan heavyweight cotton, printed in the USA\n- Colors: White, Natural, Sand\n- Made to order, ships in about 1-2 weeks",
      price: 27.73,
      sizePrices: { "2XL": 29.73 },
      options: { color: ["White", "Natural", "Sand"], size: ["S", "M", "L", "XL", "2XL"] },
      vendor: { platform: "yoycol", productId: "SPU 2MTXMD79 / design QCFET (all colours)", printedIn: "usa" },
      images: {
        White: ["/images/classic-nolli-tee/white-front.9404c9aa.webp", "/images/classic-nolli-tee/white-model-front.4f7f7b31.webp"],
        Natural: ["/images/classic-nolli-tee/natural-front.55b98920.webp"],
        Sand: ["/images/classic-nolli-tee/sand-front.4a7f4009.webp"],
      },
      shipping: { name: "Free shipping", cost: 0 },
      freeShippingMode: true,
      pageBackground: false,
    },
    {
      id: "classic-pelican-tee",
      collection: "classic-tees",
      // Gildan 5000 via Yoycol (SPU 2MTXMD79 / template QKLV9 Natural / QKLXA Military Green with the beanie, lib/orders/yoycol-config.ts). $27.73, $29.73 in 2XL, free shipping:
      // shipping cost 0 (Yoycol's ~$6.19 US shipping comes out of the price).
      title: "Pelican Classic Tee",
      description:
        "The MOP pelican, perched on its post.\n\n- Classic Tee: Gildan heavyweight cotton, printed in the USA\n- Colors: Natural, Military Green (the beanie pelican)\n- Made to order, ships in about 1-2 weeks",
      price: 27.73,
      sizePrices: { "2XL": 29.73 },
      options: { color: ["Natural", "Military Green"], size: ["S", "M", "L", "XL", "2XL"] },
      vendor: { platform: "yoycol", productId: "SPU 2MTXMD79 / design QKLV9 (Natural), QKLXA (Military Green, beanie)", printedIn: "usa" },
      design: "pelican-classic",
      images: {
        Natural: ["/images/classic-pelican-tee/natural-front.webp", "/images/classic-pelican-tee/natural-model-front.webp"],
        "Military Green": ["/images/classic-pelican-tee/military-green-front.jpg", "/images/classic-pelican-tee/military-green-model-front.jpg"],
      },
      shipping: { name: "Free shipping", cost: 0 },
      freeShippingMode: true,
      pageBackground: false,
    },
    {
      id: "classic-oceanside-pelican-tee",
      collection: "classic-tees",
      // Gildan 5000 via Yoycol (SPU 2MTXMD79 / template QKMWX Natural, lib/orders/yoycol-config.ts). Same price and sizes as the
      // other Classic Tees: $27.73, $29.73 in 2XL, free shipping (shipping cost 0). Natural only. The pelican is JCM's: $1.50 royalty.
      title: "Oceanside Pelican Classic Tee",
      description:
        "The MOP pelican on a piling with Oceanside in script.\n\n- Classic Tee: Gildan heavyweight cotton, printed in the USA\n- Color: Natural\n- Made to order, ships in about 1-2 weeks",
      price: 27.73,
      sizePrices: { "2XL": 29.73 },
      options: { size: ["S", "M", "L", "XL", "2XL"] },
      vendor: { platform: "yoycol", productId: "SPU 2MTXMD79 / design QKMWX", printedIn: "usa" },
      design: "pelican-classic",
      images: ["/images/classic-oceanside-pelican-tee/front.webp", "/images/classic-oceanside-pelican-tee/model-front.webp"],
      sizeNote: "True to size: order your normal size.",
      shipping: { name: "Free shipping", cost: 0 },
      freeShippingMode: true,
      pageBackground: false,
    },
    {
      id: "classic-la-jolla-sea-lion-tee",
      collection: "classic-tees",
      // Gildan 5000 via Yoycol (SPU 2MTXMD79 / template QKTQN Natural, lib/orders/yoycol-config.ts). Same price and sizes as the
      // other Classic Tees: $27.73, $29.73 in 2XL, free shipping (shipping cost 0). Sold from /places/la-jolla, not the home page.
      title: "La Jolla Sea Lion Classic Tee",
      description:
        "A sea lion in sunglasses, soaking up the sun on the rocks, with La Jolla in script beside him.\n\n- Classic Tee: Gildan heavyweight cotton, printed in the USA\n- Color: Natural\n- Made to order, ships in about 1-2 weeks",
      price: 27.73,
      sizePrices: { "2XL": 29.73 },
      options: { size: ["S", "M", "L", "XL", "2XL"] },
      vendor: { platform: "yoycol", productId: "SPU 2MTXMD79 / design QKTQN", printedIn: "usa" },
      images: ["/images/classic-la-jolla-sea-lion-tee/front.webp"],
      shipping: { name: "Free shipping", cost: 0 },
      freeShippingMode: true,
      pageBackground: false,
    },
    {
      id: "classic-joshua-tree-ufo-tee",
      collection: "classic-tees",
      // Gildan 5000 via Yoycol (SPU 2MTXMD79 / template Q8UWH, Light Blue; lib/orders/yoycol-config.ts). Same price and sizes as the
      // other Classic Tees. Sold from /places/joshua-tree, not the home page.
      title: "Joshua Tree UFO Classic Tee",
      description:
        "A UFO beaming up a tortoise over the boulders, with Joshua Tree, California underneath.\n\n- Classic Tee: Gildan heavyweight cotton, printed in the USA\n- Color: Light Blue\n- Made to order, ships in about 1-2 weeks",
      price: 27.73,
      sizePrices: { "2XL": 29.73 },
      options: { size: ["S", "M", "L", "XL", "2XL"] },
      vendor: { platform: "yoycol", productId: "SPU 2MTXMD79 / design Q8UWH", printedIn: "usa" },
      images: ["/images/classic-joshua-tree-ufo-tee/light-blue-front.webp"],
      shipping: { name: "Free shipping", cost: 0 },
      freeShippingMode: true,
      pageBackground: false,
    },
    {
      id: "classic-naples-rabbit-tee",
      collection: "classic-tees",
      // Gildan 5000 via Yoycol (SPU 2MTXMD79 / template QLTE4, Forest and Navy, lib/orders/yoycol-config.ts). Same price and sizes as the
      // other Classic Tees: $27.73, $29.73 in 2XL, free shipping (shipping cost 0). Sold from /places/naples, not the home page.
      title: "Naples Rabbit Classic Tee",
      description:
        "The classy rabbit in a monocle, orange bow tie and tuxedo, swinging a golf club with the ball flying off, with Naples, Florida in script.\n\n- Classic Tee: Gildan heavyweight cotton, printed in the USA\n- Colors: Forest, Navy\n- Made to order, ships in about 1-2 weeks",
      price: 27.73,
      sizePrices: { "2XL": 29.73 },
      options: { color: ["Forest", "Navy"], size: ["S", "M", "L", "XL", "2XL"] },
      vendor: { platform: "yoycol", productId: "SPU 2MTXMD79 / design QLTE4 (Forest, Navy)", printedIn: "usa" },
      design: "classy-rabbit",
      images: {
        Forest: ["/images/classic-naples-rabbit-tee/forest-front-v7.webp", "/images/classic-naples-rabbit-tee/forest-model-front-v7.webp"],
        Navy: ["/images/classic-naples-rabbit-tee/navy-front-v7.webp", "/images/classic-naples-rabbit-tee/navy-model-front-v7.webp"],
      },
      shipping: { name: "Free shipping", cost: 0 },
      freeShippingMode: true,
      pageBackground: false,
    },
    {
      id: "classic-rabbit-tee",
      collection: "classic-tees",
      // Gildan 5000 via Yoycol (SPU 2MTXMD79 / template QKRTB Sand / QL3RU Navy, lib/orders/yoycol-config.ts). $27.73, $29.73 in 2XL, free shipping:
      // shipping cost 0 (Yoycol's ~$6.19 US shipping comes out of the price).
      title: "Rabbit Classic Tee",
      description:
        "The classy rabbit in a monocle and orange bow tie.\n\n- Classic Tee: Gildan heavyweight cotton, printed in the USA\n- Colors: Sand, Navy\n- Made to order, ships in about 1-2 weeks",
      price: 27.73,
      sizePrices: { "2XL": 29.73 },
      options: { color: ["Sand", "Navy"], size: ["S", "M", "L", "XL", "2XL"] },
      vendor: { platform: "yoycol", productId: "SPU 2MTXMD79 / design QKRTB (Sand), QL3RU (Navy)", printedIn: "usa" },
      design: "classy-rabbit",
      images: {
        Sand: ["/images/classic-rabbit-tee/sand-front.webp", "/images/classic-rabbit-tee/sand-model-front.webp"],
        Navy: ["/images/classic-rabbit-tee/navy-front.webp", "/images/classic-rabbit-tee/navy-model-front.webp"],
      },
      shipping: { name: "Free shipping", cost: 0 },
      freeShippingMode: true,
      pageBackground: false,
    },
    {
      id: "sea-lion-phone-case",
      // Yoycol TPU phone case (SPUs and templates per iPhone series: lib/orders/yoycol-config.ts PHONE_CASE_TEMPLATES). $24.67, free shipping:
      // shipping cost 0 (Yoycol's ~$5.75 US shipping comes out of the price).
      title: "Sea Lion Phone Case",
      description:
        "A sea lion in sunglasses on a rock off the coast, soaking up the sun.\n\n- Fits iPhone 14 to 17 only (no Android yet)\n- Clear slim TPU case, glossy back print\n- Made to order, ships in about 2-3 weeks",
      price: 24.67,
      options: { model: ["iPhone 14", "iPhone 14 Plus", "iPhone 14 Pro", "iPhone 14 Pro Max", "iPhone 15", "iPhone 15 Plus", "iPhone 15 Pro", "iPhone 15 Pro Max", "iPhone 16", "iPhone 16 Plus", "iPhone 16 Pro", "iPhone 16 Pro Max", "iPhone 17", "iPhone 17 Air", "iPhone 17 Pro", "iPhone 17 Pro Max"] },
      vendor: { platform: "yoycol", productId: "SPU 2ACPPG23 / 2ACPPG37 / 2ACPPG35", delivery: "case" },
      images: ["/images/sea-lion-phone-case/in-hand.webp", "/images/sea-lion-phone-case/single.webp", "/images/sea-lion-phone-case/iphone-16.webp", "/images/sea-lion-phone-case/iphone-17.webp"],
      shipping: { name: "Free shipping", cost: 0 },
      freeShippingMode: true,
      sizeNote: "Pick your exact iPhone model. This case fits iPhone 14, 15, 16 and 17 models only.",
      pageBackground: false,
    },
    {
      id: "pelican-clouds-phone-case",
      // Yoycol TPU phone case (SPUs and templates per iPhone series: lib/orders/yoycol-config.ts PHONE_CASE_TEMPLATES). $24.67, free shipping:
      // shipping cost 0 (Yoycol's ~$5.75 US shipping comes out of the price).
      title: "Pelican Clouds Phone Case",
      description:
        "The MOP pelican, perched on its post in a blue cloudy sky.\n\n- Fits iPhone 14 to 17 only (no Android yet)\n- Clear slim TPU case, glossy back print\n- Made to order, ships in about 2-3 weeks",
      price: 24.67,
      options: { model: ["iPhone 14", "iPhone 14 Plus", "iPhone 14 Pro", "iPhone 14 Pro Max", "iPhone 15", "iPhone 15 Plus", "iPhone 15 Pro", "iPhone 15 Pro Max", "iPhone 16", "iPhone 16 Plus", "iPhone 16 Pro", "iPhone 16 Pro Max", "iPhone 17", "iPhone 17 Air", "iPhone 17 Pro", "iPhone 17 Pro Max"] },
      vendor: { platform: "yoycol", productId: "SPU 2ACPPG23 / 2ACPPG37 / 2ACPPG35", delivery: "case" },
      design: "pelican-classic",
      images: ["/images/pelican-clouds-phone-case/in-hand.webp", "/images/pelican-clouds-phone-case/single.webp", "/images/pelican-clouds-phone-case/iphone-16.webp", "/images/pelican-clouds-phone-case/iphone-17.webp"],
      shipping: { name: "Free shipping", cost: 0 },
      freeShippingMode: true,
      sizeNote: "Pick your exact iPhone model. This case fits iPhone 14, 15, 16 and 17 models only.",
      pageBackground: false,
    },
    {
      id: "rabbit-phone-case",
      // Yoycol TPU phone case (SPUs and templates per iPhone series: lib/orders/yoycol-config.ts PHONE_CASE_TEMPLATES). $24.67, free shipping:
      // shipping cost 0 (Yoycol's ~$5.75 US shipping comes out of the price).
      title: "Rabbit Phone Case",
      description:
        "The classy rabbit in a monocle and orange bow tie, in a gold portrait frame.\n\n- Fits iPhone 14 to 17 only (no Android yet)\n- Clear slim TPU case, glossy back print\n- Made to order, ships in about 2-3 weeks",
      price: 24.67,
      options: { model: ["iPhone 14", "iPhone 14 Plus", "iPhone 14 Pro", "iPhone 14 Pro Max", "iPhone 15", "iPhone 15 Plus", "iPhone 15 Pro", "iPhone 15 Pro Max", "iPhone 16", "iPhone 16 Plus", "iPhone 16 Pro", "iPhone 16 Pro Max", "iPhone 17", "iPhone 17 Air", "iPhone 17 Pro", "iPhone 17 Pro Max"] },
      vendor: { platform: "yoycol", productId: "SPU 2ACPPG23 / 2ACPPG37 / 2ACPPG35", delivery: "case" },
      design: "classy-rabbit",
      images: ["/images/rabbit-phone-case/in-hand.webp", "/images/rabbit-phone-case/single.webp", "/images/rabbit-phone-case/iphone-16.webp", "/images/rabbit-phone-case/iphone-17.webp"],
      shipping: { name: "Free shipping", cost: 0 },
      freeShippingMode: true,
      sizeNote: "Pick your exact iPhone model. This case fits iPhone 14, 15, 16 and 17 models only.",
      pageBackground: false,
    },
    {
      id: "sea-otter-phone-case",
      // Yoycol TPU phone case (SPUs and templates per iPhone series: lib/orders/yoycol-config.ts PHONE_CASE_TEMPLATES). $24.67, free shipping:
      // shipping cost 0 (Yoycol's ~$5.75 US shipping comes out of the price).
      title: "Sea Otter Phone Case",
      description:
        "A sea otter floating in calm blue water, looking right at you.\n\n- Fits iPhone 14 to 17 only (no Android yet)\n- Clear slim TPU case, glossy back print\n- Made to order, ships in about 2-3 weeks",
      price: 24.67,
      options: { model: ["iPhone 14", "iPhone 14 Plus", "iPhone 14 Pro", "iPhone 14 Pro Max", "iPhone 15", "iPhone 15 Plus", "iPhone 15 Pro", "iPhone 15 Pro Max", "iPhone 16", "iPhone 16 Plus", "iPhone 16 Pro", "iPhone 16 Pro Max", "iPhone 17", "iPhone 17 Air", "iPhone 17 Pro", "iPhone 17 Pro Max"] },
      vendor: { platform: "yoycol", productId: "SPU 2ACPPG23 / 2ACPPG37 / 2ACPPG35", delivery: "case" },
      design: "curious-otter",
      images: ["/images/sea-otter-phone-case/in-hand.webp", "/images/sea-otter-phone-case/single.webp", "/images/sea-otter-phone-case/iphone-16.webp", "/images/sea-otter-phone-case/iphone-17.webp"],
      shipping: { name: "Free shipping", cost: 0 },
      freeShippingMode: true,
      sizeNote: "Pick your exact iPhone model. This case fits iPhone 14, 15, 16 and 17 models only.",
      pageBackground: false,
    },
  ],
};

export default products;
