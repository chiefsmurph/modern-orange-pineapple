// Design catalog for the data-driven per-shop private pages (shops/shop-pages.json).
// Images live in shops/shop-design-library/<key>.webp and are copied into public/preview/<slug>/
// by scripts/gen-shop-pages.mjs. Never put a casino, hotel or "Area 51" in a name, alt or caption.
export type ShopDesign = {
  name: string;
  kind: "tee" | "allover" | "concept";
  width: number;
  height: number;
  alt: string;
};

export const SHOP_DESIGNS = {
  "desert-visitors": { name: "UFO Desert Visitors", kind: "tee", width: 1000, height: 1000, alt: "Desert Visitors UFO tee mockup" },
  "floatie-abduction": { name: "UFO Floatie Abduction", kind: "tee", width: 1000, height: 1000, alt: "Floatie Abduction UFO tee mockup" },
  "jt-ufo-tortoise": { name: "Joshua Tree UFO Tortoise", kind: "tee", width: 1000, height: 1000, alt: "Joshua Tree UFO Tortoise tee mockup" },
  rabbit: { name: "Rabbit", kind: "tee", width: 1000, height: 1000, alt: "Rabbit tee mockup" },
  "big-alpaca": { name: "Big Alpaca", kind: "tee", width: 1000, height: 1000, alt: "Big Alpaca tee mockup" },
  pelican: { name: "Pelican", kind: "tee", width: 1000, height: 1000, alt: "Pelican tee mockup" },
  star: { name: "Star", kind: "tee", width: 1000, height: 1000, alt: "Star tee mockup" },
  "alpaca-allover": { name: "Alpaca All-Over", kind: "allover", width: 1200, height: 1129, alt: "All-over tee: the alpaca in sunglasses and an orange jacket on a dusk sky" },
  "pelican-allover": { name: "Pelican All-Over", kind: "allover", width: 1200, height: 1100, alt: "All-over tee: the MOP pelican on a blue sky" },
  "milky-way-allover": { name: "Milky Way All-Over", kind: "allover", width: 1200, height: 1200, alt: "All-over tee: the Milky Way across a deep-space sky" },
  "orbital-sunset-allover": { name: "Orbital Sunset All-Over", kind: "allover", width: 1200, height: 1200, alt: "All-over tee: a photo gradient from daytime blue through a white horizon to an orange sunset" },
  "crooner-rabbit": { name: "Crooner Rabbit", kind: "concept", width: 1000, height: 991, alt: "Concept all-over tee: the monocle bow-tie rabbit at a vintage microphone inside a glowing neon ring on deep violet" },
  "red-rock-alpaca": { name: "Red Rock Alpaca", kind: "concept", width: 1000, height: 991, alt: "Concept all-over tee: the sunglasses alpaca rising behind a desert canyon ridge under a glowing sunset sky" },
  "night-city-ufo": { name: "Night City UFO", kind: "concept", width: 1000, height: 991, alt: "Concept all-over tee: a UFO beaming the MOP pelican up over a neon-lit night skyline" },
} as const satisfies Record<string, ShopDesign>;
export type ShopDesignKey = keyof typeof SHOP_DESIGNS;

// Shorthand for the CSV column lines_to_pitch (order kept; design keys also accepted).
export const SHOP_LINES: Record<string, ShopDesignKey[]> = {
  ufo: ["desert-visitors", "floatie-abduction", "jt-ufo-tortoise", "night-city-ufo"],
  characters: ["rabbit", "big-alpaca", "pelican", "star"],
  concepts: ["crooner-rabbit", "red-rock-alpaca"],
  allovers: ["alpaca-allover", "pelican-allover"],
};

export type ShopPageEntry = {
  /** Unguessable: kebab shop name + "-" + 8 random hex. */
  slug: string;
  shop: string;
  /** One personal line under the headline. */
  intro: string;
  /** Designs in display order; sections group by kind (first appearance wins). */
  designs: ShopDesignKey[];
  /** Optional: "your own <Shop> edition" line, e.g. "Outpost 51". */
  edition?: string;
};
