// Private "gift pages" (/gift/<slug>): one per music artist, offering one free shirt.
// Unguessable slug (kebab name + 8 hex), noindex, in no sitemap, linked from nowhere.
// Designs come from the live catalog (public/products.ts): real garment pictures, and only the sizes
// that product really offers. Never claim the shirt was custom made, or that the artist endorses MOP.
import products, { isLiveProduct, liveOptions } from "../public/products.ts";

export type GiftDesignKey = "star-allover" | "otter-allover" | "milky-way-allover" | "rabbit-navy" | "pelican-natural" | "star-natural";

type GiftDesignDef = { product: string; image: string; label: string; alt: string; color?: string; text?: string };

const DEFS: Record<GiftDesignKey, GiftDesignDef> = {
  "star-allover": { product: "shooting-star-allover-tee", image: "/images/shooting-star-allover-tee/model-front-2.webp", label: "Shooting Star All-Over Tee", alt: "All-over tee: a shooting star on a night sky with a crescent moon" },
  "otter-allover": { product: "curious-otter-allover-tee", text: "No text", image: "/images/curious-otter-allover-tee/model-front.webp", label: "Curious Otter All-Over Tee", alt: "All-over tee: a sea otter floating in calm water under a foggy sky" },
  "milky-way-allover": { product: "milky-way-allover-tee", image: "/images/milky-way-allover-tee/model-front.webp", label: "Milky Way All-Over Tee", alt: "All-over tee: the Milky Way across a deep space sky" },
  "rabbit-navy": { product: "classic-rabbit-tee", color: "Navy", image: "/images/classic-rabbit-tee/navy-front.webp", label: "Rabbit Classic Tee, navy", alt: "Navy tee with the MOP rabbit" },
  "pelican-natural": { product: "classic-pelican-tee", color: "Natural", image: "/images/classic-pelican-tee/natural-front.webp", label: "Pelican Classic Tee, natural", alt: "Natural tee with the MOP pelican" },
  "star-natural": { product: "classic-star-tee", color: "Natural", image: "/images/classic-star-tee/natural-front-small.webp", label: "Star Classic Tee, natural", alt: "Natural tee with a bright yellow star" },
};

export type GiftDesign = { key: GiftDesignKey; label: string; image: string; alt: string; sizes: string[]; live: boolean };

export function giftDesign(key: string): GiftDesign | null {
  const d = (DEFS as Record<string, GiftDesignDef | undefined>)[key];
  if (!d) return null;
  const p = products.products.find((x) => x.id === d.product);
  const sizes = (p && liveOptions(p).size) || [];
  return { key: key as GiftDesignKey, label: d.label, image: d.image, alt: d.alt, sizes: [...sizes], live: !!p && !p.retired && !p.comingSoon && !p.superseded && isLiveProduct(p) && sizes.length > 0 };
}

export type GiftPage = {
  /** Unguessable: kebab name + "-" + 8 random hex. */
  slug: string;
  /** Artist or band name, as it is greeted. */
  name: string;
  featured: GiftDesignKey;
  /** Optional: a second pick, shown first in "Or pick a different one". */
  second?: GiftDesignKey;
  /** The other designs offered, in order. */
  others: GiftDesignKey[];
};

export const giftPages: GiftPage[] = [
  {
    slug: "the-shins-7c41e9a2",
    name: "The Shins",
    featured: "star-allover",
    others: ["milky-way-allover", "otter-allover", "rabbit-navy", "pelican-natural", "star-natural"],
  },
  {
    slug: "danz-cm-fa8786ac",
    name: "Danz CM",
    featured: "star-allover",
    second: "milky-way-allover",
    others: ["star-natural", "otter-allover", "rabbit-navy", "pelican-natural"],
  },
  {
    slug: "dent-may-e2281386",
    name: "Dent May",
    featured: "pelican-natural",
    others: ["otter-allover", "rabbit-navy", "star-allover", "milky-way-allover", "star-natural"],
  },
  {
    slug: "mac-demarco-dde9d056",
    name: "Mac DeMarco",
    featured: "otter-allover",
    others: ["pelican-natural", "rabbit-navy", "star-allover", "milky-way-allover", "star-natural"],
  },
];

export const getGiftPage = (slug: string) => giftPages.find((g) => g.slug === slug) ?? null;

export const LIMITS = { name: 80, address: 300, note: 500 } as const;
