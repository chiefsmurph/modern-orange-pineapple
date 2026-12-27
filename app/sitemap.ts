// /sitemap.xml (paths decided in lib/sitemap.ts).
import type { MetadataRoute } from "next";
import { sitemapPaths } from "@/lib/sitemap";
import { SITE_URL } from "@/lib/share-meta";

export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapPaths().map((path) => ({ url: path === "/" ? SITE_URL : `${SITE_URL}${path}` }));
}
