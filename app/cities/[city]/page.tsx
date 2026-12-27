import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { shareMeta } from "@/lib/share-meta";
import { cities, cityPath, getCity, kindLabel, stockistMapsHref } from "@/lib/cities";
import HomeLink from "@/components/HomeLink";
import styles from "../../[productId]/ProductClientView.module.css";
import own from "../cities.module.css";

export function generateStaticParams() {
  return cities.map((c) => ({ city: c.slug }));
}

type Props = { params: Promise<{ city: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCity((await params).city);
  if (!c) return {};
  const description = `${c.blurb} MOP tees and all-overs for ${c.name}, ${c.state}.`;
  return {
    title: `${c.name} | Modern Orange Pineapple`,
    description,
    ...shareMeta({ title: `${c.name} · Modern Orange Pineapple`, description, path: cityPath(c) }),
  };
}

export default async function CityPage({ params }: Props) {
  const c = getCity((await params).city);
  if (!c) notFound();
  const groups = [
    { kind: "classic" as const, title: "Classic tees" },
    { kind: "allover" as const, title: "All-overs" },
  ].map((g) => ({ ...g, items: c.items.filter((i) => i.kind === g.kind) })).filter((g) => g.items.length);
  return (
    <div className={`${styles.container} ${own.page}`}>
      <HomeLink className={styles.home} />
      <h1 className={own.title}>{c.name}, {c.state}</h1>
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
                  <span className={own.kind}>{kindLabel(it.kind)}</span>
                  <p className={own.itemLine}>{it.line}</p>
                  {it.href ? (
                    <Link href={it.href} className={own.shop}>Shop it</Link>
                  ) : (
                    <p className={own.soon}>Coming soon / available in shops</p>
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
      <Link href="/cities" className={own.back}>All cities</Link>
    </div>
  );
}
