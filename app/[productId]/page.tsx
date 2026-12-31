import { notFound } from "next/navigation";
import { displayTitle } from "@/lib/display-title";
import type { Metadata } from "next";
import products, { getProductImages, isLiveProduct } from "@/public/products";
import { getShopProduct } from "@/lib/catalog";
import { canonicalValue, normalizeSelection } from "@/lib/catalog/select";
import ProductClientView from "./ProductClientView";
import ComingSoonView from "./ComingSoonView";
import CatalogProductView from "./CatalogProductView";
import { approvedReviews, reviewStore } from "@/lib/reviews";
import { dataDir } from "@/lib/orders/store";
import { SITE_DESCRIPTION, legacyShareMetaFor, productShareMeta } from "@/lib/share-meta";
import JsonLd from "@/components/JsonLd";
import { productJsonLd } from "@/lib/structured-data";
import { legacyPageProduct, type PageProduct } from "@/lib/product-page";

type ProductPageProps = {
  params: Promise<{ productId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// Superseded legacy entries are only kept for old checkouts; the catalog product
// with the same id owns the page.
const findLegacy = (id: string) =>
  products.products.find((p) => p.id === id && (!p.superseded || !getShopProduct(id)));

// A preview product (public/products.ts previewFlag) is not found until its switch is on (lib/preview-flags.ts).
const isHidden = (p: { previewFlag?: Parameters<typeof isLiveProduct>[0]["previewFlag"] } | undefined) => !!p && !isLiveProduct(p);

export async function generateMetadata({
  params,
  searchParams,
}: ProductPageProps): Promise<Metadata> {
  const { productId } = await params;
  const legacy = findLegacy(productId);
  if (legacy && isHidden(legacy)) return {};
  if (legacy) {
    // ?text=joshua-tree previews that version (the first text is the page's default)
    const raw = (await searchParams).text;
    const given = canonicalValue(legacy, "text", Array.isArray(raw) ? raw[0] : raw);
    return {
      title: `${legacy.title} | Modern Orange Pineapple`,
      ...legacyShareMetaFor(legacy, given ?? legacy.options.text?.[0], SITE_DESCRIPTION),
    };
  }
  const product = getShopProduct(productId);
  if (!product) return {};
  // Link preview: the product photo (the linked ?color='s own, when it has one), "<name> · $<price>",
  // the copy's first sentence.
  const color = (await searchParams).color;
  const share = productShareMeta(product, { color: Array.isArray(color) ? color[0] : color });
  return {
    title: `${displayTitle(product.title)} | Modern Orange Pineapple`,
    description: share.openGraph?.description,
    ...share,
  };
}

export default async function ProductPage({
  params,
  searchParams,
}: ProductPageProps) {
  const { productId } = await params;

  const product = findLegacy(productId);
  if (isHidden(product)) notFound();
  if (product?.comingSoon) return <ComingSoonView product={product} />;
  // A hand-written product gets the same page as the line-up (lib/product-page.ts:
  // "Buy now" only, its checkout unchanged), unless that page can't show it.
  const legacyPage = product && legacyPageProduct(product);
  if (product && !legacyPage) {
    const defaultColor = product.options.color?.[0];
    const images = getProductImages(product, defaultColor);
    return <ProductClientView product={product} defaultImages={images} />;
  }

  // The generated Printful line-up (lib/catalog), or that hand-written product. The
  // query string can preselect options (?version=small&style=beanie&color=Ivory,
  // ?size=M); anything invalid is ignored.
  const pageProduct: PageProduct | undefined = legacyPage || getShopProduct(productId);
  if (!pageProduct) notFound();
  const query = Object.fromEntries(
    Object.entries(await searchParams).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])
  );
  // Approved reviews, read at request time (no rebuild when John approves one).
  const reviews = await reviewStore(dataDir())
    .readAll()
    .then((all) => approvedReviews(all, pageProduct.slug))
    .catch(() => null);
  // schema.org Product, only for a page that is live and buyable (hidden/retired/coming-soon returned above)
  const ld = product?.retired ? null : productJsonLd(pageProduct);
  return (
    <>
      {ld && <JsonLd data={ld} />}
      <CatalogProductView
        product={pageProduct}
        initialSelection={normalizeSelection(pageProduct, query)}
        reviews={reviews}
      />
    </>
  );
}
