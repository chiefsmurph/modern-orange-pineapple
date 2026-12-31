import type { Metadata } from "next";
import Image from "next/image";
import { shareMeta, placesIndexShareImage } from "@/lib/share-meta";
import { places, placePath, placeLabel } from "@/lib/places";
import HomeLink from "@/components/HomeLink";
import RestoreScroll from "@/components/RestoreScroll";
import SpotLink from "@/components/SpotLink";
import styles from "../[productId]/ProductClientView.module.css";
import own from "./places.module.css";

const DESCRIPTION = "MOP tees and all-overs by place: Oceanside, Palm Springs, La Jolla, Joshua Tree, Morro Bay, Naples and the Florida Gulf Coast. Find each one online or in person.";

export const metadata: Metadata = {
  title: "Places | Modern Orange Pineapple",
  description: DESCRIPTION,
  ...shareMeta({ title: "Places | Modern Orange Pineapple", description: DESCRIPTION, path: "/places", image: placesIndexShareImage, alt: "MOP tees and all-overs by place" }),
};

export default function PlacesPage() {
  return (
    <div className={`${styles.container} ${own.page}`}>
      <RestoreScroll />
      <HomeLink className={styles.home} />
      <h1 className={own.title}>Places</h1>
      <p className={own.lead}>MOP shirts for the places we love. Pick a place to see its tees and all-overs.</p>
      <ul className={own.grid}>
        {places.map((c) => {
          const cover = c.items[0].images[0];
          return (
            <li key={c.slug}>
              <SpotLink href={placePath(c)} className={own.card}>
                <Image src={cover.src} width={cover.width} height={cover.height} alt={cover.alt} className={own.cardImg} sizes="(max-width: 640px) 90vw, 300px" />
                <span className={own.cardBody}>
                  <span className={own.cardName}>{placeLabel(c)}</span>
                  <span className={own.cardMeta}>
                    {c.items.length} {c.items.length === 1 ? "design" : "designs"}
                  </span>
                </span>
              </SpotLink>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
