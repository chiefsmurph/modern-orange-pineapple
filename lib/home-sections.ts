// The home-page shop, split into sections (John 12/28). Nothing is listed by hand
// except John's favorites (lib/home-favorites.ts): every card comes from the
// catalog (classicCards + homeCards) and falls into exactly one section.
import { classicCards, homeCards, type ShopCard } from "./shop-cards.ts";
import { FAVORITE_ALLOVERS, FAVORITE_CLASSICS } from "./home-favorites.ts";

export type HomeSection = { id: string; heading: string; jump: string; sub?: string; cards: ShopCard[] };

export const slugOf = (card: ShopCard) => card.href.split("?")[0].replace(/^\//, "");

/** Older all-over products that carry no catalog `group`. */
const LEGACY_ALLOVERS = ["supersize-alpaca-tee"];
const isAllOver = (c: ShopCard) => c.group === "allover" || LEGACY_ALLOVERS.includes(slugOf(c)) || /all-over/i.test(c.title);
const isWomens = (c: ShopCard) => /(crop-top|tank|dress)/.test(slugOf(c));
const isEmbroidered = (c: ShopCard) => /(polo|snapback)/.test(slugOf(c));

const pick = (cards: ShopCard[], slugs: string[]) =>
  slugs.flatMap((s) => cards.filter((c) => slugOf(c) === s));

const CLASSIC_SUB = "Gildan heavyweight cotton. Free shipping.";

export function homeSections(): HomeSection[] {
  const classics = classicCards();
  const classicSet = new Set(classics.map(slugOf));
  const rest = homeCards().filter((c) => !classicSet.has(slugOf(c)));
  const allOvers = rest.filter(isAllOver);
  const others = rest.filter((c) => !isAllOver(c));
  const women = others.filter(isWomens);
  const embroidered = others.filter((c) => !isWomens(c) && isEmbroidered(c));
  const more = others.filter((c) => !isWomens(c) && !isEmbroidered(c));

  const favClassics = pick(classics, FAVORITE_CLASSICS);
  const favAllOvers = pick(allOvers, FAVORITE_ALLOVERS);
  const without = (cards: ShopCard[], fav: ShopCard[]) => cards.filter((c) => !fav.includes(c));

  const sections: HomeSection[] = [
    { id: "favorite-classics", heading: "John's Favorites: Classics", jump: "Classics", sub: CLASSIC_SUB, cards: favClassics },
    { id: "favorite-all-overs", heading: "John's Favorites: All-Overs", jump: "All-Overs", cards: favAllOvers },
    { id: "more-classics", heading: "More Classics", jump: "More Classics", sub: CLASSIC_SUB, cards: without(classics, favClassics) },
    { id: "more-all-overs", heading: "More All-Overs", jump: "More All-Overs", cards: without(allOvers, favAllOvers) },
    { id: "womens", heading: "Women's", jump: "Women's", cards: women },
    { id: "embroidered", heading: "Embroidered", jump: "Embroidered", cards: embroidered },
    { id: "more", heading: "More", jump: "More", cards: more },
  ];
  return sections.filter((s) => s.cards.length > 0);
}
