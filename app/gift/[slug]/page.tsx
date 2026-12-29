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
  const others = page.others.map((k) => giftDesign(k)).filter((d): d is GiftDesign => !!d && d.live);
  if (!featured || !featured.live) notFound();
  return (
    <main className={styles.page}>
      <p className={styles.brand}>MOP Clothing</p>
      <h1 className={styles.headline}>Hi, {page.name}</h1>
      <p className={styles.line}>
        We would like to send you a shirt, free. You do not have to buy anything or post anything. Tell us where to mail it and we will.
      </p>
      <GiftForm slug={page.slug} featured={featured} others={others} />
      <p className={styles.fine}>A private page, not listed on our site. mopclothing.com</p>
    </main>
  );
}
