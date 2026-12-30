// The home-page shop, split into sections (John 12/28). Nothing is listed by hand
// except John's favorites (lib/home-favorites.ts): every card comes from the
// catalog (classicCards + homeCards) and falls into exactly one section.
import { classicCards, homeCards, type ShopCard } from "./shop-cards.ts";
import { hiddenFromHome, valueLabel } from "./catalog/copy.ts";
import { getShopProduct } from "./catalog/index.ts";
import { imagesFor, normalizeSelection, syncedQuery } from "./catalog/select.ts";
import { FAVORITE_ALLOVERS, favoriteClassics, type Favorite } from "./home-favorites.ts";

export type HomeSection = { id: string; heading: string; jump: string; sub?: string; cards: ShopCard[] };

export const slugOf = (card: ShopCard) => card.href.split("?")[0].replace(/^\//, "");

/** Older all-over products that carry no catalog `group`. */
const LEGACY_ALLOVERS = ["supersize-alpaca-tee", "blue-sky-cotton-shorts"];
const isAllOver = (c: ShopCard) => c.group === "allover" || LEGACY_ALLOVERS.includes(slugOf(c)) || /all-over/i.test(c.title);
const isWomens = (c: ShopCard) => /(crop-top|tank|dress)/.test(slugOf(c));
const isEmbroidered = (c: ShopCard) => /(polo|snapback)/.test(slugOf(c));

const isPhoneCaseCard = (c: ShopCard) => /-phone-case$/.test(slugOf(c));

/** Favorites as cards: a plain slug is the product's own card; with a query it is a variant card (own link, picture, name). */
const pickFavorites = (cards: ShopCard[], favs: Favorite[]): ShopCard[] =>
  favs.flatMap((f) =>
    cards
      .filter((c) => slugOf(c) === f.slug)
      .map((c) =>
        f.query || f.image || f.title
          ? {
              ...c,
              href: f.query ? `${c.href.split("?")[0]}?${f.query}` : c.href,
              image: f.image ?? c.image,
              title: f.title ?? c.title,
              shortTitle: f.shortTitle ?? f.title ?? c.shortTitle,
            }
          : c
      )
  );

/**
 * More Classics (John 12/28: "too many natural shirts in the middle of the page"): this order keeps two pale
 * shirts from sitting side by side, the Rabbit card opens on Navy. Anything not listed goes last.
 */
const MORE_CLASSICS_ORDER = [
  "classic-ufo-desert-alpaca-tee", // light blue
  "classic-ufo-floatie-alpaca-tee", // light pink
  "classic-star-tee", // natural
  "classic-rabbit-tee", // navy
  "classic-nolli-tee", // white
  "classic-pelican-tee", // natural
  "classic-bolt-tee", // white; here only when it is not a favorite
];
const MORE_CLASSICS_LEAD: Favorite[] = [
  { slug: "classic-rabbit-tee", query: "color=Navy", image: "/images/classic-rabbit-tee/navy-front.webp" },
];
const arrangeMore = (cards: ShopCard[]): ShopCard[] => {
  const rank = (c: ShopCard) => (MORE_CLASSICS_ORDER.indexOf(slugOf(c)) + 1 || Infinity);
  return [...cards]
    .sort((a, b) => (rank(a) === rank(b) ? 0 : rank(a) - rank(b)))
    .map((c) => pickFavorites([c], MORE_CLASSICS_LEAD)[0] ?? c);
};

/**
 * The Sky Tee as one card per sky (John 12/29): each sky's own flat front picture, its own name, and a link
 * that opens the same product on that sky (?sky=...). Same price and shipping as the product card; no swatch row.
 * Only the home section changes: the product, feed, sitemap and variants are untouched.
 */
export const splitSkies = (cards: ShopCard[]): ShopCard[] =>
  cards.flatMap((c) => {
    const product = slugOf(c) === "sky-tee" ? getShopProduct("sky-tee") : undefined;
    // Milky Way leads (John 12/29); the rest keep the product's own order.
    const skies = [...(product?.options.sky ?? [])].sort((x, y) => Number(/milky/.test(y)) - Number(/milky/.test(x)));
    if (!product || skies.length < 2) return [c];
    return skies.map((sky) => {
      const sel = { ...normalizeSelection(product), sky };
      const imgs = imagesFor(product, sel);
      const name = `${valueLabel("sky", sky, product.optionLabels)} Sky Tee`;
      const { swatches: _swatches, ...rest } = c;
      return {
        ...rest,
        href: `/${product.slug}?${syncedQuery("", ["sky"], sel)}`,
        image: imgs.find((i) => /-flat\./.test(i)) ?? imgs[0],
        title: name,
        shortTitle: name,
      };
    });
  });

const CLASSIC_SUB = "Gildan heavyweight cotton. Free shipping.";

export function homeSections(): HomeSection[] {
  const classics = classicCards();
  const classicSet = new Set(classics.map(slugOf));
  // the old big-character Dusk and Night are off the home page (John 12/28); their pages still work
  const rest = homeCards().filter((c) => !classicSet.has(slugOf(c)) && !hiddenFromHome.includes(slugOf(c)));
  const allOvers = rest.filter(isAllOver);
  const cases = rest.filter(isPhoneCaseCard);
  const others = rest.filter((c) => !isAllOver(c) && !isPhoneCaseCard(c));
  const women = others.filter(isWomens);
  const embroidered = others.filter((c) => !isWomens(c) && isEmbroidered(c));
  const more = others.filter((c) => !isWomens(c) && !isEmbroidered(c));

  const favs = favoriteClassics();
  const favClassics = pickFavorites(classics, favs);
  // a plain favorite leaves More Classics; a variant card (colour or text choice) leaves the plain card where it is
  const only = new Set(favs.filter((f) => f.only).map((f) => f.slug));
  const plainFavs = [...favClassics.filter((c) => !c.href.includes("?")), ...classics.filter((c) => only.has(slugOf(c)))];
  const favAllOvers = pickFavorites(allOvers, FAVORITE_ALLOVERS);
  // one card per all-over: a favorite opened on a colour or sky still counts as that product
  const favAllOverSlugs = new Set(favAllOvers.map(slugOf));
  const without = (cards: ShopCard[], fav: ShopCard[]) => cards.filter((c) => !fav.includes(c));

  const sections: HomeSection[] = [
    { id: "favorite-classics", heading: "John's Favorites: Classics", jump: "Classics", sub: CLASSIC_SUB, cards: favClassics },
    { id: "favorite-all-overs", heading: "John's Favorites: All-Overs", jump: "All-Overs", cards: favAllOvers },
    { id: "more-classics", heading: "More Classics", jump: "More Classics", sub: CLASSIC_SUB, cards: arrangeMore(without(classics, plainFavs)) },
    { id: "more-all-overs", heading: "More All-Overs", jump: "More All-Overs", cards: splitSkies(allOvers.filter((c) => !favAllOverSlugs.has(slugOf(c)))) },
    { id: "womens", heading: "Women's", jump: "Women's", cards: women },
    { id: "embroidered", heading: "Embroidered", jump: "Embroidered", cards: embroidered },
    { id: "phone-cases", heading: "Phone Cases", jump: "Phone Cases", sub: "iPhone 14 to 17. Free shipping.", cards: cases },
    { id: "more", heading: "More", jump: "More", cards: more },
  ];
  return sections.filter((s) => s.cards.length > 0);
}
