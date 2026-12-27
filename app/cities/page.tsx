import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { shareMeta } from "@/lib/share-meta";
import { cities, cityPath } from "@/lib/cities";
import HomeLink from "@/components/HomeLink";
import styles from "../[productId]/ProductClientView.module.css";
import own from "./cities.module.css";

const DESCRIPTION = "MOP tees and all-overs by city: Oceanside, Palm Springs, La Jolla and Joshua Tree. Find each one online or in person.";

export const metadata: Metadata = {
  title: "Cities | Modern Orange Pineapple",
  description: DESCRIPTION,
  ...shareMeta({ title: "Cities · Modern Orange Pineapple", description: DESCRIPTION, path: "/cities" }),
};

export default function CitiesPage() {
  return (
    <div className={`${styles.container} ${own.page}`}>
      <HomeLink className={styles.home} />
      <h1 className={own.title}>Cities</h1>
      <p className={own.lead}>MOP shirts for the places we love. Pick a city to see its tees and all-overs.</p>
      <ul className={own.grid}>
        {cities.map((c) => {
          const cover = c.items[0].images[0];
          return (
            <li key={c.slug}>
              <Link href={cityPath(c)} className={own.card}>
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
