"use client";
import Image from "next/image";
import Link from "next/link";
import styles from "./ProductCard.module.css";
import type { ShopCard } from "@/lib/shop-cards";
import { rememberSpot } from "@/lib/home-scroll";
import { track } from "@/lib/umami";

type Props = {
  card: ShopCard;
  /** above the fold (the home page's first card): load eagerly, preloaded */
  priority?: boolean;
  /** 1-based place on the home grid, for the "card-click" event (does anyone get past the first row?) */
  position?: number;
};

export default function ProductCard({ card, priority = false, position }: Props) {
  const { href, title, shortTitle, image, price, wasPrice, freeShipping, delivery, fabricNote, swatches } = card;
  return (
    <Link
      href={href}
      className={styles.card}
      // so "← Home" on the product page can bring the visitor back to this spot
      // (by path: a Featured card's link carries its picks, ?version=large&style=beanie)
      onClick={() => {
        rememberSpot(href, window.scrollY, window.location.pathname);
        if (position) track("card-click", { slug: href.split("?")[0].slice(1), position });
      }}
    >
      {/* next/image: served as AVIF/WebP at the card's real width (was a raw 0.5–1.9 MB PNG) */}
      <Image
        src={image}
        alt={title}
        className={styles.image}
        width={900}
        height={900}
        priority={priority}
        // phones: two cards per row (about half the screen); tablet/desktop as before
        sizes="(max-width: 768px) calc(50vw - 34px), (max-width: 1200px) calc(50vw - 84px), 460px"
      />
      {/* the full name, or on phones (two per row) the short one; only the visible one is read out */}
      <h3 className={styles.title}>
        <span className={styles.fullTitle}>{title}</span>
        <span className={styles.shortTitle}>{shortTitle}</span>
      </h3>
      <p className={styles.price}>
        {wasPrice && <s className={styles.was}>{wasPrice}</s>}
        {wasPrice && " "}
        <span className={wasPrice ? styles.nowPrice : undefined}>{price}</span>
      </p>
      {swatches && swatches.length > 0 && (
        <div className={styles.swatches} aria-label={`${swatches.length} skies`}>
          {swatches.map((s) => (
            <Image
              key={s.src}
              src={s.src}
              alt=""
              title={s.label}
              width={40}
              height={40}
              sizes="20px"
              className={styles.swatch}
            />
          ))}
        </div>
      )}
      {freeShipping && <p className={styles.freeShipping}>FREE SHIPPING</p>}
      <p className={styles.delivery}>{delivery}</p>
      {fabricNote && <p className={styles.fabricNote}>{fabricNote}</p>}
    </Link>
  );
}
