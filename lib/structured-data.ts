// schema.org JSON-LD: who MOP is, in a form search engines and AI answers read
// (Google 10/25 described MOP as "born out of Chico, California"). The home page
// carries the store + the website (Google's site name); /about carries the store +
// the about page. Every fact here is one the site already states: keep them in step
// with SITE_DESCRIPTION and app/about/page.tsx, and never add one the site can't back.
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, abs, productShareImage } from "./share-meta.ts";
import { priceRange } from "./catalog/select.ts";
import type { PageProduct } from "./product-page.ts";

export const INSTAGRAM_URL = "https://www.instagram.com/mopclothingco/";
export const ETSY_URL = "https://www.etsy.com/shop/ModOrangePineapple";
/** The brand's official profiles (Organization sameAs). No Facebook page is linked on the site yet. */
export const SAME_AS = [INSTAGRAM_URL, ETSY_URL];
export const ALTERNATE_NAMES = ["Modern Orange Pineapple", "MOP"];
/** Where the brand says it's from (the Instagram bio and SITE_DESCRIPTION end "Morro Bay, CA"). */
export const HOME_TOWN = { locality: "Morro Bay", region: "CA", country: "US" };

const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;

type Node = Record<string, unknown>;

export function organizationNode(): Node {
  return {
    "@type": "OnlineStore",
    "@id": ORG_ID,
    name: SITE_NAME,
    alternateName: ALTERNATE_NAMES,
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/apple-icon.png`,
    description: SITE_DESCRIPTION,
    address: {
      "@type": "PostalAddress",
      addressLocality: HOME_TOWN.locality,
      addressRegion: HOME_TOWN.region,
      addressCountry: HOME_TOWN.country,
    },
    sameAs: SAME_AS,
  };
}

/** The home page's graph: the store, and the website with its name (Google's site name). */
export function homeJsonLd(): Node {
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationNode(),
      {
        "@type": "WebSite",
        "@id": SITE_ID,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: ALTERNATE_NAMES,
        publisher: { "@id": ORG_ID },
      },
    ],
  };
}

/** /about's graph: the store, and the page that describes it. */
export function aboutJsonLd(description: string): Node {
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationNode(),
      {
        "@type": "AboutPage",
        url: `${SITE_URL}/about`,
        name: `About ${SITE_NAME}`,
        description,
        about: { "@id": ORG_ID },
        isPartOf: { "@id": SITE_ID },
      },
    ],
  };
}

/**
 * schema.org Product for a buyable product page. Only what the catalog holds: name, the copy's first
 * paragraph, photos, brand, and the live price (sale included, lib/sale.ts) in USD. One price is an Offer;
 * sizes that cost more make it an AggregateOffer from the lowest ("From $x" on the page) to the highest.
 * Every product on a live page can be bought now (made to order), so availability is InStock. No sku, ratings
 * or GTIN: the catalog has none. Callers pass only live, non-hidden products.
 */
export function productJsonLd(p: PageProduct, now?: number): Node | null {
  const r = priceRange(p, {}, now);
  if (!r) return null;
  const url = `${SITE_URL}/${p.slug}`;
  const photos = p.images.flatMap((set) => set.images).filter((src) => /\.(webp|jpe?g|png)$/i.test(src));
  const share = productShareImage(p.slug);
  const images = Array.from(new Set([...(share ? [share] : []), ...photos].map(abs))).slice(0, 6);
  const base = { "@type": "Offer", url, priceCurrency: "USD", availability: "https://schema.org/InStock", itemCondition: "https://schema.org/NewCondition" };
  const money = (n: number) => n.toFixed(2);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.title,
    description: p.description.split(/\n\s*\n/)[0].replace(/\s+/g, " ").trim(),
    image: images,
    url,
    brand: { "@type": "Brand", name: SITE_NAME },
    offers:
      r.min === r.max
        ? { ...base, price: money(r.min) }
        : { "@type": "AggregateOffer", url, priceCurrency: "USD", lowPrice: money(r.min), highPrice: money(r.max), offerCount: p.variants.length, availability: base.availability },
  };
}

/** The script body: JSON with "<" escaped, so no string in it can close the <script> tag. */
export const jsonLdScript = (data: Node) => JSON.stringify(data).replace(/</g, "\\u003c");
