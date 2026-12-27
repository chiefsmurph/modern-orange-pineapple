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
  // Template 17172772 "Curious Otter All-Over", same tee blank
  // 3MTXVYM32 (Yoycol Open API, read 2026-11-19). Fulfilled by Yoycol: the Stripe
  // webhook creates an UNPAID Yoycol order (John pays it) and never calls Printful.
  "curious-otter-allover-tee": {
    spu: "3MTXVYM32",
    designCode: "Q46Q2",
    colorHex: "FFFFFF",
    templateName: "Curious Otter All-Over",
  },
  // Classic Tees (John 11/29): template ids confirmed from a real Yoycol order.
  "classic-big-alpaca-tee": classic("Q9815", CLASSIC_NATURAL, "Big Alpaca Classic - Natural"),
  "classic-ufo-desert-alpaca-tee": classic("Q9824", CLASSIC_NATURAL, "UFO Desert Visitors Alpaca Classic - Natural"),
  "classic-ufo-floatie-alpaca-tee": classic("Q981F", CLASSIC_NATURAL, "UFO Floatie Abduction Alpaca Classic - Natural"),
  "classic-star-tee": classic("Q97Z7", CLASSIC_NATURAL, "Star Classic - Natural"),
  // Bolt Classic (John 12/05): White is the default colour; Red is in classicColorways.
  "classic-bolt-tee": classic("QC6B8", "FFFFFF", "Bolt Classic - White"),
  // Nolli Classic (John 12/05): White is the default colour; Natural and Sand are in classicColorways.
  "classic-nolli-tee": classic("QCFET", "FFFFFF", "Nolli Classic v2 - All Colours"),
  "classic-pelican-tee": classic("Q97YQ", CLASSIC_NATURAL, "Pelican Classic - Natural"),
  "classic-rabbit-tee": classic("Q97BN", CLASSIC_SAND, "Rabbit Classic - Sand"),
  // Template 13560173 "Blue Sky Cotton Shorts", shorts 3MPXZT40.
  "blue-sky-cotton-shorts": {
    spu: "3MPXZT40",
    designCode: "LRWGN",
    colorHex: "FFFFFF",
    templateName: "Blue Sky Cotton Shorts",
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
  // Template QKLXA "Beanie Pelican Classic - Military Green" (saved 12/26/2026, read from John's Yoycol dashboard). Military Green only.
  "classic-pelican-tee": {
    "Military Green": classic("QKLXA", CLASSIC_MILITARY_GREEN, "Beanie Pelican Classic - Military Green"),
  },
  // Template QC6AZ "Star Classic - White" (copy of Q97Z7, White = hex FFFFFF).
  "classic-star-tee": {
    White: classic("QC6AZ", "FFFFFF", "Star Classic - White"),
  },
  // Templates QC6B8 "Bolt Classic - White" and QC6F6 "Bolt Classic - Red" (Red = hex FF0000 in the editor).
  "classic-bolt-tee": {
    White: classic("QC6B8", "FFFFFF", "Bolt Classic - White"),
    Red: classic("QC6F6", "FF0000", "Bolt Classic - Red"),
  },
  // Template QCFET "Nolli Classic v2 - All Colours" (12/06/2026, print 12% bigger) for every colour: one template covers all colours/sizes of SPU 2MTXMD79.
  // Old templates QC8VP / QC8VT / QC8VU (now "ZZ old - Nolli Classic v1 - White / Natural / Sand") are kept on Yoycol for rollback.
  "classic-nolli-tee": {
    White: classic("QCFET", "FFFFFF", "Nolli Classic v2 - White"),
    Natural: classic("QCFET", CLASSIC_NATURAL, "Nolli Classic v2 - Natural"),
    Sand: classic("QCFET", CLASSIC_SAND, "Nolli Classic v2 - Sand"),
  },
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
  // Yoycol names (12/27): "Supersize Alpaca - <Colour>" and "... (Plain Back)". Templates 17055006 (White/PY8DV), 17054489 (Sky/PY7X7), 17055032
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
