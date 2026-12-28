// The "In stock" sections at the top of the home page (John 12/27): what is physically on the
// shelf. The data is lib/in-stock.generated.json, written by scripts/gen-in-stock.mjs from the
// inventory sheet (public fields only). Price and link come from the existing product, never
// invented: a piece with no site product shows no price and no link.
// Display only for now: the link opens the normal made-to-order product page. Selling the shelf
// piece itself needs its own checkout (see the report in the commit message).
import legacy, { getPriceLabel } from "../public/products.ts";
import data from "./in-stock.generated.json" with { type: "json" };

export type StockSection = "classics" | "allovers";
export type StockCard = {
  key: string;
  name: string;
  color: string;
  image: string;
  /** "$27.73" from the existing product; undefined = no site product yet */
  price?: string;
  href?: string;
  /** just arrived: a "New" label, listed first */
  isNew?: boolean;
  /** "L" or "XL, 2XL": what is on hand */
  sizes: string[];
};

type Item = {
  section: StockSection;
  name: string;
  color: string;
  image: string;
  slug?: string;
  new?: boolean;
  linkColor?: string;
  sizes: { size: string; qty: number }[];
};

const card = (i: Item): StockCard => {
  const p = i.slug ? legacy.products.find((x) => x.id === i.slug && !x.retired && !x.comingSoon) : undefined;
  return {
    key: `${i.section}-${i.name}-${i.color}`,
    name: i.name,
    color: i.color,
    image: i.image,
    ...(i.new ? { isNew: true } : {}),
    ...(p ? { price: getPriceLabel(p), href: `/${p.id}${i.linkColor ? `?color=${encodeURIComponent(i.linkColor)}` : ""}` } : {}),
    sizes: i.sizes.map((s) => s.size),
  };
};

export const stockCards = (section: StockSection): StockCard[] =>
  (data.items as Item[])
    .filter((i) => i.section === section && i.sizes.length)
    // new arrivals first; the sort is stable, so the rest keep the sheet's order
    .sort((a, b) => Number(!!b.new) - Number(!!a.new))
    .map(card);
