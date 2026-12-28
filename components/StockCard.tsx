import Image from "next/image";
import Link from "next/link";
import styles from "./ProductCard.module.css";
import type { StockCard as Card } from "@/lib/in-stock";

// An "In stock" card: the same tile as ProductCard (photo, name, price) plus the sizes on hand.
// Without a site product (no href) it is a plain tile, not a link.
export default function StockCard({ card, priority = false }: { card: Card; priority?: boolean }) {
  const body = (
    <>
      <Image
        src={card.image}
        alt={`${card.name}, ${card.color}`}
        className={styles.image}
        width={900}
        height={900}
        priority={priority}
        sizes="(max-width: 768px) calc(50vw - 34px), (max-width: 1200px) calc(50vw - 84px), 460px"
      />
      <h3 className={styles.title}>
        {card.isNew && <span className={styles.stockNew}>New</span>}
        {card.name}
      </h3>
      <p className={styles.stockColor}>{card.color}</p>
      {card.price && <p className={styles.price}>{card.price}</p>}
      <p className={styles.stockSizes}>
        {card.sizes.length > 1 ? "Sizes " : "Size "}
        {card.sizes.join(", ")}
      </p>
    </>
  );
  return card.href ? (
    <Link href={card.href} className={styles.card}>
      {body}
    </Link>
  ) : (
    <div className={styles.card}>{body}</div>
  );
}
