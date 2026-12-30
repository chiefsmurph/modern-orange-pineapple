import type { Metadata } from "next";
import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArtistCredit from "@/components/ArtistCredit";
import SketchToShirt from "@/components/SketchToShirt";
import { creditText, getDesign } from "@/lib/artists";
import { getPreview, previews, type ArtistSection } from "@/lib/previews";
import styles from "./preview.module.css";

// Private, link-only pages, built at deploy time. Any other slug renders
// notFound() below (a 404). Not `dynamicParams = false`: in Next 15.5 that
// logs "Error: Internal: NoFallbackError" for every unknown slug.

export function generateStaticParams() {
  return previews.map(({ slug }) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getPreview(slug);
  if (!p) return { robots: { index: false, follow: false } };
  const design = getDesign(p.design);
  const cover = p.hero ?? p.gallery[0] ?? p.options?.[0]?.images[0] ?? p.sketch?.[p.sketch.length - 1];
  const title = `${p.headline} | MOP Clothing`;
  return {
    title,
    description: p.line,
    // never indexed; also sent as an X-Robots-Tag header (next.config.ts)
    robots: { index: false, follow: false },
    metadataBase: new URL("https://mopclothing.com"),
    // so the link unfurls with a picture when it's sent in a message
    openGraph: {
      title,
      description: design ? creditText(design) : p.line,
      url: `/preview/${p.slug}`,
      images: cover
        ? [{ url: cover.src, width: cover.width, height: cover.height }]
        : undefined,
    },
  };
}

export default async function PreviewPage({ params }: Props) {
  const { slug } = await params;
  const p = getPreview(slug);
  if (!p) notFound();

  if (p.layout === "simple") return <SimplePreview p={p} />;
  if (p.artistSections) return <ArtistsPreview p={p} sections={p.artistSections} />;

  return (
    <main className={styles.page}>
      <Link href="/" className={styles.brand}>
        MOP Clothing
        <i className={styles.brandSub}>mopclothing.com</i>
      </Link>

      <header className={styles.hero}>
        <h1 className={styles.headline}>{p.headline}</h1>
        {p.line && <p className={styles.line}>{p.line}</p>}
        {p.privateFor && (
          <p className={styles.line} style={{ fontSize: "0.85em", opacity: 0.8 }}>
            A private page made just for {p.privateFor}. Not listed on our site.
          </p>
        )}
        <p className={styles.line}>{p.line}</p>
        <ArtistCredit design={p.design} className={styles.credit} />
      </header>

      {p.sketch && <SketchToShirt steps={p.sketch} />}

      {p.gallery.length > 0 && (
        <section className={styles.gallery} aria-label="Mockups">
          {p.gallery.map((g, i) => (
            <figure
              key={g.src}
              className={`${styles.item} ${g.wide ? styles.wide : ""}`}
            >
              <div className={styles.tile}>
                <Image
                  src={g.src}
                  alt={g.alt}
                  width={g.width}
                  height={g.height}
                  sizes={
                    g.wide
                      ? "(max-width: 600px) calc(100vw - 32px), 840px"
                      : "(max-width: 600px) calc(100vw - 32px), 420px"
                  }
                  priority={i === 0 && !p.sketch}
                />
              </div>
              <figcaption className={styles.caption}>{g.caption}</figcaption>
            </figure>
          ))}
        </section>
      )}

      {p.options?.map((o) => (
        <Fragment key={o.name}>
        {o.section && (
          <div className={`${styles.sectionHead} ${o.section.featured ? styles.sectionFeatured : ""}`}>
            <h2 className={styles.sectionTitle}>{o.section.title}</h2>
            <p className={styles.sectionSub}>{o.section.sub}</p>
          </div>
        )}
        <section className={`${styles.option} ${o.featured ? styles.optionFeatured : ""}`} aria-label={o.name}>
          {o.tier && <p className={styles.tier}>{o.tier}</p>}
          <h2 className={styles.optionName}>{o.name}</h2>
          <div className={styles.swipe}>
            {o.images.map((g, i) => (
              <figure key={g.src} className={styles.slide}>
                <div className={styles.tile}>
                  <Image
                    src={g.src}
                    alt={g.alt}
                    width={g.width}
                    height={g.height}
                    sizes="(max-width: 600px) 86vw, 520px"
                    // every slide loads up front (preloaded, eager) so swiping never waits
                    priority
                  />
                </div>
                <figcaption className={styles.caption}>{g.caption}</figcaption>
              </figure>
            ))}
          </div>
          {o.images.length > 1 && <p className={styles.hint}>swipe for more</p>}
          <p className={styles.line}>{o.line}</p>
          {!p.offer && (
            <p className={styles.price}>
              Wholesale <b>{o.wholesale}</b> each · suggested retail <b>{o.retail}</b>
            </p>
          )}
          {o.ships && <p className={styles.ships}>{o.ships}</p>}
        </section>
        </Fragment>
      ))}

      {p.terms && <p className={styles.line}>{p.terms}</p>}

      <p className={styles.foot}>Private preview · mockups, not final products</p>
    </main>
  );
}

function SimplePreview({ p }: { p: NonNullable<ReturnType<typeof getPreview>> }) {
  const sections: { title: string; sub: string; items: NonNullable<typeof p.options> }[] = [];
  for (const o of p.options ?? []) {
    if (o.section) sections.push({ title: o.section.title, sub: o.section.sub, items: [] });
    sections[sections.length - 1]?.items.push(o);
  }
  return (
    <main className={styles.page}>
      <Link href="/" className={styles.brand}>
        MOP Clothing
        <i className={styles.brandSub}>mopclothing.com</i>
      </Link>
      <header className={styles.hero}>
        <h1 className={styles.headline}>{p.headline}</h1>
        {p.line && <p className={styles.line}>{p.line}</p>}
        {p.privateFor && (
          <p className={styles.line} style={{ fontSize: "0.85em", opacity: 0.8 }}>
            A private page made just for {p.privateFor}. Not listed on our site.
          </p>
        )}
      </header>
      {p.hero && (
        <section className={styles.heroMock} aria-label={p.hero.caption}>
          <Image src={p.hero.src} alt={p.hero.alt} width={p.hero.width} height={p.hero.height}
            sizes="(max-width: 600px) 92vw, 560px" priority />
          <h2 className={styles.simpleName}>{p.hero.caption}</h2>
          {p.terms && <p className={styles.heroTerms}>{p.terms}</p>}
        </section>
      )}
      {sections.map((s) => (
        <section key={s.title} className={styles.simpleSection} aria-label={s.title}>
          <h2 className={styles.simpleTitle}>{s.title}</h2>
          <p className={styles.simpleSub}>{s.sub}</p>
          <div className={styles.simpleGrid}>
            {s.items.map((o) => (
              <figure key={o.name} className={styles.simpleItem}>
                <div className={styles.simpleImgs}>
                  {o.images.slice(0, o.simpleCount ?? 1).map((g) => (
                    <Image key={g.src} src={g.src} alt={g.alt} width={g.width} height={g.height}
                      sizes="(max-width: 600px) 92vw, 320px" />
                  ))}
                </div>
                <figcaption className={styles.simpleName}>
                  {o.name}
                  {o.simpleColors && <span style={{ display: "block", fontSize: "0.75em", opacity: 0.75 }}>{o.simpleColors}</span>}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
      {p.inWorks && (
        <section className={styles.heroMock} aria-label={p.inWorks.caption}>
          <Image src={p.inWorks.src} alt={p.inWorks.alt} width={p.inWorks.width} height={p.inWorks.height}
            sizes="(max-width: 600px) 92vw, 420px" />
          <h2 className={styles.simpleName}>{p.inWorks.caption}</h2>
        </section>
      )}
      {p.terms && !p.hero && <p className={styles.line}>{p.terms}</p>}
      <p className={styles.simpleFoot}>
        Sizes S&ndash;2XL &middot; mopclothing.com
        {p.credit && <><br />{p.credit}</>}
      </p>
    </main>
  );
}

function ArtistsPreview({
  p,
  sections,
}: {
  p: NonNullable<ReturnType<typeof getPreview>>;
  sections: ArtistSection[];
}) {
  return (
    <main className={styles.page}>
      <Link href="/" className={styles.brand}>
        MOP Clothing
        <i className={styles.brandSub}>mopclothing.com</i>
      </Link>
      <header className={styles.hero}>
        <h1 className={styles.headline}>{p.headline}</h1>
        <p className={styles.line}>{p.line}</p>
      </header>
      {sections.map((s) => (
        <section key={s.title} className={styles.artistSection} aria-label={s.title}>
          <p className={styles.tier}>{s.piece}</p>
          <h2 className={styles.optionName}>{s.title}</h2>
          {s.sketch && <SketchToShirt steps={s.sketch} title="The original and what it became" />}
          <div className={styles.shots}>
            {s.shots.map((g) => (
              <figure key={g.src} className={styles.shot}>
                <div className={styles.tile}>
                  <Image src={g.src} alt={g.alt} width={g.width} height={g.height}
                    sizes="(max-width: 600px) 45vw, 260px" />
                </div>
                <figcaption className={styles.caption}>{g.caption}</figcaption>
              </figure>
            ))}
          </div>
          <p className={styles.line}>{s.story}</p>
          {s.artPage && (
            <a className={styles.artLink} href={s.artPage.href} target="_blank" rel="noopener noreferrer">
              {s.artPage.label}
            </a>
          )}
          {s.royalty && <p className={styles.line}>{s.royalty}</p>}
          <ul className={styles.productLinks}>
            {s.products.map((pr) => (
              <li key={pr.href}>
                <Link href={pr.href}>{pr.name}</Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className={styles.foot}>Private preview · not final</p>
    </main>
  );
}
