import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GiftForm from "@/components/GiftForm";
import { getGiftPage, giftDesign, giftPages, type GiftDesign } from "@/lib/gift-pages";
import styles from "@/components/GiftForm.module.css";

// Private, link-only pages. Any other slug is a 404. Never indexed (also an X-Robots-Tag header in next.config.ts).
export function generateStaticParams() {
  return giftPages.map(({ slug }) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: "A free shirt | MOP Clothing", robots: { index: false, follow: false }, referrer: "no-referrer" };
}

export default async function GiftPage({ params }: Props) {
  const { slug } = await params;
  const page = getGiftPage(slug);
  if (!page) notFound();
  const featured = giftDesign(page.featured);
  const others = [...(page.second ? [page.second] : []), ...page.others].map((k) => giftDesign(k)).filter((d): d is GiftDesign => !!d && d.live);
  if (!featured || !featured.live) notFound();
  return (
    <main className={styles.page}>
      <header className={styles.panel}>
        <p className={styles.brand}>MOP Clothing</p>
        <h1 className={styles.headline}>Hi, {page.name}</h1>
      </header>
      <GiftForm slug={page.slug} featured={featured} others={others} />
      <p className={styles.fine}>A private page, not listed on our site.</p>
    </main>
  );
}
