// Hand-written words for the generated Printful line-up: descriptions, option
// labels, fabric notes and home-page order. catalog.json carries none of this,
// so it lives here and survives re-running scripts/gen-catalog.mjs.
//
// A description is the design's intro line (matched on the slug) followed by
// the garment's details (matched on the Printful catalog product).

type Garment = {
  details: string;
  /** Pill under the price (the site flags anything that isn't 100% cotton). */
  fabricNote?: string;
  /** One line under the size picker. */
  sizeNote?: string;
  /** Which colour(s) this blank is, e.g. "White / Black" — only shown when a product spans more than one blank. */
  colorLabel?: string;
};

/** Garment details per Printful catalog product id (from Printful's catalog). */
const garments: Record<number, Garment> = {
  // Comfort Colors 1717
  586: {
    details:
      "- Comfort Colors 1717 heavyweight tee\n- Fabric: 100% ring-spun cotton, garment-dyed\n- Fabric weight: 6.1 oz/yd² (206.8 g/m²)\n- Relaxed fit\n- Twill-taped neck and shoulders",
  },
  // AS Colour 4062
  636: {
    details:
      "- Fabric: 100% combed cotton\n- Fabric weight: 5.3 oz/yd² (180 g/m²)\n- Relaxed fit, cropped length, dropped shoulders\n- Ribbed crew neck",
    colorLabel: "White / Black / Pink / Orchid",
  },
  // Bella+Canvas 1019 micro rib racer tank (the Pelican / Alpaca / Rabbit Tanks, 2026-12-05)
  1635: {
    details:
      "- Bella+Canvas 1019 micro rib racer tank\n- Fabric: 52% Airlume combed and ring-spun cotton, 48% polyester\n- Fabric weight: 5.4 oz/yd² (185 g/m²)\n- Fitted stretch fit, mid-length cut\n- 1×1 micro-ribbed fabric, racer front, high neckline\n- Pre-shrunk",
    fabricNote: "Not cotton: 52% cotton / 48% polyester",
    sizeNote: "Fitted: order one size up for a looser fit. 52% cotton, 48% polyester",
  },
  // All-Over Print Cotton Crop Top (the Sky Rabbit Crop Top, 2026-12-05)
  1474: {
    details:
      "- Printed edge to edge, front and back\n- Fabric: 95% cotton, 5% elastane\n- Heavyweight: 8.85 oz/yd² (300 g/m²), medium-soft with a little stretch\n- Form-fitting, cropped",
    sizeNote: "95% cotton, 5% elastane. Form-fitting, cropped",
  },
  // SOL'S 11362 Premium Piqué
  810: {
    details:
      "- Embroidered on the left chest\n- Fabric: 100% combed ring-spun cotton piqué\n- Fabric weight: 6.2 oz/yd² (210 g/m²)\n- Classic fit, ribbed collar, 3-button placket\n- Straight hem with side slits",
  },
  // All-Over Print Men's Cotton Crew Neck T-Shirt (the Premium all-over line)
  1414: {
    details:
      "- Printed edge to edge: front, back and both sleeves\n- Fabric: 96% cotton, 4% elastane\n- Midweight: 5.6 oz/yd² (189 g/m²)\n- Slight stretch, keeps its shape",
    sizeNote: "True to size. 96% cotton, 4% elastane",
  },
  // All-Over Print Unisex Cotton Shorts (the Sky Shorts)
  1481: {
    details:
      "- Printed edge to edge, front and back\n- Fabric: 95% cotton, 5% elastane\n- Heavyweight: 8.85 oz/yd² (300 g/m²), medium-soft with a little stretch\n- Elastic waistband, side pockets\n- Short 2⅝″ inseam, unisex fit",
    sizeNote: "95% cotton, 5% elastane. Short 2⅝″ inseam",
  },
  // All-Over Print Skater Dress (US fulfilment)
  315: {
    details:
      "- 78% polyester, 22% elastane\n- Fabric weight: 8.56 oz/yd² (290 g/m²)\n- Smooth, elastic fabric\n- Mid-thigh flared skirt with elastic waistline\n- Overlock seams & cover-stitch hem",
    fabricNote: "Not cotton: 78% polyester",
  },
  // Bella+Canvas 6882GD (the Rabbit Crop Top, Washed Black)
  1579: {
    details:
      "- Bella+Canvas 6882GD, garment-dyed cropped tee\n- Fabric: garment-dyed 100% ring-spun cotton\n- Fabric weight: 6.5 oz/yd² (220 g/m²)\n- Cropped, boxy fit with oversized sleeves\n- Soft garment-dyed finish: colour varies slightly piece to piece",
    colorLabel: "Washed Black",
  },
  // Yupoong 6089M
  99: {
    details:
      "- Embroidered on the front\n- 80% acrylic, 20% wool\n- Structured 6-panel, high profile, flat brim\n- Adjustable snap closure: one size fits most (21⅝″–23⅝″)",
    fabricNote: "Not cotton: 80% acrylic / 20% wool",
  },
};

/** Intro line per design, matched against the slug (first match wins). */
const intros: { match: RegExp; text: (slug: string) => string; rank: number }[] = [
  // Premium all-over (their own home section, in catalog order)
  {
    match: /^day-all-over/,
    text: () => "The pelican on a bright day sky, printed edge to edge. Pick the Classic or the Grind Beanie.",
    rank: 1,
  },
  { match: /^dusk-all-over/, text: () => "The smoking alpaca at dusk, printed edge to edge.", rank: 1 },
  { match: /^night-all-over/, text: () => "The rabbit under a night sky, printed edge to edge.", rank: 1 },
  { match: /^sky-tee/, text: () => "Pick your sky. Every one is printed edge to edge.", rank: 1 },
  { match: /stripes/, text: () => "Gold stripes, printed edge to edge.", rank: 1 },
  // John 10/20: added to the shop, after the other all-overs (one in, one out: not in `featured`).
  // `coast-tee` so more coasts can become a picker on this page later.
  {
    match: /^coast-tee/,
    text: () =>
      "The Gulf at Pensacola Beach: emerald water, sugar-white dunes and a big blue sky, printed edge to edge. The back is a different stretch of the same coast, lined up at the seams so the horizon runs all the way around.",
    rank: 1,
  },
  {
    match: /^sky-shorts/,
    text: () => "Big summer clouds on a bright day sky, printed edge to edge, with a little MOP rabbit by the left hem.",
    rank: 2,
  },
  {
    match: /dress/,
    text: () => "Dress to impress with this all-over cloud print skater dress!",
    rank: 85,
  },
  // 2026-12-05 (footage match): the crop-top area gets the Alpaca and Sky Rabbit crops and the three racer tanks.
  {
    match: /^sky-rabbit-crop/,
    text: () => "The MOP rabbit by the left hem of a big blue cloud sky, printed edge to edge on a form-fitting cotton crop top.",
    rank: 62,
  },
  {
    match: /^alpaca-crop/,
    text: () => "The smoking alpaca in his sunglasses, coloured in by MOP, on a soft cotton crop top.",
    rank: 63,
  },
  {
    match: /-tank$/,
    text: (slug) => {
      const who = slug.startsWith("pelican") ? "The pelican" : slug.startsWith("alpaca") ? "The smoking alpaca" : "The MOP rabbit";
      return `${who} on a ribbed racer tank: fitted, high neckline, cropped length. Pink, Navy or White.`;
    },
    rank: 64,
  },
  {
    match: /^star-crop/,
    text: () => "The hand-drawn star that started MOP, on a soft cotton crop top.",
    rank: 61,
  },
  {
    match: /^rabbit-crop-top$/,
    text: () =>
      "The MOP rabbit, monocle and orange bow tie and all, on a soft cotton crop top. He's our logo, scaled down to fit. White and Black are a lighter AS Colour blank; Washed Black is a heavier, garment-dyed Bella+Canvas.",
    rank: 31,
  },
  {
    match: /crop/,
    text: () => "The pelican on a soft cotton crop top. Pick the Classic, or the one in the Grind Beanie.",
    rank: 60,
  },
  {
    match: /polo/,
    text: (slug) => {
      const emblem = slug.split("-")[0];
      return `The ${emblem === "star" ? "original star" : emblem}, embroidered on the left chest of a heavyweight piqué polo.`;
    },
    rank: 70,
  },
  {
    match: /snapback|hat/,
    text: () => "The original star, embroidered on a classic snapback.",
    rank: 80,
  },
  {
    match: /pelican/,
    text: () =>
      "Yes, this really is the coolest pelican you have ever met. Pick the Classic, or the Grind Beanie with a sly, devilish grin.",
    rank: 10,
  },
  {
    match: /alpaca/,
    text: () => "The smoking alpaca in his sunglasses, coloured in by MOP.",
    rank: 20,
  },
  { match: /rabbit/, text: () => "The MOP rabbit, printed big or small.", rank: 30 },
  {
    match: /star/,
    text: () => "The hand-drawn star that started MOP, back on a heavyweight tee.",
    rank: 40,
  },
  { match: /nolli/, text: () => "Mr. Buckley's Nolli, Extra Fancy.", rank: 50 },
];

const introFor = (slug: string) => intros.find((i) => i.match.test(slug));

/**
 * `printfulCatalogProductIds`: usually one id. A product spanning more than one
 * Printful catalog product (e.g. the Rabbit Crop Top: White/Black on AS Colour
 * 4062, Washed Black on Bella+Canvas 6882GD) passes every id its variants use
 * (catalogProductIdsFor in select.ts); each garment's own bullet block follows
 * the intro, in that order, so every blank gets its own fabric facts.
 */
export const catalogDescription = (
  slug: string,
  printfulCatalogProductIds?: number | number[]
) => {
  const ids = Array.isArray(printfulCatalogProductIds)
    ? printfulCatalogProductIds
    : [printfulCatalogProductIds ?? -1];
  const multi = ids.length > 1;
  const blocks = ids.map((id) => {
    const g = garments[id];
    if (!g) return undefined;
    return multi && g.colorLabel ? `${g.colorLabel}:\n${g.details}` : g.details;
  });
  return [introFor(slug)?.text(slug), ...blocks].filter(Boolean).join("\n\n");
};

export const catalogFabricNote = (printfulCatalogProductId?: number) =>
  garments[printfulCatalogProductId ?? -1]?.fabricNote;

export const catalogSizeNote = (printfulCatalogProductId?: number) =>
  garments[printfulCatalogProductId ?? -1]?.sizeNote;

/**
 * Short card names for phones, where the home page shows two cards per row
 * (John, 10/13). By product slug; a product not listed shows its full name.
 * Only the phone cards use these: the product page, alt text, feeds, Stripe and
 * the share cards keep the full names.
 */
/**
 * Display titles that override the generated one (hand-kept so they survive
 * gen-catalog). The Original Star Tee is the "Bolt Tee" since the Star design
 * came off sale (John 12/05); the slug stays so links and orders don't break.
 */
export const titleOverrides: Record<string, string> = {
  "original-star-tee": "Bolt Tee",
  // 12/06: told apart from the Yoycol "Pelican Classic Tee" (slug and URL unchanged)
  "pelican-tee": "Premium Pelican Tee",
};

export const shortNames: Record<string, string> = {
  "day-all-over": "Day All-Over",
  "dusk-all-over": "Dusk All-Over",
  "night-all-over": "Night All-Over",
  "pelican-polo": "Pelican Polo",
  "rabbit-polo": "Rabbit Polo",
  "alpaca-polo": "Alpaca Polo",
  "star-polo": "Star Polo",
  "curious-otter-allover-tee": "Curious Otter All-Over",
  "classic-big-alpaca-tee": "Big Alpaca Classic",
  "classic-ufo-desert-alpaca-tee": "UFO Desert Visitors Alpaca Classic",
  "classic-ufo-floatie-alpaca-tee": "UFO Floatie Abduction Alpaca Classic",
  "classic-star-tee": "Star Classic",
  "classic-shooting-star-tee": "Shooting Star Classic",
  "classic-bolt-tee": "Bolt Classic",
  "classic-nolli-tee": "Nolli Classic",
  "classic-pelican-tee": "Pelican Classic",
  "classic-oceanside-pelican-tee": "Oceanside Pelican Classic",
  "classic-rabbit-tee": "Rabbit Classic",
  "classic-la-jolla-sea-lion-tee": "La Jolla Sea Lion Classic",
  "classic-joshua-tree-ufo-tee": "Joshua Tree UFO Classic",
  "oceanside-pelican-allover-tee": "Oceanside All-Over",
  "milky-way-allover-tee": "Milky Way All-Over",
  "carlsbad-allover-tee": "Carlsbad All-Over",
  "shooting-star-allover-tee": "Shooting Star All-Over",
  "classic-naples-rabbit-tee": "Naples Rabbit Classic",
  "classic-pineapple-tee": "Pineapple Classic",
  "sea-lion-phone-case": "Sea Lion Case",
  "pelican-clouds-phone-case": "Pelican Clouds Case",
  "rabbit-phone-case": "Rabbit Case",
  "sea-otter-phone-case": "Sea Otter Case",
};

/** The phone card's name for a product: its short name, else the full one. */
export const shortName = (slug: string, title: string) => shortNames[slug] ?? title;

/**
 * The first cards on the home grid, in this order (John, 11/08): the Supersize
 * Alpaca tee first, then Day, the Sky Tee, the Pelican tee, the Blue Sky Cotton
 * Shorts, and Dusk (the Printful Bolt Tee, 7th until 12/05, became the Bolt Classic in the Classic Tees row) (Alpaca and Rabbit tees retired 12/05).
 * The alpaca products (Supersize Alpaca, Dusk) are kept non-adjacent on purpose.
 * Everything else follows (catalogRank order) without repeating these.
 * Reorder freely here. (Until 10/16 these were a separate "Featured" section
 * above the grid, in John's 10/13 order.)
 *   slug   a generated product, or an older one from public/products.ts (the
 *          shorts), which shows its own first photo and takes no pick or photo
 *   pick   the card opens the product with these picks (and shows that photo)
 *   photo  "womens" / "mens": the card shows that model's photo for the pick;
 *          "flat": the flat shot (e.g. so an all-over isn't the Day model again)
 * A new pick or photo needs `npm run catalog` (it makes the card's crop);
 * reordering or removing doesn't.
 */
export type FeaturedItem = { slug: string; pick?: Record<string, string>; photo?: "womens" | "mens" | "flat" };
export const featured: { items: FeaturedItem[] } = {
  items: [
    // Top row (John 11/08): Supersize Alpaca, Day, Sky. The Alpaca and Rabbit
    // tees were retired 12/05 (too like the Classic tees); the order closed up,
    // Pelican takes the 4th slot so the shorts stay 5th.
    { slug: "supersize-alpaca-tee" },
    { slug: "day-all-over", pick: { style: "beanie" } },
    { slug: "sky-tee", pick: { sky: "orbital-sunset" }, photo: "flat" },
    // second row: the shorts moved out of the top row, then the rest in their
    // prior relative order. The shorts also keeps Dusk away from Alpaca above,
    // so none of the three alpaca products (Supersize Alpaca, Alpaca, Dusk) are adjacent.
    { slug: "blue-sky-cotton-shorts" },
    { slug: "dusk-all-over" },
  ],
};

/**
 * "Also as an all-over" links between a character tee and its all-over. `carry`
 * passes the visitor's pick across when both have that option (the pelican's style).
 */
export type CrossLink = { to: string; text: string; carry?: string[] };
/** `{from}` in a link's text becomes the target's lowest current price (sale price while a sale runs). */
export const crossLinks: Record<string, CrossLink[]> = {
  // pelican-tee is retired (12/27, now the Pelican Classic); its cross-links stay for the allover test
  "pelican-tee": [
    { to: "classic-pelican-tee", text: "Want it lighter and cheaper? Pelican Classic Tee, from {from}" },
    { to: "day-all-over", text: "Also as an all-over: Day", carry: ["style"] },
  ],
  "classic-pelican-tee": [
    { to: "day-all-over", text: "Also as an all-over: Day" },
    { to: "pelican-clouds-phone-case", text: "Also on a phone case" },
  ],
  // shirts <-> phone cases (John 12/28): one quiet line each way
  "classic-oceanside-pelican-tee": [{ to: "pelican-clouds-phone-case", text: "Also on a phone case" }],
  "classic-rabbit-tee": [{ to: "rabbit-phone-case", text: "Also on a phone case" }],
  "classic-naples-rabbit-tee": [{ to: "rabbit-phone-case", text: "Also on a phone case" }],
  "classic-la-jolla-sea-lion-tee": [{ to: "sea-lion-phone-case", text: "Also on a phone case" }],
  "sea-lion-phone-case": [{ to: "classic-la-jolla-sea-lion-tee", text: "Also on a shirt: La Jolla Sea Lion" }],
  "pelican-clouds-phone-case": [{ to: "classic-pelican-tee", text: "Also on a shirt: Pelican Classic" }],
  "oceanside-pelican-allover-tee": [{ to: "pelican-clouds-phone-case", text: "Also on a phone case" }],
  "curious-otter-allover-tee": [{ to: "sea-otter-phone-case", text: "Also on a phone case" }],
  "sea-otter-phone-case": [{ to: "curious-otter-allover-tee", text: "Also on a shirt: Curious Otter All-Over" }],
  "rabbit-phone-case": [{ to: "classic-rabbit-tee", text: "Also on a shirt: Rabbit Classic" }],
  // alpaca-tee and rabbit-tee are retired (12/05); their cross-links stay for the allover test
  "alpaca-tee": [{ to: "dusk-all-over", text: "Also as an all-over: Dusk" }],
  "rabbit-tee": [{ to: "night-all-over", text: "Also as an all-over: Night" }],
};

/** Products left off the home page cards (place shirts live in Shop by Place, John 12/28) (the Classic Tees row and the grid); still on sale, reachable by URL, in feeds and checkout. */
export const hiddenFromHome: string[] = ["dusk-all-over", "night-all-over", "classic-oceanside-pelican-tee", "classic-la-jolla-sea-lion-tee", "classic-joshua-tree-ufo-tee", "classic-naples-rabbit-tee", "oceanside-pelican-allover-tee", "carlsbad-allover-tee", "coast-tee"];

/**
 * Home-page order: lower first. Generated products come before the older ones
 * (public/products.ts), unless an older one has its own `rank` on this scale.
 */
export const catalogRank = (slug: string) => introFor(slug)?.rank ?? 90;

/** Picker headings. The option keys (version: large/small) stay as they are in catalog.json. */
export const optionTitles: Record<string, string> = {
  design: "Design",
  version: "Print",
  style: "Style",
  emblem: "Emblem",
  sky: "Sky",
  text: "Text",
  color: "Color",
  size: "Size",
  model: "iPhone model",
};

/** Display labels for coded option values (colours and sizes show as they are). */
const valueLabels: Record<string, Record<string, string>> = {
  version: { large: "Big", small: "Small" },
  style: { classic: "Classic", beanie: "Grind Beanie" },
};

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const optionTitle = (name: string) => optionTitles[name] ?? capitalize(name);

/** `labels`: the product's own labels from catalog.json (option_labels), which win. */
export const valueLabel = (
  name: string,
  value: string,
  labels?: Record<string, Record<string, string>>
) =>
  labels?.[name]?.[value] ??
  valueLabels[name]?.[value.toLowerCase()] ??
  (name === "color" || name === "size" || name === "text" || name === "model" ? value : capitalize(value));
