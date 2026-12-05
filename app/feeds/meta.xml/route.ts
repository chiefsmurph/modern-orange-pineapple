// /feeds/meta.xml — the product feed for Meta Commerce Manager (Instagram Shop),
// built at build time; see lib/google-feed.ts for how it differs from Google's.
import { shopProducts } from "@/lib/catalog";
import { saleClockNow } from "@/lib/sale";
import { googleFeedXml } from "@/lib/google-feed";
import { imageVersionOf } from "@/lib/feed-image-version";

// Dynamic (was built once): the Cyber Week sale lines appear only inside the window (lib/sale.ts).
export const dynamic = "force-dynamic";

export function GET() {
  return new Response(googleFeedXml(shopProducts, new Date(saleClockNow()), "meta", imageVersionOf), {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
