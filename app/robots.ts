// /robots.txt. /meta-checkout only ever redirects a Meta Shops cart to Stripe: nothing to crawl.
import type { MetadataRoute } from "next";
import { SITE_URL } from "../lib/share-meta.ts";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/meta-checkout"] }, sitemap: `${SITE_URL}/sitemap.xml` };
}
