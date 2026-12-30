// Places: one page per place (/places/<slug>) with that place's classic tees and all-overs,
// and an index (/places). Data-driven: add a place or an item here and the pages, the index
// and the tests pick it up. Images live in public/images/places (scripts/gen-place-images.mjs).
// Items not on the site yet say so ("Coming soon", plus "available in shops" only where the place has stockists); an item with `href` links to its
// product page (an existing catalog product). Nothing here touches prices or the order pipeline.
import { mapsHref } from "./stores.ts";
import { getShopProduct } from "./catalog/index.ts";
import legacyProducts, { getBaseTotalPrice } from "../public/products.ts";
import { isPreviewLive, type PreviewFlag } from "./preview-flags.ts";

export type PlaceImage = { src: string; width: number; height: number; alt: string };

export type PlaceItem = {
  id: string;
  name: string;
  kind: "classic" | "allover";
  line: string;
  /** Alternate views (e.g. the back of an all-over). */
  images: PlaceImage[];
  /** An existing product page on the site; absent = not purchasable online yet. */
  href?: string;
  /** Catalog slug whose price is shown next to "Shop it" (read from the catalog, never copied here). */
  priceSlug?: string;
  /** Left off the page until this preview switch is on (lib/preview-flags.ts). */
  previewFlag?: PreviewFlag;
};

export type PlaceStockist = { name: string; street?: string; cityLine?: string; mapsQuery: string };

export type Place = {
  slug: string;
  name: string;
  /** Two-letter state for towns ("CA"); empty for a coastline like Florida Gulf Coast. */
  state: string;
  blurb: string;
  /** The home page card's picture, when it should not be the first item's first photo. */
  cardImage?: string;
  items: PlaceItem[];
  /** "Find it in person at…"; empty/absent = the line is left out. */
  stockists?: PlaceStockist[];
};

const img = (file: string, width: number, height: number, alt: string): PlaceImage => ({
  src: `/images/places/${file}.webp`,
  width,
  height,
  alt,
});

export const places: Place[] = [
  {
    slug: "oceanside",
    name: "Oceanside",
    state: "CA",
    blurb: "The MOP pelican, drawn by JCM and found in Oceanside, on a piling with Oceanside in script.",
    cardImage: "/images/oceanside-pelican-allover-tee/model-front-2.webp", // John's favorite
    items: [
      {
        id: "oceanside-classic",
        name: "Oceanside Pelican Classic Tee",
        kind: "classic",
        line: "The pelican on a piling with Oceanside in script, on a soft natural tee.",
        href: "/classic-oceanside-pelican-tee",
        priceSlug: "classic-oceanside-pelican-tee",
        images: [
          img("oceanside-classic-model", 497, 498, "A model wearing a natural tee with the MOP pelican on a piling and Oceanside in script"),
          img("oceanside-classic-flat", 497, 498, "Natural tee, flat: the MOP pelican on a piling with Oceanside in script"),
        ],
      },
      {
        id: "oceanside-allover",
        name: "Oceanside Pelican All-Over",
        kind: "allover",
        line: "The pelican in the clouds, printed edge to edge on blue, with a blue collar.",
        href: "/oceanside-pelican-allover-tee",
        priceSlug: "oceanside-pelican-allover-tee",
        images: [
          { src: "/images/oceanside-pelican-allover-tee/model-front-2.webp", width: 1000, height: 1000, alt: "A model wearing a blue all-over tee covered in clouds, with the MOP pelican on a piling and Oceanside in script" },
          { src: "/images/oceanside-pelican-allover-tee/model-back-2.webp", width: 1000, height: 1000, alt: "Back of the blue cloud all-over tee: a seagull soaring across the sky, with MOP handwritten in the corner" },
        ],
      },
    ],
  },
  {
    slug: "carlsbad",
    name: "Carlsbad",
    state: "CA",
    blurb: "The stairs down to the beach, printed edge to edge.",
    items: [
      {
        id: "carlsbad-allover",
        name: "Carlsbad All-Over",
        kind: "allover",
        line: "The beach stairs and the blue Pacific all the way around, with the pelican on the chest.",
        href: "/carlsbad-allover-tee",
        priceSlug: "carlsbad-allover-tee",
        images: [
          { src: "/images/carlsbad-allover-tee/model-front-2.webp", width: 1000, height: 1000, alt: "A model wearing an all-over tee printed with the stairs down to the beach in Carlsbad, with a small pelican and Carlsbad on the chest" },
          { src: "/images/carlsbad-allover-tee/model-back-2.webp", width: 1000, height: 1000, alt: "Back of the Carlsbad all-over tee: the same stairs and ocean, with MOP handwritten in the corner" },
        ],
      },
    ],
  },
  {
    slug: "los-angeles",
    name: "Los Angeles",
    state: "CA",
    blurb: "A shooting star over the city.",
    items: [
      {
        id: "la-shooting-star",
        name: "Shooting Star Classic Tee",
        kind: "classic",
        line: "A shooting star with a long trail, with Los Angeles in script. Black tee.",
        // the same page as the Shooting Star tee, with its Los Angeles text already picked
        href: "/classic-shooting-star-tee?text=los-angeles",
        priceSlug: "classic-shooting-star-tee",
        previewFlag: "shooting-star",
        images: [{ src: "/images/classic-shooting-star-tee/los-angeles-front.webp", width: 800, height: 800, alt: "A black tee with a shooting star and a long trail, Los Angeles in white script at the top right" }],
      },
    ],
  },
  {
    slug: "palm-springs",
    name: "Palm Springs",
    state: "CA",
    blurb: "Pools, mid-century postcards and the odd UFO over the desert.",
    items: [
      {
        id: "ps-desert-visitors",
        name: "Desert Visitors Classic Tee",
        kind: "classic",
        line: "The sunglasses alpaca at sunset with a UFO overhead: Palm Springs, out of this world.",
        // the same page as the UFO Desert Visitors tee, with its Palm Springs text already picked
        href: "/classic-ufo-desert-alpaca-tee?text=palm-springs",
        priceSlug: "classic-ufo-desert-alpaca-tee",
        images: [
          { src: "/images/classic-ufo-desert-alpaca-tee/palm-springs-gold-front.webp", width: 1000, height: 1000, alt: "A light gold tee, flat: the MOP alpaca in a sunset circle, wind turbines, a UFO and PALM SPRINGS out of this world" },
          { src: "/images/classic-ufo-desert-alpaca-tee/palm-springs-gold-model-front.webp", width: 1000, height: 1000, alt: "A model wearing the light gold tee with the MOP alpaca, a UFO and PALM SPRINGS out of this world" },
        ],
      },
      {
        id: "ps-midmod",
        name: "Mid-Mod Postcard Classic Tee",
        kind: "classic",
        line: "A mid-century postcard: the alpaca on a pool float, palms behind, a pineapple floating by.",
        images: [
          img("ps-midmod", 800, 800, "A natural tee, flat, with a mid-century pool postcard print: the MOP alpaca on a float, palms and a pineapple, Palm Springs California"),
          img("ps-midmod-model", 800, 800, "A model wearing the natural tee with the mid-century pool postcard print, Palm Springs California"),
        ],
      },
      {
        id: "ps-poolday",
        name: "Pool Day Classic Tee",
        kind: "classic",
        line: "The alpaca floating in a sunset circle, palms and mountains behind.",
        images: [
          img("ps-poolday", 800, 800, "A natural tee, flat, with a round print of the MOP alpaca on a pool float under palms and mountains, Palm Springs California"),
          img("ps-poolday-model", 800, 800, "A model wearing the natural tee with the round pool day print, Palm Springs California"),
        ],
      },
      {
        id: "ps-pool-sunset",
        name: "Pool Sunset Classic Tee",
        kind: "classic",
        line: "A round pool sunset with palms: Palm Springs, California.",
        images: [img("ps-pool-sunset", 398, 398, "A natural tee with a round print of a pool at sunset between palm trees, PALM SPRINGS California")],
      },
      {
        id: "ps-music-heals",
        name: "Music Heals Edition",
        kind: "classic",
        line: "The Music Heals alpaca in orange, on black. Made for the shop.",
        images: [img("ps-music-heals-fixed", 600, 600, "A model wearing the black tee with MUSIC HEALS above the MOP alpaca in sunglasses and an orange jacket, and PALM SPRINGS below, Palm Springs")],
      },
    ],
    stockists: [
      { name: "Music Heals Inc.", street: "280 N Palm Canyon Dr", cityLine: "Palm Springs, CA 92262", mapsQuery: "Music Heals Inc., 280 N Palm Canyon Dr, Palm Springs, CA 92262" },
      { name: "Desert Mischief", cityLine: "Palm Springs, CA", mapsQuery: "Desert Mischief, Palm Springs, CA" },
    ],
  },
  {
    slug: "la-jolla",
    name: "La Jolla",
    state: "CA",
    blurb: "A sea lion on the rocks, La Jolla in script.",
    items: [
      {
        id: "la-jolla-sea-lion",
        name: "La Jolla Sea Lion Classic Tee",
        kind: "classic",
        line: "A sea lion in sunglasses on the rocks, with La Jolla in script beside him.",
        href: "/classic-la-jolla-sea-lion-tee",
        priceSlug: "classic-la-jolla-sea-lion-tee",
        images: [{ src: "/images/classic-la-jolla-sea-lion-tee/front.webp", width: 1000, height: 1000, alt: "Natural tee, flat: a sea lion in sunglasses on a rock by the water, with La Jolla in script beside him" }],
      },
    ],
  },
  {
    slug: "joshua-tree",
    name: "Joshua Tree",
    state: "CA",
    blurb: "A shooting star over the desert, and a UFO that stopped for a tortoise.",
    items: [
      {
        id: "jt-shooting-star",
        name: "Shooting Star Classic Tee",
        kind: "classic",
        line: "A shooting star with a long trail, with Joshua Tree in script. Black tee.",
        // the same page as the Shooting Star tee, with its Joshua Tree text already picked
        href: "/classic-shooting-star-tee?text=joshua-tree",
        priceSlug: "classic-shooting-star-tee",
        previewFlag: "shooting-star",
        images: [{ src: "/images/classic-shooting-star-tee/joshua-tree-front.webp", width: 800, height: 800, alt: "A black tee with a shooting star and a long trail, Joshua Tree in white script at the top right" }],
      },
      {
        id: "jt-ufo-tortoise",
        name: "Joshua Tree UFO Classic Tee",
        kind: "classic",
        line: "A UFO over Joshua trees and boulders, a tortoise crossing below.",
        href: "/classic-joshua-tree-ufo-tee",
        priceSlug: "classic-joshua-tree-ufo-tee",
        images: [{ src: "/images/classic-joshua-tree-ufo-tee/light-blue-front.webp", width: 1000, height: 1000, alt: "A light blue tee, flat: a UFO beaming up a tortoise over boulders and Joshua trees, with Joshua Tree, California underneath" }],
      },
    ],
  },
  {
    slug: "morro-bay",
    name: "Morro Bay",
    state: "CA",
    blurb: "Sea otters float in the bay under Morro Rock, and the Curious Otter shirt is printed with one.",
    items: [
      {
        id: "morro-bay-otter",
        name: "Curious Otter All-Over",
        kind: "allover",
        line: "A sea otter floating in calm blue water with Morro Bay in script beside him. The water carries on around the back.",
        href: "/curious-otter-allover-tee?text=morro-bay",
        priceSlug: "curious-otter-allover-tee",
        images: [
          { src: "/images/curious-otter-allover-tee/morro-bay-model-front-bright.webp", width: 1000, height: 1000, alt: "A model wearing the Curious Otter All-Over tee: a sea otter floating in blue water with Morro Bay in script beside him" },
          { src: "/images/curious-otter-allover-tee/model-back-bright.webp", width: 1000, height: 1000, alt: "Back of the Curious Otter All-Over tee: the same blue water with MOP handwritten in the corner" },
        ],
      },
    ],
  },
  {
    slug: "naples",
    name: "Naples",
    state: "FL",
    blurb: "The classy rabbit, dressed for the first tee, with Naples, Florida in script.",
    items: [
      {
        id: "naples-rabbit",
        name: "Naples Rabbit Classic Tee",
        kind: "classic",
        line: "Monocle, bow tie and a golf swing with the ball flying off, in forest green or navy.",
        href: "/classic-naples-rabbit-tee",
        priceSlug: "classic-naples-rabbit-tee",
        images: [
          { src: "/images/classic-naples-rabbit-tee/forest-front-v7.webp", width: 1000, height: 1000, alt: "Forest green tee, flat: a white rabbit in a monocle, orange bow tie and black tuxedo swinging a golf club, the ball flying off, with Naples, Florida in script" },
          { src: "/images/classic-naples-rabbit-tee/forest-model-front-v7.webp", width: 1000, height: 1000, alt: "A model wearing the Naples rabbit golf tee in forest green" },
        ],
      },
    ],
  },
  {
    slug: "florida-gulf-coast",
    name: "Florida Gulf Coast",
    state: "",
    blurb: "White sand and green water: photos from Pensacola Beach and Perdido Key.",
    items: [
      {
        id: "fl-gulf-coast-tee",
        name: "Gulf Coast Tee",
        kind: "allover",
        line: "An all-over print of the Gulf shore, from photos taken at Pensacola Beach and Perdido Key.",
        href: "/coast-tee",
        priceSlug: "coast-tee",
        images: [
          { src: "/images/catalog/coast-tee/flat.78c7c689.webp", width: 1600, height: 1600, alt: "Flat view of the Gulf Coast Tee, an all-over print of white sand beach and Gulf water" },
          { src: "/images/catalog/coast-tee/model-left-front.844ff4d5.webp", width: 1600, height: 1600, alt: "A model wearing the Gulf Coast Tee, printed edge to edge with a Gulf beach scene" },
        ],
      },
    ],
  },
];

// Items behind a preview switch that is off are not on the pages (checked once, when the server starts).
for (const c of places) c.items = c.items.filter((i) => isPreviewLive(i.previewFlag));
// a place with nothing to show (its only shirt is behind a switch) is left out
for (let i = places.length - 1; i >= 0; i--) if (places[i].items.length === 0) places.splice(i, 1);

/** "Oceanside, CA" for a town; just the name when there is no state ("Florida Gulf Coast"). */
export const placeLabel = (c: Pick<Place, "name" | "state">) => (c.state ? `${c.name}, ${c.state}` : c.name);
/** Lowest variant price of a linked catalog product, as "$44.76"; null if not priced. */
export function itemPrice(it: PlaceItem): string | null {
  const p = it.priceSlug ? getShopProduct(it.priceSlug) : undefined;
  let prices = p?.variants.map((v) => v.price).filter((n): n is number => typeof n === "number") ?? [];
  if (!p && it.priceSlug) {
    // an older product (public/products.ts): the shown total per size, lowest first
    const old = legacyProducts.products.find((x) => x.id === it.priceSlug);
    if (old) prices = (old.options.size ?? [undefined]).map((s) => getBaseTotalPrice(old, s));
  }
  return prices.length ? `$${Math.min(...prices).toFixed(2)}` : null;
}
export const getPlace = (slug: string) => places.find((c) => c.slug === slug);
export const placePath = (c: Place) => `/places/${c.slug}`;
export const stockistMapsHref = (s: PlaceStockist) => mapsHref(s.mapsQuery);
/** What an item without a product page says: "Coming soon", plus "available in shops" only where the place lists shops that carry its designs. */
export const soonLabel = (c: Pick<Place, "stockists">) => (c.stockists?.length ? "Coming soon / available in shops" : "Coming soon");
export const kindLabel = (k: PlaceItem["kind"]) => (k === "classic" ? "Classic tee" : "All-over");

/** The home page's "Shop by Place" cards: the place's first photo, its name and its page. */
export type PlaceCard = { label: string; href: string; image: string };
export const placeCards = (): PlaceCard[] =>
  places.filter((c) => c.items.length > 0).map((c) => ({ label: placeLabel(c), href: placePath(c), image: c.cardImage ?? c.items[0].images[0].src }));
