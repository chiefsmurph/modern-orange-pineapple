// John's Favorites on the home page: EDIT THIS FILE to change them.
// One ordered list of product slugs per section (a slug is the page address
// without the slash, e.g. "classic-star-tee"). Five or six each reads well.
// A slug that is not on sale right now (retired, hidden or coming soon) is
// skipped with no gap, so a favorite can be listed ahead of its return.
// Everything not listed here shows in "More Classics" / "More All-Overs".
// This is a proposal, not final.
//
// An entry is a slug, or a variant card: the same product opened on a colour or text choice, with that
// choice's own picture (and name). A variant card does NOT take the plain card out of More Classics, so
// the same product can show twice as long as the two links differ (unless the entry says `only`).
import { isPreviewLive } from "./preview-flags.ts";

export type Favorite = {
  slug: string;
  /** Link query that preselects the choice, e.g. "color=Navy" or "text=palm-springs". */
  query?: string;
  /** The card's picture, when it is not the product's first photo. Swap the path to change a picture. */
  image?: string;
  /** The product shows only here: its plain card leaves More Classics too (otherwise a variant card leaves it there). */
  only?: boolean;
  title?: string;
  shortTitle?: string;
};

/** The layout that leads with the new shirts: used while MOP_NEW_CLASSICS=1 (lib/preview-flags.ts). John 12/28. */
export const FAVORITE_CLASSICS: Favorite[] = [
  {
    // Joshua Tree leads (John 12/28); Los Angeles and the plain navy one are choices on its page (needs MOP_SHOOTING_STAR)
    slug: "classic-shooting-star-tee",
    query: "text=joshua-tree",
    image: "/images/classic-shooting-star-tee/joshua-tree-front.webp",
    title: "Joshua Tree Shooting Star Classic Tee",
    shortTitle: "Joshua Tree Shooting Star",
    only: true,
  },
  {
    slug: "classic-pelican-tee",
    query: "color=Military%20Green",
    image: "/images/classic-pelican-tee/military-green-front.jpg",
    title: "Beanie Pelican Classic Tee",
    shortTitle: "Beanie Pelican Classic",
  },
  { slug: "classic-big-alpaca-tee" }, // the smoking alpaca
  {
    slug: "classic-bolt-tee",
    // Red, so it does not repeat the navy Shooting Star; every colour is on its page (John 12/28)
    query: "color=Red",
    image: "/images/classic-bolt-tee/red-front-small.webp",
    only: true,
  },
  {
    slug: "classic-ufo-desert-alpaca-tee",
    query: "text=palm-springs",
    image: "/images/classic-ufo-desert-alpaca-tee/palm-springs-gold-front.webp",
    title: "UFO Desert Visitors Palm Springs Classic Tee",
    shortTitle: "Desert Visitors Palm Springs Classic",
  },
  { slug: "classic-pineapple-tee" },
];

/** The layout while the new shirts are off (what the page showed before). */
export const FAVORITE_CLASSICS_BASIC: Favorite[] = [
  { slug: "classic-big-alpaca-tee" }, // the smoking alpaca
  { slug: "classic-pelican-tee" },
  { slug: "classic-rabbit-tee" },
  { slug: "classic-star-tee" },
  { slug: "classic-bolt-tee" },
];

export const favoriteClassics = (env?: Record<string, string | undefined>): Favorite[] =>
  isPreviewLive("new-classics", env) ? FAVORITE_CLASSICS : FAVORITE_CLASSICS_BASIC;

/** John 12/28: the Space Alpaca leads; the Sky Tee shows another sky, since Orbital Sunset is the Space Alpaca's background. */
export const FAVORITE_ALLOVERS: Favorite[] = [
  { slug: "oceanside-pelican-allover-tee" },
  { slug: "shooting-star-allover-tee" }, // John 12/28
  { slug: "blue-sky-cotton-shorts" }, // the shorts lead, right under the classics (John 12/28)
  {
    slug: "supersize-alpaca-tee",
    query: "color=Space",
    image: "/images/supersize-alpaca-tee/space-backdrop-front-2.webp",
    title: "Space Alpaca All-Over Tee",
    shortTitle: "Space Alpaca",
  },
  { slug: "day-all-over" },
  { slug: "coast-tee" },
  { slug: "curious-otter-allover-tee" },
  { slug: "sky-tee", query: "sky=milky-way", image: "/images/catalog/sky-tee/milky-way-flat.6a872c1f.webp" },
  { slug: "gold-stripes" },
];
