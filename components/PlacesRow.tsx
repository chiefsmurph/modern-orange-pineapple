import Image from "next/image";
import SpotLink from "./SpotLink";
import type { PlaceCard } from "@/lib/places";
import styles from "./PlacesRow.module.css";

/** One card per place, then "All places". Cards come from the server page (placeCards in lib/places.ts). */
export default function PlacesRow({ places }: { places: PlaceCard[] }) {
  return (
    <ul className={styles.grid}>
      {places.map((p) => (
        <li key={p.href}>
          <SpotLink href={p.href} className={styles.card}>
            {/* the name beside it says it all: the photo is decoration for screen readers */}
            <Image src={p.image} width={300} height={300} alt="" className={styles.photo} sizes="(max-width: 768px) 76px, 280px" />
            <span className={styles.name}>{p.label}</span>
          </SpotLink>
        </li>
      ))}
      <li>
        <SpotLink href="/places" className={`${styles.card} ${styles.all}`}>
          <span className={styles.name}>All places</span>
        </SpotLink>
      </li>
    </ul>
  );
}
