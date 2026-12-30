// Which Yoycol design each Yoycol-made product orders. A designCode is the id of
// a saved Product Template in John's Yoycol dashboard; it changes whenever he
// re-saves a design, so the codes can be overridden without a code change:
//
//   YOYCOL_DESIGN_CODES="clouds-in-sky-shirt=ABCDE,blue-sky-cotton-shorts=FGHIJ"
//
// SKUs are Yoycol's ADS-<spu>-00000-<colour hex>-<size> (all three AOP bases are White).

export type YoycolProduct = {
  /** Yoycol product (SPU) code. */
  spu: string;
  designCode: string;
  /** Base colour hex in the SKU. */
  colorHex: string;
  /** What the dashboard template is called, for John. */
  templateName: string;
  /** Classic Tees: the SKU carries the template id (ADS-<spu>-<designCode>-<colorHex>-<size>) instead of 00000. */
  designInSku?: boolean;
};

/** Classic Tees (Gildan 5000, Yoycol SPU 2MTXMD79): SKU = ADS-2MTXMD79-<template id>-<colour hex>-<size>. */
export const CLASSIC_TEE_SPU = "2MTXMD79";
const classic = (designCode: string, colorHex: string, templateName: string): YoycolProduct => ({
  spu: CLASSIC_TEE_SPU,
  designCode,
  colorHex,
  templateName,
  designInSku: true,
});
export const CLASSIC_NATURAL = "E8E7E0";
export const CLASSIC_SAND = "C5B9AC";
/** Gildan 5000 Light Blue and Light Pink, from Yoycol's variant list (valueRgb #B3C6E7, #F6CAD2). */
export const CLASSIC_LIGHT_BLUE = "B3C6E7";
export const CLASSIC_LIGHT_PINK = "F6CAD2";
/** Light Gold (valueRgb #F2B150). Orange and teal lettering vanish on it: use art made for gold (test/legibility.test.ts). */
export const CLASSIC_LIGHT_GOLD = "F2B150";
/** Gildan 5000 Military Green, from Yoycol's variant list (valueRgb #63655A, e.g. SKU ADS-2MTXMD79-QCFET-63655A-L). */
export const CLASSIC_MILITARY_GREEN = "63655A";

export const yoycolProducts: Record<string, YoycolProduct> = {
  // Template 13559492 "Clouds In Sky Shirt", tee 3MTXVYM32 (Yoycol API, read 2026-10-11).
  "clouds-in-sky-shirt": {
    spu: "3MTXVYM32",
    designCode: "LRVV1",
    colorHex: "FFFFFF",
    templateName: "Clouds In Sky Shirt",
  },
  // Template QLAS7 "Curious Otter All-Over" (12/29: brighter artwork; 12/28 version was QL5SJ, before that Q46Q2), same tee blank
  // 3MTXVYM32 (Yoycol Open API, read 2026-11-19). Fulfilled by Yoycol: the Stripe
  // webhook creates an UNPAID Yoycol order (John pays it) and never calls Printful.
  "curious-otter-allover-tee": {
    spu: "3MTXVYM32",
    designCode: "QLAS7",
    colorHex: "FFFFFF",
    templateName: "Curious Otter All-Over",
  },
  // Shooting star all-over (John 12/28; 12/29 centred art): template QLHVH (was QL5XP), black thread.
  "shooting-star-allover-tee": {
    spu: "3MTXVYM32",
    designCode: "QLHVH",
    colorHex: "FFFFFF",
    templateName: "Shooting Star All-Over",
  },
  // Milky Way all-over (John 12/28): template QL6G1, black thread.
  "milky-way-allover-tee": {
    spu: "3MTXVYM32",
    designCode: "QL6G1",
    colorHex: "FFFFFF",
    templateName: "Milky Way All-Over",
  },
  // Carlsbad all-over (John 12/28): template QL6HU, white thread.
  "carlsbad-allover-tee": {
    spu: "3MTXVYM32",
    designCode: "QL6HU",
    colorHex: "FFFFFF",
    templateName: "Carlsbad All-Over",
  },
  // Oceanside pelican all-over (John 12/28): template QL694 (12/28 late: new back with the handwritten MOP; was QKRU1).
  "oceanside-pelican-allover-tee": {
    spu: "3MTXVYM32",
    designCode: "QL694",
    colorHex: "FFFFFF",
    templateName: "Oceanside All-Over v5C - Clouds Balanced - Seagull Back",
  },
  // Classic Tees (John 11/29): template ids confirmed from a real Yoycol order.
  "classic-big-alpaca-tee": classic("Q9815", CLASSIC_NATURAL, "Big Alpaca Centered - Natural"),
  "classic-ufo-desert-alpaca-tee": classic("Q9824", CLASSIC_LIGHT_BLUE, "UFO Desert Visitors Alpaca No City - Light Blue"),
  // Light Pink since 12/28 (was Natural): same template, the colour is in the SKU.
  "classic-ufo-floatie-alpaca-tee": classic("Q981F", CLASSIC_LIGHT_PINK, "UFO Floatie Abduction Alpaca No City - Light Pink"),
  "classic-star-tee": classic("QKRTE", CLASSIC_NATURAL, "Star - Natural"),
  // Bolt Classic (John 12/05): White is the default colour; Red is in classicColorways.
  "classic-bolt-tee": classic("QKTNY", "FFFFFF", "Bolt Classic - White"),
  // Nolli Classic (John 12/05): White is the default colour; Natural and Sand are in classicColorways.
  "classic-nolli-tee": classic("QCFET", "FFFFFF", "Nolli Classic v2 (bigger print)"),
  // QKLV9 = the smaller print, placed lower (12/28); the old big print was Q97YQ.
  "classic-pelican-tee": classic("QKLV9", CLASSIC_NATURAL, "Pelican - Natural"),
  "classic-oceanside-pelican-tee": classic("QKMWX", CLASSIC_NATURAL, "Oceanside Pelican - Natural"),
  // QKRTB = the smaller print, placed lower (12/28); the old big print was Q97BN. Navy is in classicColorways.
  "classic-rabbit-tee": classic("QKRTB", CLASSIC_SAND, "Rabbit - Sand"),
  // Joshua Tree UFO tortoise (John 12/28): template Q8UWH on Light Blue.
  "classic-joshua-tree-ufo-tee": classic("Q8UWH", CLASSIC_LIGHT_BLUE, "Joshua Tree UFO Tortoise - Light Blue"),
  // La Jolla sea lion (John 12/28): template QKTQN, Natural.
  "classic-la-jolla-sea-lion-tee": classic("QKTQN", CLASSIC_NATURAL, "La Jolla Sea Lion - Natural"),
  // Naples golf rabbit (John 12/30: waist-up rabbit with the ball flying off, template QLTE4; was QLHUF, QLH7Z, QL3LR): one template for both colours; Forest is the default (first colour), Navy is in classicColorways.
  "classic-naples-rabbit-tee": classic("QLTE4", "193129", "Naples golf waist up v7 - Forest"),
  // Pineapple Classic (12/28, behind MOP_NEW_CLASSICS): template QKLWY; White is the default, Natural is in classicColorways.
  "classic-pineapple-tee": classic("QKLWY", "FFFFFF", "Pineapple - White"),
  // Template QL5U7 (12/28: royal blue, white clouds; was 13560173 / LRWGN), shorts 3MPXZT40.
  "blue-sky-cotton-shorts": {
    spu: "3MPXZT40",
    designCode: "QL5U7",
    colorHex: "FFFFFF",
    templateName: "Clouds Cotton Shorts",
  },
};

/** "a=X, b=Y" -> { a: "X", b: "Y" }. */
export const parseDesignCodes = (raw: string | undefined) =>
  Object.fromEntries(
    (raw ?? "")
      .split(/[,\n]/)
      .map((pair) => pair.split("=").map((s) => s.trim()))
      .filter(([k, v]) => k && v)
  ) as Record<string, string>;

/**
 * Extra garment colours of a Classic Tee. Yoycol saves one garment colour per template
 * ("Designed Colors"), so each colour is its own template: same art and placement, copied
 * from the Natural one and switched to the colour (2026-12-05). The default colour (Natural)
 * is the entry in yoycolProducts; the SKU is still ADS-<spu>-<template>-<colour hex>-<size>.
 *   YOYCOL_DESIGN_CODES="classic-star-tee:White=ABCDE"
 */
export const classicColorways: Record<string, Record<string, YoycolProduct>> = {
  // Template QKLXA "beanie-pelican" Military Green (saved 12/26/2026, read from John's Yoycol dashboard). Military Green only.
  "classic-pelican-tee": {
    "Military Green": classic("QKLXA", CLASSIC_MILITARY_GREEN, "Beanie Pelican - Military Green"),
  },
  // Forest = 193129 in the editor's colour list (Yoycol SPU 2MTXMD79).
  "classic-naples-rabbit-tee": {
    Forest: classic("QLTE4", "193129", "Naples golf waist up v7 - Forest"),
    Navy: classic("QLTE4", "222953", "Naples golf waist up v7 - Navy"),
  },
  "classic-pineapple-tee": {
    White: classic("QKLWY", "FFFFFF", "Pineapple - White"),
    Natural: classic("QKLWY", CLASSIC_NATURAL, "Pineapple - Natural"),
  },
  // Navy (12/28): its own template, QL3RU, whose art has the white outline.
  "classic-rabbit-tee": {
    Sand: classic("QKRTB", CLASSIC_SAND, "Rabbit - Sand"),
    Navy: classic("QL3RU", "222953", "Rabbit - Navy"),
  },
  // The 11 inch star (12/28): QKRTE Natural, QKRTG White. The old big prints were Q97Z7 / QC6AZ.
  "classic-star-tee": {
    White: classic("QKRTG", "FFFFFF", "Star Classic - White"),
  },
  // One template, QKTNY (the smaller print with the white outline, 12/28), for every colour. The old big prints were QC6B8 White / QC6F6 Red.
  "classic-bolt-tee": {
    White: classic("QKTNY", "FFFFFF", "Bolt Classic - White"),
    Red: classic("QKTNY", "FF0000", "Bolt Classic - Red"),
    // Template QKTNY "Bolt Classic - Navy" (12/28, behind MOP_NEW_CLASSICS). Navy = 222953 (CLASSIC_NAVY, below), as on the Shooting Star.
    Navy: classic("QKTNY", "222953", "Bolt Classic - Navy"),
    Black: classic("QKTNY", "000000", "Bolt Classic - Black"),
  },
  // Template QCFET (12/06/2026, print 12% bigger) for every colour: one template covers all colours/sizes of SPU 2MTXMD79.
  // Old templates QC8VP / QC8VT / QC8VU (White / Natural / Sand) are kept on Yoycol for rollback.
  "classic-nolli-tee": {
    White: classic("QCFET", "FFFFFF", "Nolli Classic v2 - White"),
    Natural: classic("QCFET", CLASSIC_NATURAL, "Nolli Classic v2 - Natural"),
    Sand: classic("QCFET", CLASSIC_SAND, "Nolli Classic v2 - Sand"),
  },
};

/**
 * "Text" versions of one product (the city editions): each text value is its own saved template, and on a
 * Classic Tee its own garment colour (the SKU is ADS-2MTXMD79-<template>-<colour hex>-<size>). Read by buildItem
 * for the product's "text" option; a text that is not listed here, or whose entry has no colorHex, cannot be bought.
 *
 * Colour hexes are from Yoycol's variant list for SPU 2MTXMD79 (batch-2026-12-06/rollback/yoycol-QCFET-NEW-template.json,
 * "valueRgb"): Black 000000, Navy 222953, Natural E8E7E0.
 *
 * To add a text: save the template in Yoycol, add its entry under
 * `texts` here, add the value to the product's `options.text` (and `textImages`) in public/products.ts, and add the
 * option's old value to lib/catalog/added.ts so existing links and feed ids keep working. Until the template exists
 * there is nothing to add: no dead option is shown.
 */
export type YoycolTextVersion = YoycolProduct & {
  /** Garment colour name, shown with the order. */
  color?: string;
  /** Set false (or leave colorHex empty) for a pair whose colour hex is not confirmed: it cannot be bought. */
  buyable?: boolean;
};
export type YoycolTextProduct = {
  /** The text a missing or older "text" means (what the product sold as before the option existed). */
  defaultText: string;
  texts: Record<string, YoycolTextVersion>;
};

export const CLASSIC_BLACK = "000000";
/** Gildan 5000 Navy, from Yoycol's variant list (valueRgb #222953). */
export const CLASSIC_NAVY = "222953";

const classicText = (designCode: string, colorHex: string, color: string, templateName: string): YoycolTextVersion => ({
  ...classic(designCode, colorHex, templateName),
  color,
});

export const yoycolTextProducts: Record<string, YoycolTextProduct> = {
  "classic-shooting-star-tee": {
    defaultText: "No text",
    texts: {
      "No text": classicText("QKW76", CLASSIC_NAVY, "Navy", "Shooting Star - No text - Navy"),
      "Los Angeles": classicText("QKTPM", CLASSIC_BLACK, "Black", "Shooting Star - Los Angeles - Black"),
      "Joshua Tree": classicText("QKTPP", CLASSIC_BLACK, "Black", "Shooting Star - Joshua Tree - Black"),
    },
  },
  "classic-ufo-desert-alpaca-tee": {
    defaultText: "No city",
    texts: {
      "No city": classicText("Q9824", CLASSIC_LIGHT_BLUE, "Light Blue", "UFO Desert Visitors Alpaca No City - Light Blue"),
      "Palm Springs": classicText("QL4V5", CLASSIC_LIGHT_GOLD, "Light Gold", "UFO Desert Visitors Alpaca Palm Springs - Light Gold"),
    },
  },
  // Curious Otter (12/29, brighter artwork): QLAS7 no text, QLAR2 with Morro Bay beside the otter; same blank and SKU. Before: QL5SJ / QL5SG (12/28), Q46Q2 / QL4E8 (rabbit logo and Morro Rock badge on the back).
  "curious-otter-allover-tee": {
    defaultText: "No text",
    texts: {
      "No text": {
        spu: "3MTXVYM32",
        designCode: "QLAS7",
        colorHex: "FFFFFF",
        templateName: "Curious Otter All-Over",
      },
      "Morro Bay": {
        spu: "3MTXVYM32",
        designCode: "QLAR2",
        colorHex: "FFFFFF",
        templateName: "Curious Otter All-Over (Morro Bay)",
      },
    },
  },
};

/** The Yoycol template for a product's text, or undefined when the text is unknown or its colour is not confirmed. */
export const yoycolForText = (
  slug: string,
  text: string | undefined,
  env: Record<string, string | undefined> = process.env
): YoycolTextVersion | undefined => {
  const product = yoycolTextProducts[slug];
  if (!product) return undefined;
  const key = text ?? product.defaultText;
  // own keys only: "__proto__" or "constructor" are not texts
  const version = Object.prototype.hasOwnProperty.call(product.texts, key) ? product.texts[key] : undefined;
  if (!version || version.buyable === false || !version.colorHex) return undefined;
  const codes = parseDesignCodes(env.YOYCOL_DESIGN_CODES);
  // "<slug>:<text>=CODE", or for the default text also the plain "<slug>=CODE" every product already accepts
  const override = codes[`${slug}:${key}`] ?? (key === product.defaultText ? codes[slug] : undefined);
  return override ? { ...version, designCode: override } : version;
};

export const yoycolFor = (
  slug: string,
  env: Record<string, string | undefined> = process.env,
  color?: string
): YoycolProduct | undefined => {
  const codes = parseDesignCodes(env.YOYCOL_DESIGN_CODES);
  const colorway = color ? classicColorways[slug]?.[color] : undefined;
  if (colorway) {
    const override = codes[`${slug}:${color}`];
    return override ? { ...colorway, designCode: override } : colorway;
  }
  const base = yoycolProducts[slug];
  if (!base) return undefined;
  const override = codes[slug];
  return override ? { ...base, designCode: override } : base;
};

export const yoycolSku = (p: YoycolProduct, size: string) =>
  `ADS-${p.spu}-${p.designInSku ? p.designCode : "00000"}-${p.colorHex}-${size.toUpperCase()}`;

// --- Multi-colourway Yoycol products (one SPU, one designCode per colour) ---
//
// Unlike the single-colour products above, a colourway here is a different
// all-over print design (the garment itself is always white - the print
// covers it), so the SKU's colour segment stays FFFFFF for every colourway;
// only designCode changes. Override with
//   YOYCOL_DESIGN_CODES="supersize-alpaca-tee:White=NEWCODE"
// (falls back to a plain "<slug>=CODE" override applied to every colour, then
// to the colour's saved code below).

export type YoycolColorProduct = {
  spu: string;
  templateName: string;
  colors: Record<string, { colorHex: string; backs: Record<string, string> }>;
};

export const yoycolColorProducts: Record<string, YoycolColorProduct> = {
  // Templates 17055006 (White/PY8DV), 17054489 (Sky/PY7X7), 17055032
  // (Black/PY8EN), tee 3MTXVYM32 (Yoycol Open API, read 2026-11-07). All
  // three are the same blank (White AOP O-neck tee); the colourway is the
  // print design, so colorHex is FFFFFF for every one.
  //
  // Back (John, 11/08): "Logo" (rabbit + wordmark, the original design above)
  // or "Plain" (no back print), same price. Plain-back design codes read from
  // the Yoycol Open API 2026-11-08: White/PYBUK, Sky/PYBUN, Black/PYBUF.
  "supersize-alpaca-tee": {
    spu: "3MTXVYM32",
    templateName: "Supersize Alpaca",
    colors: {
      White: { colorHex: "FFFFFF", backs: { Logo: "PY8DV", Plain: "PYBUK" } },
      Sky: { colorHex: "FFFFFF", backs: { Logo: "PY7X7", Plain: "PYBUN" } },
      Black: { colorHex: "FFFFFF", backs: { Logo: "PY8EN", Plain: "PYBUF" } },
      // Space (John 12/08): template Q56B1, same blank. Logo back only (no plain-back template yet).
      Space: { colorHex: "FFFFFF", backs: { Logo: "Q56B1" } },
    },
  },
};

export const yoycolForColor = (
  slug: string,
  color: string | undefined,
  back: string | undefined,
  env: Record<string, string | undefined> = process.env
): YoycolProduct | undefined => {
  const base = yoycolColorProducts[slug];
  const variant = color ? base?.colors[color] : undefined;
  const backKey = back ?? (variant ? Object.keys(variant.backs)[0] : undefined);
  const savedCode = variant && backKey ? variant.backs[backKey] : undefined;
  if (!base || !variant || !savedCode) return undefined;
  const codes = parseDesignCodes(env.YOYCOL_DESIGN_CODES);
  const designCode =
    codes[`${slug}:${color}:${backKey}`] ?? codes[`${slug}:${color}`] ?? codes[slug] ?? savedCode;
  return { spu: base.spu, designCode, colorHex: variant.colorHex, templateName: base.templateName };
};

// --- Customer size -> Yoycol size (ship one size up; John, 2026-11-07) ---
//
// Yoycol's fit for this template runs small, so every order goes out one
// size above what the customer picked (S orders as M, M as L, ... 3XL as
// 4XL). There's no size above 4XL to shift 4XL into, so a 4XL order is NOT
// shifted and is flagged for John to confirm by hand (see the order email's
// neck-label TODO note - same unresolved "no server-side extra step" spot).
//
// Keyed on the BLANK, not the product, so any new design on it gets the shift
// too (the Curious Otter was added 11/19 without it; fixed 12/25).
export const YOYCOL_RUNS_SMALL_SPUS: ReadonlySet<string> = new Set(["3MTXVYM32"]);
export const SUPERSIZE_ALPACA_SIZE_ORDER = ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL"];

export const yoycolSizeShiftUp = (
  size: string,
  order: readonly string[] = SUPERSIZE_ALPACA_SIZE_ORDER
): { size: string; shifted: boolean; atTop: boolean } => {
  const idx = order.indexOf(size.toUpperCase());
  if (idx === -1 || idx === order.length - 1) {
    // Unknown size, or already the top of the chart: nothing to shift into.
    return { size, shifted: false, atTop: idx === order.length - 1 };
  }
  return { size: order[idx + 1], shifted: true, atTop: false };
};

// --- iPhone cases (John 12/27): Yoycol "Case TPU" products, back print on clear TPU ---
//
// One site product per design, with a `model` option. Yoycol sells one SPU per series, and each
// design needs one saved template per series, so model -> series -> (spu, designCode).
// The case SKU has no design and no colour: ADS-<spu>-00000-FFFFFF-<model label>
// (confirmed from the live iPhone 16 template: "ADS-2ACPPG37-00000-FFFFFF-iPhone 16").

export type PhoneSeries = "14-15" | "16" | "17";

export const PHONE_SERIES_SPU: Record<PhoneSeries, string> = {
  "14-15": "2ACPPG23",
  "16": "2ACPPG37",
  "17": "2ACPPG35",
};

/** Site model option value -> the series (SPU) that covers it. Order = the picker's order. */
export const PHONE_MODELS: Record<string, PhoneSeries> = {
  "iPhone 14": "14-15",
  "iPhone 14 Plus": "14-15",
  "iPhone 14 Pro": "14-15",
  "iPhone 14 Pro Max": "14-15",
  "iPhone 15": "14-15",
  "iPhone 15 Plus": "14-15",
  "iPhone 15 Pro": "14-15",
  "iPhone 15 Pro Max": "14-15",
  "iPhone 16": "16",
  "iPhone 16 Plus": "16",
  "iPhone 16 Pro": "16",
  "iPhone 16 Pro Max": "16",
  "iPhone 17": "17",
  "iPhone 17 Air": "17",
  "iPhone 17 Pro": "17",
  "iPhone 17 Pro Max": "17",
};

/**
 * The exact size label in the SKU for each model, read from Yoycol's Open API 12/28 (product_templates QKS49, QKS4K, QKS4C).
 * The 14/15 product uses the bare number ("14 Pro"); 16 and 17 spell out "iPhone". A model without a label cannot be bought.
 */
export const PHONE_MODEL_SKU_SIZE: Record<string, string | null> = {
  "iPhone 14": "14",
  "iPhone 14 Plus": "14 Plus",
  "iPhone 14 Pro": "14 Pro",
  "iPhone 14 Pro Max": "14 Pro Max",
  "iPhone 15": "15",
  "iPhone 15 Plus": "15 Plus",
  "iPhone 15 Pro": "15 Pro",
  "iPhone 15 Pro Max": "15 Pro Max",
  "iPhone 16": "iPhone 16",
  "iPhone 16 Plus": "iPhone 16 Plus",
  "iPhone 16 Pro": "iPhone 16 Pro",
  "iPhone 16 Pro Max": "iPhone 16 Pro Max",
  "iPhone 17": "iPhone 17",
  "iPhone 17 Air": "iPhone 17 Air",
  "iPhone 17 Pro": "iPhone 17 Pro",
  "iPhone 17 Pro Max": "iPhone 17 Pro Max",
};

/**
 * SWAP IDS HERE. Saved template (designCode) per design and series.
 * All three designs are final (John 12/28).
 * Override without a code change: YOYCOL_DESIGN_CODES="sea-lion-phone-case:16=NEWCODE"
 */
export const PHONE_CASE_TEMPLATES: Record<string, Record<PhoneSeries, string>> = {
  "sea-lion-phone-case": { "14-15": "QL4NG", "16": "QKS7S", "17": "QL4NE" }, // the medium sea lion
  "pelican-clouds-phone-case": { "14-15": "QKS49", "16": "QKS4K", "17": "QKS4C" }, // final
  "rabbit-phone-case": { "14-15": "QL4NL", "16": "QKS81", "17": "QL4NK" }, // the gold portrait frame
  "sea-otter-phone-case": { "14-15": "QL4QZ", "16": "QL4QU", "17": "QL4QW" }, // the close up (John 12/28)
};

export const isPhoneCase = (slug: string) => slug in PHONE_CASE_TEMPLATES;

/** The Yoycol line for a case and model, or undefined when the model's SKU label isn't known yet. */
export const phoneCaseYoycol = (
  slug: string,
  model: string,
  env: Record<string, string | undefined> = process.env
): { designCode: string; skuCode: string } | undefined => {
  const series = PHONE_MODELS[model];
  const label = PHONE_MODEL_SKU_SIZE[model];
  const saved = series ? PHONE_CASE_TEMPLATES[slug]?.[series] : undefined;
  if (!series || !label || !saved) return undefined;
  const codes = parseDesignCodes(env.YOYCOL_DESIGN_CODES);
  const designCode = codes[`${slug}:${series}`] ?? codes[slug] ?? saved;
  return { designCode, skuCode: `ADS-${PHONE_SERIES_SPU[series]}-00000-FFFFFF-${label}` };
};
