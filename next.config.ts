// next.config.ts
import type { NextConfig } from 'next';
import products from './public/products.ts';
import { retiredCatalog } from './lib/catalog/retired.ts';

const nextConfig: NextConfig = {
  images: {
    // next/image serves product photos as AVIF (WebP fallback) at the displayed width.
    formats: ['image/avif', 'image/webp'],
    // Keep optimized copies (.next/cache/images) for a day instead of 60 s.
    // Short enough that replacing a photo under the same filename shows up by
    // tomorrow; new filenames show up immediately.
    minimumCacheTTL: 86400,
  },
  // The private artist previews (app/preview) are never indexed, page or images.
  async headers() {
    return [
      {
        source: "/preview/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      { source: "/gift/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
  // Retired products (public/products.ts `retired`, lib/catalog/retired.ts) move
  // permanently to their replacement, so old links and QR codes still land
  // somewhere. Query strings (e.g. Stripe's ?status=success) are passed through.
  async redirects() {
    const plain = [
      ...products.products
        .filter((p) => p.retired)
        .map((p) => ({ slug: p.id, redirectTo: p.retired!.redirectTo })),
      ...Object.entries(retiredCatalog).map(([slug, r]) => ({ slug, redirectTo: r.redirectTo })),
    ].map(({ slug, redirectTo }) => ({
      source: `/${slug}`,
      destination: redirectTo,
      statusCode: 301 as const,
    }));
    return [
      // The Cities section became Places (12/27): every old /cities URL moves permanently.
      // Next keeps the query string on redirects.
      { source: "/cities", destination: "/places", statusCode: 301 as const },
      { source: "/cities/:slug", destination: "/places/:slug", statusCode: 301 as const },
      // The Star design is off the Bolt Tee (slug original-star-tee, John 12/05): a link that
      // asks for it lands on the Star Classic. Listed BEFORE the plain redirects: the first
      // match wins, and the plain /original-star-tee -> /classic-bolt-tee would shadow it.
      {
        source: "/original-star-tee",
        has: [{ type: "query" as const, key: "design", value: "star" }],
        destination: "/classic-star-tee",
        statusCode: 301 as const,
      },
      // Beanie links to the retired Printful Pelican Tee land on the beanie pelican (Military Green).
      {
        source: "/pelican-tee",
        has: [{ type: "query" as const, key: "style", value: "beanie" }],
        destination: "/classic-pelican-tee?color=Military%20Green",
        statusCode: 301 as const,
      },
      ...plain,
    ];
  },
  // experimental: {
  //   serverActions: true
  // },
};

export default nextConfig;
