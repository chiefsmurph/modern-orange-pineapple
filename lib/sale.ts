// Cyber Week sale (John, 2026-11-29): ONE central config. Every place a price is
// computed or shown (catalog.ts select, bag, product pages, cards, checkout, feeds,
// link previews, analytics) asks salePriceFor() here, so nothing can drift.
// Outside the window salePriceFor() returns the base price untouched.
//
// Pure module (no imports): used by the browser, the server and next.config.ts.
// Time is a plain epoch-ms argument so tests can inject "now".

/** Sun 2026-11-29 21:00 PST (midnight ET, John moved it up) through Sun 2026-12-06 23:59:59 PST. */
export const SALE_START = "2026-11-30T05:00:00Z";
export const SALE_END = "2026-12-07T07:59:59Z";
/** Cyber Monday proper: Mon 11/30 Pacific. From Tue 12/1 00:00 PST the banner says Cyber Week. */
export const SALE_MONDAY_END = "2026-12-01T07:59:59Z";
export const SALE_START_MS = Date.parse(SALE_START);
/** Exclusive: the sale is live through the last second of SALE_END. */
export const SALE_END_MS = Date.parse(SALE_END) + 1000;
export const SALE_MONDAY_END_MS = Date.parse(SALE_MONDAY_END) + 1000;
/** For Google/Meta feeds (ISO 8601 with offset). */
export const SALE_FEED_DATES = "2026-11-29T21:00-0800/2026-12-06T23:59-0800";

type Rule = { base: number; sale: number; sizes?: Record<string, number> };

/**
 * slug -> rules, in integer cents. A rule matches a variant by its BASE all-in price
 * (what the shop charges today); per-size overrides exist where the supplier cost
 * would leave under ~$3 after cost + shipping + Stripe, so those sizes get the lowest
 * price with the same cents that keeps $3 (cost table: see the sale report / commit).
 * Prices never end in round numbers.
 */
// Classic Tees: $27.73 -> $23.73 (S-XL), $29.73 -> $25.73 (2XL) (base raised 12/7). Cost $5.07 (S-XL) / $7.00 (2XL) + ~$6.19 shipping.
const CLASSIC_RULES: Rule[] = [{ base: 2773, sale: 2373 }, { base: 2973, sale: 2573 }];

export const SALE_RULES: Record<string, Rule[]> = {
  "day-all-over": [{ base: 4476, sale: 3476, sizes: { "2XL": 3676 } }],
  "dusk-all-over": [{ base: 4476, sale: 3476, sizes: { "2XL": 3676 } }],
  "night-all-over": [{ base: 4476, sale: 3476, sizes: { "2XL": 3676 } }],
  "sky-tee": [{ base: 4476, sale: 3476, sizes: { "2XL": 3676 } }],
  "gold-stripes": [{ base: 4476, sale: 3476, sizes: { "2XL": 3676 } }],
  "pelican-tee": [{ base: 3473, sale: 2473 }, { base: 3673, sale: 2673 }, { base: 3873, sale: 2873 }, { base: 4073, sale: 3073, sizes: { "4XL": 3173 } }],
  "alpaca-tee": [{ base: 3473, sale: 2473 }, { base: 3673, sale: 2673 }, { base: 3873, sale: 2873 }, { base: 4073, sale: 3073, sizes: { "4XL": 3173 } }],
  "rabbit-tee": [{ base: 3473, sale: 2473 }, { base: 3673, sale: 2673 }, { base: 3873, sale: 2873 }, { base: 4073, sale: 3073, sizes: { "4XL": 3173 } }],
  "rabbit-crop-top": [{ base: 3346, sale: 2846 }, { base: 3446, sale: 2846 }, { base: 3646, sale: 2646, sizes: { "2XL": 3046 } }],
  "original-star-tee": [{ base: 3473, sale: 2473 }, { base: 3673, sale: 2673 }, { base: 3873, sale: 2873 }, { base: 4073, sale: 3073, sizes: { "4XL": 3173 } }],
  "nolli-extra-fancy-tee": [{ base: 3473, sale: 2473 }, { base: 3673, sale: 2673 }, { base: 3873, sale: 2873 }, { base: 4073, sale: 3073, sizes: { "4XL": 3173 } }],
  "pelican-crop-top": [{ base: 3346, sale: 2846 }],
  "star-crop-top": [{ base: 3346, sale: 2846, sizes: { "2XL": 3046 } }],
  "pelican-polo": [{ base: 4142, sale: 3142, sizes: { "3XL": 3342, "4XL": 3542, "5XL": 3742 } }],
  "rabbit-polo": [{ base: 4142, sale: 3142, sizes: { "3XL": 3342, "4XL": 3542, "5XL": 3742 } }],
  "alpaca-polo": [{ base: 4142, sale: 3142, sizes: { "3XL": 3342, "4XL": 3542, "5XL": 3742 } }],
  "star-polo": [{ base: 4142, sale: 3142, sizes: { "3XL": 3342, "4XL": 3542, "5XL": 3742 } }],
  "star-snapback": [{ base: 3327, sale: 2627 }],
  "clouds-skater-dress": [{ base: 5427, sale: 4427, sizes: { "2XL": 4627, "3XL": 4827 } }],
  "coast-tee": [{ base: 4476, sale: 3476, sizes: { "2XL": 3676 } }],
  // Older hand-written Yoycol products (public/products.ts): the sale replaces the all-in total.
  "supersize-alpaca-tee": [{ base: 4476, sale: 3476 }],
  "curious-otter-allover-tee": [{ base: 4476, sale: 3476 }],
  "oceanside-pelican-allover-tee": [{ base: 4476, sale: 3476 }],
  "milky-way-allover-tee": [{ base: 4476, sale: 3476 }],
  "carlsbad-allover-tee": [{ base: 4476, sale: 3476 }],
  "shooting-star-allover-tee": [{ base: 4476, sale: 3476 }],
  "classic-big-alpaca-tee": CLASSIC_RULES,
  "classic-ufo-desert-alpaca-tee": CLASSIC_RULES,
  "classic-ufo-floatie-alpaca-tee": CLASSIC_RULES,
  "classic-star-tee": CLASSIC_RULES,
  "classic-bolt-tee": CLASSIC_RULES,
  "classic-nolli-tee": CLASSIC_RULES,
  "classic-pelican-tee": CLASSIC_RULES,
  "classic-oceanside-pelican-tee": CLASSIC_RULES,
  "classic-rabbit-tee": CLASSIC_RULES,
  "classic-la-jolla-sea-lion-tee": CLASSIC_RULES,
  "classic-joshua-tree-ufo-tee": CLASSIC_RULES,
  "classic-naples-rabbit-tee": CLASSIC_RULES,
  "classic-pineapple-tee": CLASSIC_RULES,
  "blue-sky-cotton-shorts": [{ base: 4443, sale: 3443 }, { base: 4643, sale: 3643 }, { base: 4843, sale: 3843 }],
};

const hasWindow = () => typeof window !== "undefined";

/**
 * "Now" for pricing, in epoch ms. Browser: the clock plus an optional offset the server
 * writes (only when MOP_SALE_NOW is set, which happens on a test instance, never in
 * production). Server: MOP_SALE_NOW (ISO) when set, else the real clock.
 */
export function saleClockNow(env: Record<string, string | undefined> = hasWindow() ? {} : process.env): number {
  if (hasWindow()) return Date.now() + ((window as unknown as { __MOP_SALE_OFFSET?: number }).__MOP_SALE_OFFSET ?? 0);
  const forced = env.MOP_SALE_NOW ? Date.parse(env.MOP_SALE_NOW) : NaN;
  return Number.isNaN(forced) ? Date.now() : forced;
}

export const saleActive = (now: number = saleClockNow()) => now >= SALE_START_MS && now < SALE_END_MS;

/** Banner headline by Pacific date: Cyber Monday on Mon 11/30, Cyber Week after. */
export function saleLabels(now: number = saleClockNow()) {
  const monday = now < SALE_MONDAY_END_MS;
  return {
    headline: monday ? "CYBER MONDAY" : "CYBER WEEK SALE",
    detail: monday ? "Up to $10 off everything" : "Up to $10 off everything, ends Sunday",
  };
}

const toCents = (n: number) => Math.round(n * 100);

/** Sale price in dollars for a variant, or the base price when no sale applies. */
export function salePriceFor(slug: string | undefined, size: string | undefined, base: number, now: number = saleClockNow()): number {
  if (!slug || !saleActive(now)) return base;
  const rule = SALE_RULES[slug]?.find((r) => r.base === toCents(base));
  if (!rule) return base;
  const cents = (size ? rule.sizes?.[size] : undefined) ?? rule.sale;
  return cents < toCents(base) ? cents / 100 : base;
}

/** The base (struck-through) price when this variant is on sale right now, else undefined. */
export function wasPriceFor(slug: string | undefined, size: string | undefined, base: number, now: number = saleClockNow()): number | undefined {
  return salePriceFor(slug, size, base, now) < base ? base : undefined;
}
