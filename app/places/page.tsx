import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { shareMeta } from "@/lib/share-meta";
import { places, placePath } from "@/lib/places";
import HomeLink from "@/components/HomeLink";
import styles from "../[productId]/ProductClientView.module.css";
import own from "./places.module.css";

const DESCRIPTION = "MOP tees and all-overs by place: Oceanside, Palm Springs, La Jolla and Joshua Tree. Find each one online or in person.";

export const metadata: Metadata = {
  title: "Places | Modern Orange Pineapple",
  description: DESCRIPTION,
  ...shareMeta({ title: "Places | Modern Orange Pineapple", description: DESCRIPTION, path: "/places" }),
};

export default function PlacesPage() {
  return (
    <div className={`${styles.container} ${own.page}`}>
      <HomeLink className={styles.home} />
      <h1 className={own.title}>Places</h1>
      <p className={own.lead}>MOP shirts for the places we love. Pick a place to see its tees and all-overs.</p>
      <ul className={own.grid}>
        {places.map((c) => {
          const cover = c.items[0].images[0];
          return (
            <li key={c.slug}>
              <Link href={placePath(c)} className={own.card}>
                <Image src={cover.src} width={cover.width} height={cover.height} alt={cover.alt} className={own.cardImg} sizes="(max-width: 640px) 90vw, 300px" />
                <span className={own.cardBody}>
                  <span className={own.cardName} style={{ display: "block" }}>{c.name}, {c.state}</span>
                  <span className={own.cardMeta} style={{ display: "block" }}>
                    {c.items.length} {c.items.length === 1 ? "design" : "designs"}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
