import assert from "node:assert/strict";
import { classicCards, homeCards } from "../lib/shop-cards.ts";
import { homeSections, slugOf } from "../lib/home-sections.ts";
import { hiddenFromHome } from "../lib/catalog/copy.ts";

// Every product on sale shows on the page at least once, and no two cards share a link. A colour or text
// variant card (a favorite with a choice preselected) may open the same product as a More Classics card.
export const checkEveryProductShowsOnce = () => {
  const expected = Array.from(new Set([...classicCards(), ...homeCards()].map(slugOf))).filter((slug) => !hiddenFromHome.includes(slug)).sort();
  const cards = homeSections().flatMap((s) => s.cards);
  assert.deepEqual(Array.from(new Set(cards.map(slugOf))).sort(), expected, "no product on sale vanishes");
  const links = cards.map((c) => c.href);
  assert.equal(new Set(links).size, links.length, "no two cards have the same link");
  for (const c of cards) if (!c.href.includes("?")) assert.equal(links.filter((l) => l === c.href).length, 1);
};

