// Private preview pages (/preview/<slug>), one per artist, store or town, sent by link only.
// The slugs carry random hex so they can't be guessed; the pages are noindex,
// in no sitemap, and linked from nowhere on the site. Images live in
// public/preview/<slug>/ (WebP, ≤300 KB each).
import type { DesignId } from "./artists";
import shopPageData from "../shops/shop-pages.json" with { type: "json" };
import { SHOP_DESIGNS, SHOP_IMAGE_REV, SHOP_PHOTO_CREDITS, type ShopPageEntry } from "./shop-designs.ts";
import type { SketchStep } from "@/components/SketchToShirt";

export type PreviewImage = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  /** Spans the full gallery width. */
  wide?: boolean;
};

export type Preview = {
  slug: string;
  /** The credited design; store previews have none. */
  design?: DesignId;
  headline: string;
  line: string;
  sketch?: SketchStep[];
  gallery: PreviewImage[];
  /** Product options, each a swipeable row of images (store pitch pages). */
  options?: PreviewOption[];
  /** Small line under the options (order terms). */
  terms?: string;
  /** "simple": two sections of one-image tiles (name only), prices in the section header. */
  layout?: "simple";
  /** Small footer credit line (simple layout). */
  credit?: string;
  /** Shop name for the small "private page made just for" line under the title. */
  privateFor?: string;
  /** Shop pages: a custom mock for this shop, shown first and largest. */
  hero?: PreviewImage;
  /** Emailed-shop pages: the offer in `terms` is the price, so cards show no per-shirt price line. */
  offer?: boolean;
  /** Shop pages: a second custom mock below the designs (an idea in progress). */
  inWorks?: PreviewImage;
  /** "The artists behind MOP" page: one section per artist, rendered instead of the gallery. */
  artistSections?: ArtistSection[];
};

export type ArtistSection = {
  /** Section heading: the artist's credit name, or a line like "An artist who asked to stay anonymous". */
  title: string;
  /** What the piece is, e.g. "The alpaca". */
  piece: string;
  /** The original next to what it became (SketchToShirt). */
  sketch?: SketchStep[];
  /** Finished products, shown as plain photos. */
  shots: SketchStep[];
  /** John's first person story, 2 to 4 sentences. */
  story: string;
  /** Public art page, only when the repo has one for the artist. */
  artPage?: { label: string; href: string };
  /** Optional: the pelican has none for now (nothing is set aside yet). */
  royalty?: string;
  products: { name: string; href: string }[];
};

export type PreviewOption = {
  name: string;
  /** Small tier label, e.g. "Premium · printed edge to edge". */
  tier?: string;
  line: string;
  /** Wholesale = per shirt to the shop; never MOP's cost. */
  wholesale: string;
  retail: string;
  /** Section heading shown above this option (set on the first option of each section). */
  section?: { title: string; sub: string; featured?: boolean };
  /** Highlighted card (the lead product of a pitch). */
  featured?: boolean;
  /** Lead time to ship, e.g. "Ships in 1 week". Shown next to the price. */
  ships?: string;
  images: PreviewImage[];
  /** Simple layout: how many of the leading images to show side by side (default 1). */
  simpleCount?: number;
  /** Simple layout: small color line under the name, e.g. "Black · Natural". */
  simpleColors?: string;
};

const img = (
  slug: string,
  name: string,
  width: number,
  height: number,
  alt: string,
  caption: string,
  wide = false
): PreviewImage => ({
  src: `/preview/${slug}/${name}.webp`,
  width,
  height,
  alt,
  caption,
  wide,
});

const step = (
  slug: string,
  name: string,
  width: number,
  height: number,
  alt: string,
  caption: string
): SketchStep => ({ src: `/preview/${slug}/${name}.webp`, width, height, alt, caption });

const ALPACA = "alpaca-79015f8f";
const STAR = "star-95c35cbf";
const BEANIE = "beanie-ad578892";
const MORRO = "morro-bay-0b7d6793";
const IMG = (name: string, alt: string, caption: string) => img(MORRO, name, 1000, 1000, alt, caption);
// Town exclusives for local-shop outreach (concept mockups; print after a shop says yes).
// Never print or caption "Flower Fields", "Carlsbad Ranch", "O'side", "Ruby's" (test/previews.test.ts).
// Every town design comes two ways (10/13): all-over, and a lower-priced BASIC tee (the same art as a
// chest print on a Comfort Colors 1717). No prices on these pages: the basic's wholesale isn't set yet.
const OCEANSIDE = "oceanside-9636b198";
const CARLSBAD = "carlsbad-8d9b6e95";

// The pelican section (JCM, signed on the drawing) is on since 12/06. Set false to hide it again.
// No registry entry: the credit name is exactly "JCM" and no other name is shown anywhere.
export const SHOW_PELICAN_SECTION = true;

const ARTISTS = "artists-4f1d6451";
const ROYALTY = (name: string) =>
  `A royalty of $1.50 goes to ${name} on every item that carries their art.`;

const PELICAN_SECTION: ArtistSection = {
  title: "JCM",
  piece: "The pelican",
  royalty: "A royalty of $1.50 is set aside for JCM on every item that carries the pelican.",
  sketch: [
    step(ARTISTS, "pelican-original", 968, 1200, "The original pelican drawing, signed JCM", "The original drawing"),
    step(ARTISTS, "pelican-tee", 1000, 1000, "Classic tee with the pelican, no beanie", "What it became"),
  ],
  shots: [
    step(ARTISTS, "pelican-tee-worn", 1000, 1000, "Classic tee with the pelican, worn", "Pelican Classic Tee"),
  ],
  story:
    "The pelican is a drawing signed JCM. I bought the original from the artist in Oceanside in January 2023, and it became the bird on the brand.",
  products: [
    { name: "Pelican Classic Tee", href: "/classic-pelican-tee" },
    { name: "Pelican Tee, Classic style", href: "/pelican-tee?style=classic" },
    { name: "Pelican Emblem Polo", href: "/pelican-polo" },
    { name: "Pelican Tank", href: "/pelican-tank" },
    { name: "Pelican Crop Top, Classic style", href: "/pelican-crop-top?style=classic" },
    { name: "Day Pelican All-Over, Classic style", href: "/day-all-over?style=classic" },
  ],
};

const ARTIST_SECTIONS: ArtistSection[] = [
  {
    title: "Sunshine Austina",
    piece: "The star",
    sketch: [
      step(STAR, "sketch", 640, 640, "The original star, hand-drawn in black marker", "The original star"),
      step(STAR, "coloured", 1094, 1200, "The star coloured in yellow with turquoise stars", "What it became"),
    ],
    shots: [
      step(STAR, "small-white-tee", 1000, 1000, "White tee with a smaller star on the chest", "Small print tee"),
      step(STAR, "snapback-navy", 1000, 1000, "Navy snapback with the embroidered star", "Embroidered snapback"),
    ],
    story:
      "It started with a star, and Sunshine Austina drew it. I coloured it in and put it on shirts, and it is where the brand began.",
    royalty: ROYALTY("Sunshine Austina"),
    products: [
      { name: "Star Classic Tee", href: "/classic-star-tee" },
      { name: "Star Emblem Polo", href: "/star-polo" },
      { name: "Star Snapback", href: "/star-snapback" },
      { name: "Star Crop Top", href: "/star-crop-top" },
    ],
  },
  ...(SHOW_PELICAN_SECTION ? [PELICAN_SECTION] : []),
  {
    title: "An artist who asked to stay anonymous",
    piece: "The alpaca",
    sketch: [
      step(ALPACA, "sketch", 530, 830, "The original ballpoint sketch of the alpaca in sunglasses", "The original sketch"),
      step(ALPACA, "coloured", 585, 1200, "The alpaca coloured in, with an orange jacket", "What it became"),
    ],
    shots: [
      step(ALPACA, "tee-on-model", 1000, 1000, "Classic tee with the alpaca, worn", "Classic tee"),
      step(ALPACA, "navy-polo", 1000, 1000, "Navy polo with an embroidered alpaca on the chest", "Embroidered navy polo"),
    ],
    story:
      "The alpaca began as a ballpoint sketch by an artist who asked to stay anonymous. I added the colour and the styling, and the alpaca became part of MOP.",
    royalty: "A royalty of $1.50 is set aside for the artist on every item that carries the alpaca.",
    products: [
      { name: "Big Alpaca Classic Tee", href: "/classic-big-alpaca-tee" },
      { name: "Alpaca Emblem Polo", href: "/alpaca-polo" },
      { name: "Dusk Alpaca All-Over", href: "/dusk-all-over" },
      { name: "Alpaca Crop Top", href: "/alpaca-crop-top" },
      { name: "Alpaca Tank", href: "/alpaca-tank" },
    ],
  },
  {
    title: "Janette Garcia",
    piece: "The beanie",
    shots: [
      step(BEANIE, "tee-on-model", 1000, 1000, "Classic tee with the beanie pelican, worn", "Classic tee"),
      step(BEANIE, "tee-closeup", 560, 560, "Close-up of the pelican in the beanie", "Close-up"),
    ],
    story:
      "The beanie and the orange G mark on the pelican were Janette Garcia's idea, together with The Grind Podcast. I added them to the pelican.",
    royalty: ROYALTY("Janette Garcia"),
    products: [
      { name: "Pelican Tee, Beanie style", href: "/pelican-tee?style=beanie" },
      { name: "Pelican Crop Top, Beanie style", href: "/pelican-crop-top?style=beanie" },
      { name: "Day Pelican All-Over", href: "/day-all-over" },
    ],
  },
];

export const previews: Preview[] = [
  {
    slug: ARTISTS,
    headline: "The artists behind MOP",
    line: "I design and art-direct the line. The drawings and paintings it starts from come from the artists below.",
    gallery: [],
    artistSections: ARTIST_SECTIONS,
  },
  {
    slug: ALPACA,
    design: "smoking-alpaca",
    headline: "Your alpaca is back",
    line: "Your drawing, coloured in and back on a shirt. Here's how it turned out.",
    sketch: [
      step(ALPACA, "sketch", 530, 830, "The original ballpoint sketch of the alpaca in sunglasses", "The original sketch"),
      step(ALPACA, "coloured", 585, 1200, "The alpaca coloured in, with an orange jacket", "Coloured by MOP"),
    ],
    gallery: [
      img(ALPACA, "dusk-tee", 1200, 1129, "All-over tee: the alpaca on a dusk sky", "Dusk all-over tee", true),
      img(ALPACA, "tee-on-model", 1000, 1000, "Classic tee with the alpaca, worn", "Classic tee"),
      img(ALPACA, "tee-flat", 1000, 1000, "Classic tee with the alpaca, laid flat", "Classic tee, flat"),
      img(ALPACA, "navy-polo", 1000, 1000, "Navy polo with an embroidered alpaca on the chest", "Embroidered navy polo"),
      img(ALPACA, "tee-closeup", 560, 560, "Close-up of the alpaca print", "Close-up"),
    ],
  },
  {
    slug: STAR,
    design: "original-star",
    headline: "Your star is back",
    line: "The star that started MOP, coloured in and back on shirts.",
    sketch: [
      step(STAR, "sketch", 640, 640, "The original star, hand-drawn in black marker", "The original star"),
      step(STAR, "coloured", 1094, 1200, "The star coloured in yellow with turquoise stars", "Coloured by MOP"),
    ],
    gallery: [
      img(STAR, "original-2016-tee", 1000, 1000, "Red tee with the coloured star, as it first sold in 2016", "Original 2016 red tee"),
      img(STAR, "small-white-tee", 1000, 1000, "White tee with a smaller star on the chest", "Small print tee"),
      img(STAR, "midnight-tee", 1200, 1129, "All-over tee: the star on a starry night sky", "Midnight all-over tee"),
      img(STAR, "golden-hour-tee", 1200, 1129, "All-over tee: the star on a golden-hour sky", "Golden Hour all-over tee"),
      img(STAR, "phone-cases", 1400, 849, "Three phone cases with the star: black, navy and sky blue", "Phone cases", true),
      img(STAR, "art-print", 1300, 890, "Two framed prints of the star, on cream and on navy", "Framed art print"),
      img(STAR, "snapback-navy", 1000, 1000, "Navy snapback with the embroidered star", "Embroidered snapback"),
      img(STAR, "snapback-natural", 1000, 1000, "Cream and black snapback with the embroidered star", "Snapback, natural"),
      img(STAR, "snapback-closeup", 440, 440, "Close-up of the star embroidery on the navy snapback", "Embroidery close-up"),
    ],
  },
  {
    slug: BEANIE,
    design: "pelican-beanie",
    headline: "The Beanie",
    line: "The pelican, wearing your beanie.",
    gallery: [
      img(BEANIE, "day-tee", 1200, 1100, "All-over tee: the beanie pelican on a blue sky", "Day all-over tee", true),
      img(BEANIE, "tee-on-model", 1000, 1000, "Classic tee with the beanie pelican, worn", "Classic tee"),
      img(BEANIE, "crop-top", 1000, 1000, "White crop top with the beanie pelican, worn", "Crop top"),
      img(BEANIE, "tee-closeup", 560, 560, "Close-up of the pelican in the beanie", "Close-up"),
      img(BEANIE, "tee-flat", 1000, 1000, "Classic tee with the beanie pelican, laid flat", "Classic tee, flat"),
    ],
  },
  {
    slug: MORRO,
    privateFor: "your shop",
    headline: "Morro Bay designs for your shop",
    line: "Start with Classic Tees at $12. All-overs are the premium display option.",
    gallery: [],
    layout: "simple",
    credit: "Morro Rock photo: Vanessa Kay (CC BY 3.0)",
    terms: "Sizes S\u20132XL, 3XL available",
    options: [
      {
        name: "Morro Rock + Otter tee",
        section: { title: "Simple Tees: $12 wholesale", sub: "Suggested retail $24\u2013$31", featured: true },
        simpleColors: "Black \u00b7 Natural",
        featured: true,
        tier: "Classic tee \u00b7 $12 wholesale",
        line: "Gildan 5000 classic tee. Morro Rock at sunrise with a sea otter, Morro Bay, CA below. Black and Natural.",
        wholesale: "$12",
        retail: "$24\u2013$31",
        ships: "Printed to order",
        images: [
          IMG("gildan-rock-otter-black", "Black tee with an arched print of Morro Rock at sunrise and a sea otter, Morro Bay, CA below", "Black \u00b7 rock: Vanessa Kay (CC BY 3.0), otter: Erin Strand / USFWS (public domain)"),
          IMG("gildan-rock-otter-natural", "Natural tee with the same Morro Rock and otter arch print", "Natural"),
        ],
      },
      {
        name: "Curious Otter tee",
        featured: true,
        tier: "Classic tee \u00b7 $12 wholesale",
        line: "Gildan 5000 classic tee. The Curious Otter as a round chest print, Morro Bay, CA below. Natural.",
        wholesale: "$12",
        retail: "$24\u2013$31",
        ships: "Printed to order",
        images: [
          IMG("gildan-otterfront-natural", "Natural tee with a round chest print of a sea otter floating on its back, Morro Bay, CA below", "Natural \u00b7 photo: Erin Strand / USFWS (public domain)"),
        ],
      },
      {
        name: "Morro Rock tee",
        featured: true,
        tier: "Classic tee \u00b7 $12 wholesale",
        line: "Gildan 5000 classic tee. Morro Rock and a tall ship in the harbor, in an arch, Morro Bay, CA below. Natural.",
        wholesale: "$12",
        retail: "$24\u2013$31",
        ships: "Printed to order",
        images: [
          IMG("gildan-rockfront-natural", "Natural tee with an arched chest print of Morro Rock and a tall ship in the harbor, Morro Bay, CA below", "Natural \u00b7 photo: MOP Clothing"),
        ],
      },
      {
        name: "Curious Otter",
        section: { title: "All-Overs: $24 wholesale", sub: "Suggested retail $45\u2013$54" },
        tier: "Premium \u00b7 printed edge to edge",
        line: "All-over print, edge to edge on soft cotton. Our favourite.",
        wholesale: "$24",
        retail: "$45\u2013$54",
        ships: "Ships in 2\u20133 weeks",
        images: [
          IMG("otter-allover-morro-bay-bright", "All-over tee: a sea otter floating on its back in blue water, with Morro Bay lettering, worn", "Front \u00b7 photo: Erin Strand / USFWS (public domain)"),
          IMG("otter-allover-water-back-bright", "Back of the otter tee: the same blue water all the way around", "Back"),
        ],
      },
      {
        name: "Morro Rock",
        tier: "Premium \u00b7 printed edge to edge",
        line: "All-over print, edge to edge on soft cotton.",
        wholesale: "$24",
        retail: "$45\u2013$54",
        ships: "Ships in 2\u20133 weeks",
        images: [
          IMG("rock-allover-front", "All-over tee: Morro Rock at sunrise over the beach, with Morro Bay, CA script", "Front \u00b7 photo: Vanessa Kay (CC BY 3.0)"),
          IMG("rock-allover-model", "The Morro Rock all-over tee, worn", "Worn"),
          IMG("rock-allover-back", "Back of the Morro Rock tee: the MOP bunny logo and a small sea otter badge", "Back"),
        ],
      },
      {
        name: "Morro Rock \u00b7 Harbor",
        tier: "Premium \u00b7 printed edge to edge",
        line: "All-over print, edge to edge on soft cotton.",
        wholesale: "$24",
        retail: "$45\u2013$54",
        ships: "Ships in 2\u20133 weeks",
        images: [
          IMG("rock-harbor-front", "All-over tee: Morro Rock under blue sky and clouds from the bay, with a tall ship at anchor and Morro Bay, CA script", "Front \u00b7 photo: MOP Clothing"),
          IMG("rock-harbor-model", "Morro Rock Harbor all-over tee worn", "Worn"),
          IMG("rock-harbor-back", "Back of the Morro Rock Harbor all-over tee: the MOP bunny logo and a small sea otter badge", "Back"),
        ],
      },
    ],
  },
  {
    slug: OCEANSIDE,
    headline: "Oceanside exclusives",
    line: "Two shirts made just for your shop, not sold online. Every design comes as an all-over, printed edge to edge on soft cotton, or a lower-priced basic tee: the same art as a chest print on a heavyweight Comfort Colors tee. Both have \u201cOceanside, CA\u201d on the front. Each all-over back has a small glimpse of the other shirt and our bunny. Early concepts.",
    gallery: [
      img(OCEANSIDE, "set", 1408, 697, "The Pelican on the Pier shirt and the Oceanside Harbor shirt side by side", "The pair", true),
      img(OCEANSIDE, "pier-versions", 1408, 697, "The Pelican on the Pier design two ways: the all-over tee and the basic Ivory tee with the same art as a round chest print, side by side", "Pelican on the Pier, two ways: all-over and basic tee", true),
      img(OCEANSIDE, "pier-front", 1000, 991, "All-over tee: the MOP pelican on a piling in front of the Oceanside Pier at sunset, with Oceanside, CA script", "Pelican on the Pier \u00b7 all-over \u00b7 front \u00b7 concept \u00b7 pier photo: Bill Newman (public domain)"),
      img(OCEANSIDE, "pier-back", 1000, 991, "Back of the pier tee: a small harbor badge at the shoulder and the MOP bunny at the lower right", "Pelican on the Pier \u00b7 all-over \u00b7 back"),
      img(OCEANSIDE, "pier-basic-ivory", 1000, 991, "Ivory basic tee with a round chest print: the MOP pelican on its piling in front of the Oceanside Pier at sunset, with Oceanside, CA script", "Pelican on the Pier \u00b7 basic tee \u00b7 Ivory \u00b7 concept \u00b7 pier photo: Bill Newman (public domain)"),
      img(OCEANSIDE, "pier-basic-washed-denim", 1000, 991, "Washed Denim basic tee with the same round pelican-and-pier chest print", "Pelican on the Pier \u00b7 basic tee \u00b7 Washed Denim \u00b7 concept \u00b7 pier photo: Bill Newman (public domain)"),
      img(OCEANSIDE, "harbor-front", 1000, 991, "All-over tee: sailboats in Oceanside Harbor at golden hour, with Oceanside, CA script", "Harbor Sunset \u00b7 all-over \u00b7 front \u00b7 photo: U.S. Marine Corps (public domain)"),
      img(OCEANSIDE, "harbor-back", 1000, 991, "Back of the harbor tee: a small pelican badge at the shoulder and the MOP bunny at the lower right", "Harbor Sunset \u00b7 all-over \u00b7 back"),
      img(OCEANSIDE, "harbor-basic-blue-jean", 1000, 991, "Blue Jean basic tee with a round chest print: sailboats in Oceanside Harbor at golden hour, with Oceanside, CA script", "Harbor Sunset \u00b7 basic tee \u00b7 Blue Jean \u00b7 photo: U.S. Marine Corps (public domain)"),
      img(OCEANSIDE, "harbor-basic-butter", 1000, 991, "Butter basic tee with the same round harbor chest print", "Harbor Sunset \u00b7 basic tee \u00b7 Butter \u00b7 photo: U.S. Marine Corps (public domain)"),
      img(OCEANSIDE, "pier-basic-ivory-worn", 1000, 991, "The Ivory basic pier tee, worn: the round pelican-and-pier print on the chest", "Pelican on the Pier \u00b7 basic tee \u00b7 Ivory, worn \u00b7 concept \u00b7 pier photo: Bill Newman (public domain)"),
      img(OCEANSIDE, "bunny-closeup", 560, 560, "Close-up of the small MOP bunny logo, its ears rising out of the circle", "The MOP bunny, lower right on every all-over back"),
    ],
  },
  {
    slug: CARLSBAD,
    headline: "Carlsbad exclusives",
    line: "Two shirts made just for your shop, not sold online. Every design comes as an all-over, printed edge to edge on soft cotton, or a lower-priced basic tee: the same art as a chest print on a heavyweight Comfort Colors tee. Both have \u201cCarlsbad, CA\u201d on the front. Each all-over back has a small glimpse of the other shirt and our bunny. Early concepts: the egret is still being drawn.",
    gallery: [
      img(CARLSBAD, "set", 1408, 697, "The Lagoon Life shirt and the Ranunculus Hills shirt side by side", "The pair \u00b7 concept", true),
      img(CARLSBAD, "ranunculus-versions", 1408, 697, "The Ranunculus Hills design two ways: the all-over tee and the basic Butter tee with the same art as a round chest print, side by side", "Ranunculus Hills, two ways: all-over and basic tee", true),
      img(CARLSBAD, "lagoon-front", 1000, 991, "All-over tee: Agua Hedionda Lagoon at sunset with Carlsbad, CA script; a dashed outline marks where the egret will go", "Lagoon Life \u00b7 all-over \u00b7 front \u00b7 concept, egret artwork in progress \u00b7 lagoon photo: Bovlb (public domain)"),
      img(CARLSBAD, "lagoon-back", 1000, 991, "Back of the lagoon tee: a small flower-field badge at the shoulder and the MOP bunny at the lower right", "Lagoon Life \u00b7 all-over \u00b7 back"),
      img(CARLSBAD, "lagoon-basic-lagoon-blue", 1000, 991, "Lagoon Blue basic tee with a round chest print: Agua Hedionda Lagoon at sunset with Carlsbad, CA script; a dashed outline marks where the egret will go", "Lagoon Life \u00b7 basic tee \u00b7 Lagoon Blue \u00b7 concept, egret artwork in progress \u00b7 lagoon photo: Bovlb (public domain)"),
      img(CARLSBAD, "lagoon-basic-ivory", 1000, 991, "Ivory basic tee with the same round lagoon chest print and the dashed egret outline", "Lagoon Life \u00b7 basic tee \u00b7 Ivory \u00b7 concept, egret artwork in progress \u00b7 lagoon photo: Bovlb (public domain)"),
      img(CARLSBAD, "ranunculus-front", 1000, 991, "All-over tee: rows of yellow and pink ranunculus under a spring sky, with Carlsbad, CA script", "Ranunculus Hills \u00b7 all-over \u00b7 front \u00b7 photo: Stickpen (public domain)"),
      img(CARLSBAD, "ranunculus-back", 1000, 991, "Back of the ranunculus tee: a small lagoon badge at the shoulder and the MOP bunny at the lower right", "Ranunculus Hills \u00b7 all-over \u00b7 back"),
      img(CARLSBAD, "ranunculus-basic-butter", 1000, 991, "Butter basic tee with a round chest print: rows of yellow and pink ranunculus under a spring sky, with Carlsbad, CA script", "Ranunculus Hills \u00b7 basic tee \u00b7 Butter \u00b7 photo: Stickpen (public domain)"),
      img(CARLSBAD, "ranunculus-basic-blossom", 1000, 991, "Blossom pink basic tee with the same round ranunculus chest print", "Ranunculus Hills \u00b7 basic tee \u00b7 Blossom \u00b7 photo: Stickpen (public domain)"),
      img(CARLSBAD, "arch-front", 1000, 991, "All-over tee: the MOP pelican under an arched Carlsbad, CA sign at sunset over the water", "Also possible: Pelican under the Arch \u00b7 all-over \u00b7 concept"),
      img(CARLSBAD, "arch-back", 1000, 991, "Back of the arch tee: a small flower-field badge at the shoulder and the MOP bunny at the lower right", "Pelican under the Arch \u00b7 all-over \u00b7 back"),
      img(CARLSBAD, "arch-basic-washed-denim", 1000, 991, "Washed Denim basic tee with a round chest print: the MOP pelican on a piling at sunset over the water, under an arched Carlsbad, CA banner", "Pelican under the Arch \u00b7 basic tee \u00b7 Washed Denim \u00b7 concept"),
      img(CARLSBAD, "arch-basic-butter", 1000, 991, "Butter basic tee with the same round pelican-under-the-arch chest print", "Pelican under the Arch \u00b7 basic tee \u00b7 Butter \u00b7 concept"),
      img(CARLSBAD, "ranunculus-basic-butter-worn", 1000, 991, "The Butter basic ranunculus tee, worn: the round flower-row print on the chest", "Ranunculus Hills \u00b7 basic tee \u00b7 Butter, worn \u00b7 photo: Stickpen (public domain)"),
      img(CARLSBAD, "bunny-closeup", 560, 560, "Close-up of the small MOP bunny logo, its ears rising out of the circle", "The MOP bunny, lower right on every all-over back"),
    ],
  },
];

// Shop pages for the Palm Springs / desert line (12/01). Simple layout: one mockup + name per item,
// prices once in the section header. Each page keeps its own image folder (the preview tests need it).
// Mockups are the Yoycol Gildan 5000 Natural/Sand renders of the listed Etsy designs.
const SHOP_CREDIT = "john@mopclothing.com \u00b7 IG @mopclothingco";
const SHOP_SECTION = {
  title: "Simple Tees: $12 wholesale \u00b7 $15 consignment",
  sub: "Suggested retail $24\u2013$31",
  featured: true,
};
// 12/30 (John): new price for shops without a deal yet: $15 each, shipping included, suggested retail $28, same as
// the emails. Desert Mischief and Music Heals keep the terms they already agreed to.
const SHOP_SECTION_15 = {
  title: "Simple Tees: $15 each, shipping included",
  sub: "Suggested retail $28",
  featured: true,
};
const OLD_DEAL_SLUGS: readonly string[] = ["desert-mischief-d20d01d7", "music-heals-7bbfa550"];
const DESIGN_NAMES = {
  "mid-mod-postcard": "Mid-Mod Postcard",
  "pool-day": "Pool Day",
  "70s-stripes": "70s Stripes",
  "desert-visitors": "UFO Desert Visitors",
  "floatie-abduction": "UFO Floatie Abduction",
  "jt-ufo-tortoise": "Joshua Tree UFO Tortoise",
  "big-alpaca": "Big Alpaca",
  pelican: "Pelican",
  rabbit: "Rabbit",
  "shooting-star": "Shooting Star",
  "shooting-star-jt": "Shooting Star Joshua Tree",
  "desert-visitors-ps": "UFO Desert Visitors Palm Springs",
} as const;
type DesignKey = keyof typeof DESIGN_NAMES;
const shopItems = (slug: string, keys: DesignKey[]): PreviewOption[] =>
  keys.map((k, i) => ({
    name: DESIGN_NAMES[k],
    ...(i === 0 ? { section: OLD_DEAL_SLUGS.includes(slug) ? SHOP_SECTION : SHOP_SECTION_15 } : {}),
    featured: true,
    tier: OLD_DEAL_SLUGS.includes(slug) ? "Classic tee \u00b7 $12 wholesale" : "Classic tee \u00b7 $15",
    line: `Gildan 5000 classic tee. ${DESIGN_NAMES[k]}.`,
    wholesale: OLD_DEAL_SLUGS.includes(slug) ? "$12" : "$15",
    retail: OLD_DEAL_SLUGS.includes(slug) ? "$24\u2013$31" : "$28",
    ships: "Printed to order",
    images: [img(slug, `${k}${SHOP_IMAGE_REV}`, 1000, 1000, `${DESIGN_NAMES[k]} tee mockup`, DESIGN_NAMES[k])],
  }));
const shopPage = (slug: string, headline: string, keys: DesignKey[], privateFor?: string): Preview => ({
  slug,
  ...(privateFor ? { privateFor } : {}),
  headline,
  line: "",
  gallery: [],
  layout: "simple",
  credit: SHOP_CREDIT,
  options: shopItems(slug, keys),
});

// Per-shop picks (John 12/01): the shops on one block get different designs. Switch a design
// between shops by editing these two lists (and copying its .webp into the other shop's folder).
const BOSS_DOG_PICKS: DesignKey[] = ["pelican", "shooting-star", "floatie-abduction", "desert-visitors-ps"];
const MUSIC_HEALS_PICKS: DesignKey[] = ["rabbit", "big-alpaca", "desert-visitors-ps"];

export const SHOP_SLUGS = {
  desertMischief: "desert-mischief-d20d01d7",
  psHomeboys: "ps-homeboys-2fd4ef04",
  bossDog: "boss-dog-e66a70da",
  musicHeals: "music-heals-7bbfa550",
  palmSprings: "palm-springs-adfc8506",
  desert: "desert-e6215eaa",
  lasVegas: "las-vegas-5c1e9a47",
} as const;

previews.push(
  shopPage(SHOP_SLUGS.desertMischief, "MOP Clothing \u00b7 picked for Desert Mischief", ["mid-mod-postcard"], "Desert Mischief"),
  shopPage(SHOP_SLUGS.psHomeboys, "MOP Clothing \u00b7 picked for PS Homeboys", ["pool-day", "70s-stripes"], "PS Homeboys"),
  shopPage(SHOP_SLUGS.bossDog, "MOP Clothing \u00b7 picked for Boss Dog Art & Friends", BOSS_DOG_PICKS, "Boss Dog Art & Friends"),
  shopPage(SHOP_SLUGS.musicHeals, "MOP Clothing \u00b7 picked for Music Heals", MUSIC_HEALS_PICKS, "Music Heals"),
  shopPage(SHOP_SLUGS.palmSprings, "MOP Clothing \u00b7 Palm Springs collection", [
    "mid-mod-postcard", "pool-day", "70s-stripes", "desert-visitors-ps", "floatie-abduction",
  ]),
  shopPage(SHOP_SLUGS.desert, "MOP Clothing \u00b7 Desert collection", [
    "jt-ufo-tortoise", "shooting-star-jt", "desert-visitors", "big-alpaca",
  ]),
);

// Las Vegas collection (12/02): cold-email page for Las Vegas indie shops. Reuses the existing desert UFO tees
// and the real-sky all-overs; no "Las Vegas" in any design, no casino/hotel names. Reuse only, no new art.
const LV = SHOP_SLUGS.lasVegas;
const LV_EXCLUSIVE = {
  title: "Las Vegas exclusives (concepts, printed once a shop says yes)",
  sub: "$24 wholesale \u00b7 suggested retail $45\u2013$54 \u00b7 made for one shop first",
};
const LV_ALLOVER = {
  title: "All-Overs: $24 wholesale",
  sub: "Suggested retail $45\u2013$54 \u00b7 printed edge to edge on a real sky",
};
previews.push({
  ...shopPage(LV, "MOP for Las Vegas", ["desert-visitors", "floatie-abduction", "jt-ufo-tortoise", "rabbit"]),
  line: "Desert UFO tees first, then the MOP characters on real-sky all-overs.",
  options: [
    ...shopItems(LV, ["desert-visitors", "floatie-abduction", "jt-ufo-tortoise", "rabbit"]),
    ...(
      [
        ["space-alpaca-allover", "Space Alpaca All-Over", 1400, 1400, "All-over tee: the alpaca in sunglasses above an orbital sunset"],
        ["shooting-star-allover", "Shooting Star All-Over", 1000, 1000, "All-over tee: the MOP shooting star on a starry night sky"],
      ] as const
    ).map(([name, title, w, h, alt], i): PreviewOption => ({
      name: title,
      ...(i === 0 ? { section: LV_ALLOVER } : {}),
      featured: true,
      tier: "All-over \u00b7 $24 wholesale",
      line: `${title}, printed edge to edge.`,
      wholesale: "$24",
      retail: "$45\u2013$54",
      ships: "Printed to order",
      images: [img(LV, `${name}${SHOP_IMAGE_REV}`, w, h, alt, title)],
    })),
    ...(
      [
        ["crooner-rabbit", "Crooner Rabbit", 1000, 990, "Concept all-over tee: the monocle bow-tie rabbit at a vintage microphone inside a glowing neon ring on deep violet"],
        ["red-rock-alpaca", "Red Rock Alpaca", 1000, 990, "Concept all-over tee: the sunglasses alpaca over a desert canyon ridge under a dramatic sunset sky"],
        ["night-city-ufo", "Night City UFO", 1000, 990, "Concept all-over tee: a Desert Visitors UFO beaming light over a glowing night city skyline"],
      ] as const
    ).map(([name, title, w, h, alt], i): PreviewOption => ({
      name: title,
      ...(i === 0 ? { section: LV_EXCLUSIVE } : {}),
      featured: true,
      tier: "Concept \u00b7 $24 wholesale",
      line: `${title}, concept.`,
      wholesale: "$24",
      retail: "$45\u2013$54",
      ships: "Printed once a shop says yes",
      images: [img(LV, `${name}${SHOP_IMAGE_REV}`, w, h, alt, title)],
    })),
  ],
  credit: `${SHOP_CREDIT} \u00b7 Red Rock sky photo: BLM Nevada (CC BY 2.0)`,
});

// Data-driven shop pages (shops/shop-pages.json, filled by scripts/gen-shop-pages.mjs from a CSV).
// One entry per shop = one private page "MOP x <Shop>", same pricing block as the Las Vegas page.
const SHOP_TEE_SECTION = SHOP_SECTION_15;
const SHOP_ALLOVER_SECTION = { title: "All-Overs: $24 wholesale", sub: "Suggested retail $45\u2013$54 \u00b7 printed edge to edge", featured: true };
const SHOP_CONCEPT_SECTION = { title: "Exclusive concepts: $24 wholesale", sub: "Suggested retail $45\u2013$54 \u00b7 printed once a shop says yes", featured: true };
const SHOP_CUSTOM_SECTION = { title: "Concepts for L3 Oasis", sub: "Custom chest-print tees in your colors \u00b7 $12 wholesale \u00b7 suggested retail $24\u2013$31 \u00b7 art and lettering can change", featured: true };
const SHOP_KIND = {
  custom: { section: SHOP_CUSTOM_SECTION, tier: "Classic tee \u00b7 custom concept \u00b7 $12 wholesale", wholesale: "$12", retail: "$24\u2013$31", ships: "Printed to order once approved", word: "Custom concept on a Gildan 5000 classic tee" },
  tee: { section: SHOP_TEE_SECTION, tier: "Classic tee \u00b7 $15", wholesale: "$15", retail: "$28", ships: "Printed to order", word: "Gildan 5000 classic tee" },
  allover: { section: SHOP_ALLOVER_SECTION, tier: "All-over \u00b7 $24 wholesale", wholesale: "$24", retail: "$45\u2013$54", ships: "Printed to order", word: "All-over tee, printed edge to edge" },
  concept: { section: SHOP_CONCEPT_SECTION, tier: "Concept \u00b7 $24 wholesale", wholesale: "$24", retail: "$45\u2013$54", ships: "Printed once a shop says yes", word: "Concept all-over tee" },
} as const;
// One shared offer for the emailed shops (hero pages), matching the Monday emails: 12 shirts, $180,
// shipping included ($15 each); 4 with the shop's name + 4 each of two other designs; retail $28.
const SHOP_HERO_TEE_SECTION = { title: "More MOP designs", sub: "Pick two for your 4 + 4 mix \u00b7 suggested retail $28", featured: true };
const shopHeroTerms = (shop: string) =>
  `The offer: 12 shirts for $180, shipping included, which is $15 each. 4 have ${shop} on them, plus 4 each of two of our other designs. Suggested retail is $28. If one of our two designs isn't selling after 30 days, I'll swap it for another. Nothing is printed until you like the design. Write john@mopclothing.com.`;
// First-collection offer (John 1/1/2027): smaller first order, every shirt with the shop's name, approval before printing.
const SHOP_SIX_TEE_SECTION = { title: "More from MOP", sub: "Other designs, if you ever want to add to your collection", featured: true };
const shopSixTerms = (shop: string) =>
  `A small first collection, made just for ${shop}: 6 shirts with your name on them, in the sizes you choose, on soft, heavyweight cotton. $120, shipping included, which is $20 each. Suggested retail is $40. Nothing is printed until you okay the design and your name on it. Write john@mopclothing.com.`;
export const shopPageFromEntry = (e: ShopPageEntry): Preview => {
  const kinds: (keyof typeof SHOP_KIND)[] = [];
  for (const k of e.designs) if (!kinds.includes(SHOP_DESIGNS[k].kind)) kinds.push(SHOP_DESIGNS[k].kind);
  const options: PreviewOption[] = kinds.flatMap((kind) =>
    e.designs.filter((k) => SHOP_DESIGNS[k].kind === kind).map((k, i): PreviewOption => {
      const d = SHOP_DESIGNS[k];
      // a page with custom concepts (L3 Oasis) was priced at $12 throughout: keep that one quote consistent
      const c = kind === "tee" && kinds.includes("custom")
        ? { ...SHOP_KIND.tee, section: SHOP_SECTION, tier: "Classic tee \u00b7 $12 wholesale", wholesale: "$12", retail: "$24\u2013$31" }
        : SHOP_KIND[kind];
      return {
        name: d.name,
        ...(i === 0 ? { section: e.six && kind === "tee" ? SHOP_SIX_TEE_SECTION : e.hero && kind === "tee" ? SHOP_HERO_TEE_SECTION : c.section } : {}),
        featured: true,
        tier: e.hero ? c.tier.split(" \u00b7 $")[0] : c.tier,
        line: `${c.word}. ${d.name}.`,
        wholesale: c.wholesale,
        retail: c.retail,
        ships: c.ships,
        images: [img(e.slug, `${k}${SHOP_IMAGE_REV}`, d.width, d.height, d.alt, d.name)],
      };
    })
  );
  return {
    slug: e.slug,
    privateFor: e.shop,
    headline: `MOP \u00d7 ${e.shop}`,
    line: e.intro,
    gallery: [],
    layout: "simple",
    credit: [SHOP_CREDIT, ...e.designs.flatMap((k) => SHOP_PHOTO_CREDITS[k] ?? [])].join(" \u00b7 "),
    ...(e.edition
      ? { terms: `Your own ${e.edition} edition: a tee made just for ${e.shop}, designed with you and sold only there. Write john@mopclothing.com to start.` }
      : e.hero ? { terms: (e.six ? shopSixTerms : shopHeroTerms)(e.shop), offer: true } : {}),
    ...(e.hero ? { hero: img(e.slug, e.six ? "hero-ivory-2" : "hero", 1000, 1000, `A shirt idea for ${e.shop}: the MOP character with ${e.shop} in ${e.six ? "vintage slab" : "script"} lettering`, `An idea for ${e.shop}`) } : {}),
    ...(e.extra ? { inWorks: img(e.slug, "extra", 1000, 1000, `${e.extra.name}: flower fields design on a natural tee`, e.extra.name) } : {}),
    options,
  };
};
previews.push(...(shopPageData as ShopPageEntry[]).map(shopPageFromEntry));

export const getPreview = (slug: string) =>
  previews.find((p) => p.slug === slug);
