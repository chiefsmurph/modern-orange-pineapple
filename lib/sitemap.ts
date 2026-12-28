// Which paths /sitemap.xml lists (app/sitemap.ts): the home page, every product page that is on
// sale, the Places pages and the public info pages. Retired products (they redirect), coming-soon
// pages, /preview shop pages and the cart/account flows are left out, as is anything robots.ts
// disallows.
import products, { isLiveProduct } from "../public/products.ts";
import { shopProducts } from "./catalog/index.ts";
import { places, placePath } from "./places.ts";

export const INFO_PATHS = ["/about", "/shipping-returns", "/custom", "/ideas"];

/** Every path that belongs in the sitemap, in order, without the site origin. */
export function sitemapPaths(): string[] {
  const legacy = products.products.filter((p) => !p.retired && !p.comingSoon && !p.superseded && isLiveProduct(p)).map((p) => `/${p.id}`);
  const catalog = shopProducts.map((p) => `/${p.slug}`);
  return Array.from(new Set(["/", ...catalog, ...legacy, "/places", ...places.map(placePath), ...INFO_PATHS]));
}
