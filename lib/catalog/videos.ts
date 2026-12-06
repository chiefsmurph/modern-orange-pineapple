// Short silent loops shown in the product gallery (components/CatalogGallery.tsx),
// cut from real footage of the garment being worn. A loop only shows for the
// colours/styles it was filmed on (same `when` rules as the photos), so a page
// never shows a colour that isn't what ships. Files: public/videos/*-loop-web.mp4
// (H.264, 720x720, no audio track), posters in public/images/catalog/<slug>/.
import { matchesWhen } from "./select.ts";
import type { Selection } from "./types.ts";

export type CatalogVideo = { src: string; poster: string };
type Entry = { slug: string; when: Record<string, string>; video: CatalogVideo };

const entries: Entry[] = [
  { slug: "pelican-tank", when: { color: "Pink" }, video: { src: "/videos/pelican-tank-pink-loop-m-web.mp4", poster: "/images/catalog/pelican-tank/loop-poster-pelican-tank-pink.07398863.webp" } },
  { slug: "alpaca-tank", when: { color: "Pink" }, video: { src: "/videos/alpaca-tank-pink-loop-web.mp4", poster: "/images/catalog/alpaca-tank/loop-poster-alpaca-tank-pink.eff84a9d.webp" } },
  { slug: "pelican-crop-top", when: { style: "classic", color: "Pale Pink" }, video: { src: "/videos/pelican-crop-pale-pink-loop-web.mp4", poster: "/images/catalog/pelican-crop-top/loop-poster-pelican-crop-pale-pink.b95986e1.webp" } },
  { slug: "pelican-crop-top", when: { style: "classic", color: "White" }, video: { src: "/videos/pelican-crop-white-loop-web.mp4", poster: "/images/catalog/pelican-crop-top/loop-poster-pelican-crop-white.e5af5479.webp" } },
  { slug: "rabbit-crop-top", when: { color: "White" }, video: { src: "/videos/rabbit-crop-white-loop-web.mp4", poster: "/images/catalog/rabbit-crop-top/loop-poster-rabbit-crop-white.a92dbc1a.webp" } },
  { slug: "clouds-skater-dress", when: {}, video: { src: "/videos/clouds-dress-loop-web.mp4", poster: "/images/catalog/clouds-skater-dress/loop-poster-clouds-dress.405859e6.webp" } },
];

export const videoFor = (slug: string, sel: Selection): CatalogVideo | undefined =>
  entries.find((e) => e.slug === slug && matchesWhen(e.when, sel))?.video;
