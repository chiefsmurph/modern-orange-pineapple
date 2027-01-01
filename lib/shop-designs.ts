// Design catalog for the data-driven per-shop private pages (shops/shop-pages.json).
// Images live in shops/shop-design-library/<key>.webp and are copied into public/preview/<slug>/
// by scripts/gen-shop-pages.mjs. Never put a casino, hotel or "Area 51" in a name, alt or caption.
export type ShopDesign = {
  name: string;
  kind: "tee" | "allover" | "concept" | "custom";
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
  "shooting-star": { name: "Shooting Star", kind: "tee", width: 1000, height: 1000, alt: "Shooting Star tee, navy" },
  "shooting-star-jt": { name: "Shooting Star Joshua Tree", kind: "tee", width: 1000, height: 1000, alt: "Shooting Star tee with Joshua Tree lettering, black" },
  "desert-visitors-ps": { name: "UFO Desert Visitors Palm Springs", kind: "tee", width: 1000, height: 1000, alt: "Desert Visitors UFO tee with Palm Springs lettering, light gold" },
  "space-alpaca-allover": { name: "Space Alpaca All-Over", kind: "allover", width: 1400, height: 1400, alt: "All-over tee: the alpaca in sunglasses above an orbital sunset" },
  "shooting-star-allover": { name: "Shooting Star All-Over", kind: "allover", width: 1000, height: 1000, alt: "All-over tee: the MOP shooting star on a starry night sky" },
  "milky-way-allover": { name: "Milky Way All-Over", kind: "allover", width: 1000, height: 1000, alt: "All-over tee: the Milky Way across a deep-space sky" },
  "crooner-rabbit": { name: "Crooner Rabbit", kind: "concept", width: 1000, height: 991, alt: "Concept all-over tee: the monocle bow-tie rabbit at a vintage microphone inside a glowing neon ring on deep violet" },
  "red-rock-alpaca": { name: "Red Rock Alpaca", kind: "concept", width: 1000, height: 991, alt: "Concept all-over tee: the sunglasses alpaca rising behind a desert canyon ridge under a glowing sunset sky" },
  "night-city-ufo": { name: "Night City UFO", kind: "concept", width: 1000, height: 991, alt: "Concept all-over tee: a UFO beaming the MOP pelican up over a neon-lit night skyline" },
  "l3-ladder": { name: "Poolside", kind: "custom", width: 1000, height: 1000, alt: "Concept tee: a pool with a ladder under palms, mountains and a low sun, with L3 OASIS and PALM SPRINGS lettering" },
  "l3-alpaca": { name: "Alpaca at the Pool", kind: "custom", width: 1000, height: 1000, alt: "Concept tee: the MOP sunglasses alpaca sipping a tropical drink through a straw from a pool float, with L3 OASIS and PALM SPRINGS lettering" },
  "l3-pelican": { name: "Pelican Poolside", kind: "custom", width: 1000, height: 1000, alt: "Concept tee: the MOP pelican on a piling beside a pool under palms and mountains, with L3 OASIS and PALM SPRINGS lettering" },
  "l3-emblem": { name: "Sunrise Arch Emblem", kind: "custom", width: 1000, height: 1000, alt: "Concept tee: a sunburst arch with two palms, pool waves and a serif L3, with OASIS, PALM SPRINGS and Live Laugh Love lettering" },
} as const satisfies Record<string, ShopDesign>;
export type ShopDesignKey = keyof typeof SHOP_DESIGNS;

// Shorthand for the CSV column lines_to_pitch (order kept; design keys also accepted).
export const SHOP_LINES: Record<string, ShopDesignKey[]> = {
  ufo: ["desert-visitors", "floatie-abduction", "jt-ufo-tortoise", "night-city-ufo"],
  characters: ["rabbit", "big-alpaca", "pelican", "shooting-star"],
  concepts: ["crooner-rabbit", "red-rock-alpaca"],
  allovers: ["space-alpaca-allover", "shooting-star-allover", "milky-way-allover"],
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
  /** Optional custom hero mock: file in shops/shop-heroes/ (1000x1000 WebP), shown first and largest as "An idea for <shop>". */
  hero?: string;
  /** First-collection offer (John 1/1/2027): 6 shirts with the shop's own name, $120 shipped, Comfort Colors Ivory. Hero file is published as hero-ivory-2.webp. */
  six?: boolean;
  /** Optional second custom mock shown below the designs, e.g. an in-progress design for the shop's town. */
  extra?: { file: string; name: string };
};

/** Pictures changed 12/29: a new file name, so no browser or cache keeps showing the old shirt. Bump it when the library pictures change again. */
export const SHOP_IMAGE_REV = "-r6";
/** Photo credits that must stay on a page that shows the design (Milky Way is CC BY 4.0). */
export const SHOP_PHOTO_CREDITS: Partial<Record<ShopDesignKey, string>> = {
  "red-rock-alpaca": "Red Rock sky photo: BLM Nevada (CC BY 2.0)",
  "milky-way-allover": "Milky Way photo: ESO/B. Tafreshi (twanight.org) (CC BY 4.0), cropped, stars brightened, colours boosted",
};
