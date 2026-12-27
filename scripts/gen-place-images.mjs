// One-off/optional: builds public/images/places/*.webp from John's source photos and Yoycol previews
// (the originals live outside the repo, in ~/Documents/MOP). Re-run only if a source changes.
import sharp from "sharp";
import os from "node:os";
const H = os.homedir() + "/Documents/MOP/";
const out = "public/images/places/";
const jobs = [
  ["oceanside-classic-flat", "designs/oceanside-pelican-2026-12-24/yoycol/YOYCOL-classic-oceanside-flat.png"],
  ["oceanside-classic-model", "designs/oceanside-pelican-2026-12-24/yoycol/YOYCOL-classic-oceanside-model.png"],
  ["oceanside-allover-front", "designs/oceanside-pelican-2026-12-24/yoycol/YOYCOL-preview-front-bluecollar.png"],
  ["oceanside-allover-back", "designs/oceanside-pelican-2026-12-24/yoycol/YOYCOL-preview-back-bluecollar.png"],
  ["ps-desert-visitors", "2026-12-22-music-heals-rack/desert-visitors-palm-springs-REAL-0010.jpg"],
  ["ps-midmod", "photos-2026-12-05/final/etsy-ps-midmod.jpg"],
  ["ps-poolday", "photos-2026-12-05/final/etsy-ps-poolday.jpg"],
  ["ps-pool-sunset", "designs/yoycol-previews-2026-12-26/10-pool-sunset-flat.png"],
  ["ps-music-heals", "designs/yoycol-previews-2026-12-26/08-music-heals-black-flat.png"],
  ["la-jolla-sea-lion", "designs/la-jolla-sea-lion-2026-12-25/print/mock-from-print-file.jpg"],
  ["jt-ufo-tortoise", "photos-2026-12-06/mop-4-classics-post.jpg", { left: 546, top: 6, width: 526, height: 664 }],
];
for (const [name, src, crop] of jobs) {
  let img = sharp(H + src);
  if (crop) img = img.extract(crop);
  const { width, height } = await img.clone().resize(800, 800, { fit: "inside", withoutEnlargement: true }).toBuffer({ resolveWithObject: true }).then((r) => r.info);
  await img.resize(800, 800, { fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toFile(`${out}${name}.webp`);
  console.log(name, width, height);
}
