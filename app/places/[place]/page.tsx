import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { shareMeta, placeShareImages } from "@/lib/share-meta";
import { places, placePath, getPlace, placeLabel, itemPrice, soonLabel, kindLabel, stockistMapsHref } from "@/lib/places";
import HomeLink from "@/components/HomeLink";
import RestoreScroll from "@/components/RestoreScroll";
import SpotLink from "@/components/SpotLink";
import styles from "../../[productId]/ProductClientView.module.css";
import own from "../places.module.css";

export function generateStaticParams() {
  return places.map((c) => ({ place: c.slug }));
}

type Props = { params: Promise<{ place: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getPlace((await params).place);
  if (!c) return {};
  const description = `${c.blurb} MOP tees and all-overs for ${placeLabel(c)}.`;
  return {
    title: `${c.name} | Modern Orange Pineapple`,
    description,
    ...shareMeta({ title: `${c.name} | Modern Orange Pineapple`, description, path: placePath(c), ...(placeShareImages[c.slug] ? { image: placeShareImages[c.slug], alt: `${c.name}: MOP` } : {}) }),
  };
}

export default async function PlacePage({ params }: Props) {
  const c = getPlace((await params).place);
  if (!c) notFound();
  const groups = [
    { kind: "classic" as const, title: "Classic tees" },
    { kind: "allover" as const, title: "All-overs" },
  ].map((g) => ({ ...g, items: c.items.filter((i) => i.kind === g.kind) })).filter((g) => g.items.length);
  return (
    <div className={`${styles.container} ${own.page}`}>
      <RestoreScroll />
      <HomeLink className={styles.home} />
      <h1 className={own.title}>{placeLabel(c)}</h1>
      <p className={own.lead}>{c.blurb}</p>
      {groups.map((g) => (
        <section key={g.kind} aria-labelledby={`h-${g.kind}`}>
          <h2 className={own.h2} id={`h-${g.kind}`}>{g.title}</h2>
          <ul className={own.grid}>
            {g.items.map((it) => (
              <li key={it.id} className={own.item}>
                <div className={`${own.photos} ${it.images.length > 1 ? own.two : ""}`}>
                  {it.images.map((im) => (
                    <Image key={im.src} src={im.src} width={im.width} height={im.height} alt={im.alt} className={own.photo} sizes="(max-width: 640px) 90vw, 320px" />
                  ))}
                </div>
                <div className={own.itemBody}>
                  <h3 className={own.itemName}>{it.name}</h3>
                  <p className={own.itemLine}>{it.line}</p>
                  {it.href ? (
                    <>
                      {itemPrice(it) ? <p className={own.price}>{itemPrice(it)}</p> : null}
                      <SpotLink href={it.href} className={own.shop}>Shop it</SpotLink>
                    </>
                  ) : (
                    <p className={own.soon}>{soonLabel(c)}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {c.stockists?.length ? (
        <section className={own.stock} aria-labelledby="h-stock">
          <h2 id="h-stock">Find it in person at…</h2>
          <ul>
            {c.stockists.map((s) => (
              <li key={s.name}>
                <a href={stockistMapsHref(s)} target="_blank" rel="noopener noreferrer">{s.name}</a>
                {s.street || s.cityLine ? `, ${[s.street, s.cityLine].filter(Boolean).join(", ")}` : ""}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <Link href="/places" className={own.back}>All places</Link>
    </div>
  );
}
