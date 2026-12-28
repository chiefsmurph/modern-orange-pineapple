// Preview switches: a product with `previewFlag` (public/products.ts) is off sale (not on the home page,
// Places pages, sitemap or feeds; page and new checkouts say not found) until its switch is on. A switch is
// the environment variable MOP_<NAME>=1 (set in the app's .env, then rebuild: the home page is built ahead).
// Off by default. Pure: the products file and the browser bundle both import it.

export type PreviewFlag = "shooting-star" | "new-classics";

export const PREVIEW_ENV: Record<PreviewFlag, string> = {
  "shooting-star": "MOP_SHOOTING_STAR",
  // 12/28: the Pineapple Classic Tee, Navy on the Bolt Classic, and the home page favorites layout that leads with them.
  "new-classics": "MOP_NEW_CLASSICS",
};

/** True when there is no flag, or the flag's variable is exactly "1". */
export const isPreviewLive = (
  flag: PreviewFlag | undefined,
  env: Record<string, string | undefined> = typeof process !== "undefined" ? process.env : {}
) => !flag || env[PREVIEW_ENV[flag]] === "1";
