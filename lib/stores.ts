// "Find MOP in stores" (home page): the shops that carry MOP. One list drives the section
// (components/StoreSection.tsx) and its test, so an address and its maps link can't drift apart.

export type Store = {
  id: string;
  name: string;
  street: string;
  cityLine: string;
  /** The text Google Maps searches for. */
  mapsQuery: string;
  video: string;
  poster: string;
  videoSize: { width: number; height: number };
  /** One line: what they carry. */
  carries: string;
  /** Optional edition line shown in bold above the shop details. */
  edition?: string;
  site?: { href: string; label: string };
};

export const mapsHref = (query: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

export const stores: Store[] = [
  {
    id: "music-heals",
    name: "Music Heals Inc.",
    street: "280 N Palm Canyon Dr",
    cityLine: "Palm Springs, CA 92262",
    mapsQuery: "Music Heals Inc., 280 N Palm Canyon Dr, Palm Springs, CA 92262",
    video: "/videos/palm-springs-web.mp4",
    poster: "/images/palm-springs-poster.webp",
    videoSize: { width: 540, height: 960 },
    carries: "MOP tees, including the Rabbit, Alpaca and the Music Heals Edition.",
  },
  {
    id: "under-the-sea",
    name: "Harborwalk Convenience / Under The Sea Gallery",
    street: "833B Embarcadero",
    cityLine: "Morro Bay, CA 93442",
    mapsQuery: "Under the Sea Gallery, 833B Embarcadero, Morro Bay, CA 93442",
    video: "/videos/underthesea-web.mp4",
    poster: "/images/underthesea-poster.webp",
    videoSize: { width: 540, height: 960 },
    carries: "The Premium Pelican In Clouds tee.",
    edition: "Premium Pelican In Clouds, Morro Bay Edition",
    site: { href: "https://undertheseagallery.com/", label: "their website" },
  },
];
