// One-off/optional: builds public/images/places/*.webp from John's source photos and Yoycol previews
// (the originals live outside the repo, in ~/Documents/MOP). Re-run only if a source changes.
import sharp from "sharp";
import os from "node:os";
const H = os.homedir() + "/Documents/MOP/";
const out = "public/images/places/";
const jobs = [
  ["oceanside-classic-flat", "designs/oceanside-pelican-2026-12-24/yoycol/YOYCOL-classic-oceanside-flat.png"],
  ["oceanside-classic-model", "designs/oceanside-pelican-2026-12-24/yoycol/YOYCOL-classic-oceanside-model.png"],
  ["oceanside-allover-front", "designs/oceanside-own-photos-2026-12-27/yoycol-mock-v5/model-front-v5C-QKRU1.png"],
  ["oceanside-allover-back", "designs/oceanside-own-photos-2026-12-27/yoycol-mock-v4/model-back-v4b-seagull.png"],
  ["ps-desert-visitors", "designs/yoycol-previews-2026-12-26/04-desert-visitors-flat.png"],
  ["ps-desert-visitors-model", "designs/yoycol-previews-2026-12-26/04-desert-visitors-model.png"],
  // clean Yoycol Gildan mockups (flat = natural_3, model = natural_1), not the dark hanger photos
  ["ps-midmod", "designs/palm-springs-concepts/yoycol-mockups/Palm_Springs_Mid-Mod_Postcard_-_Gildan/natural_3.jpg"],
  ["ps-midmod-model", "designs/palm-springs-concepts/yoycol-mockups/Palm_Springs_Mid-Mod_Postcard_-_Gildan/natural_1.jpg"],
  ["ps-poolday", "designs/palm-springs-concepts/yoycol-mockups/Palm_Springs_Pool_Day_-_Gildan/natural_3.jpg"],
  ["ps-poolday-model", "designs/palm-springs-concepts/yoycol-mockups/Palm_Springs_Pool_Day_-_Gildan/natural_1.jpg"],
  ["ps-pool-sunset", "designs/yoycol-previews-2026-12-26/10-pool-sunset-flat.png"],
  ["ps-music-heals", "designs/yoycol-previews-2026-12-26/08-music-heals-black-flat.png"],
  ["la-jolla-sea-lion", "designs/la-jolla-sea-lion-2026-12-25/print/mock-from-print-file.jpg"],
  ["jt-ufo-tortoise", "designs/yoycol-previews-2026-12-26/05-joshua-tree-flat.png"],
];
for (const [name, src, crop] of jobs) {
  let img = sharp(H + src);
  if (crop) img = img.extract(crop);
  const { width, height } = await img.clone().resize(800, 800, { fit: "inside", withoutEnlargement: true }).toBuffer({ resolveWithObject: true }).then((r) => r.info);
  await img.resize(800, 800, { fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toFile(`${out}${name}.webp`);
  console.log(name, width, height);
}

// Morro Bay card: the existing Curious Otter product photos (in the repo).
for (const [name, src] of [["morro-bay-otter-front", "public/images/curious-otter-allover-tee/model-front.webp"], ["morro-bay-otter-back", "public/images/curious-otter-allover-tee/model-back.webp"]])
  await sharp(src).webp({ quality: 80 }).toFile(`${out}${name}.webp`);

// Oceanside Pelican Classic Tee product photos (Yoycol QKMWX mockups, 497 px originals).
const O = H + "designs/oceanside-pelican-2026-12-24/yoycol/YOYCOL-classic-oceanside-";
const pd = "public/images/classic-oceanside-pelican-tee/";
await import("node:fs").then((fs) => fs.mkdirSync(pd, { recursive: true }));
await sharp(O + "flat.png").flatten({ background: "#ffffff" }).webp({ quality: 85 }).toFile(pd + "front.webp");
await sharp(O + "model.png").flatten({ background: "#ffffff" }).webp({ quality: 85 }).toFile(pd + "model-front.webp");
await sharp(O + "flat.png").flatten({ background: "#ffffff" }).resize(600, 600).jpeg({ quality: 88 }).toFile(pd + "checkout.jpg");
