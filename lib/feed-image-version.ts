// Server-only: ?v= cache-buster for the feeds' image links (see lib/google-feed.ts). 8 hex of the
// image file's content, so Meta/Google re-download an image whose filename didn't change.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { IMAGE_VERSION } from "./google-feed.ts";

const cache = new Map<string, string>();
export const imageVersionOf = (p: string): string => {
  let v = cache.get(p);
  if (v) return v;
  try {
    v = createHash("sha256").update(readFileSync(path.join(process.cwd(), "public", p))).digest("hex").slice(0, 8);
  } catch {
    v = IMAGE_VERSION; // unreadable file: still versioned
  }
  cache.set(p, v);
  return v;
};
