import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetails } from "@/components/shop/product-details";
import { ProductReviews } from "@/components/shop/product-reviews";
import { ProductRow } from "@/components/shop/product-row";
import { ProductView } from "@/components/shop/product-view";
import { JsonLd } from "@/components/seo/json-ld";
import { getProduct, getProducts } from "@/lib/catalog";
import { getSite } from "@/lib/site";
import { productBreadcrumbJsonLd, productJsonLd } from "@/lib/structured-data";
import { mediaSrc } from "@/lib/media";
import { productUrl } from "@/lib/shop";

export const ensureStatic = "navigation";
export const instant = false;

/** Every product the shop shows. With none yet, one address that is not a product (it shows "not found"). */
export async function generateStaticParams() {
  const products = await getProducts();
  return products.length > 0 ? products.map((product) => ({ slug: product.slug })) : [{ slug: "none-yet" }];
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return {};
  const image = product.colors[0]?.images[0];
  const description = product.description.replace(/\s+/g, " ").trim().slice(0, 160) || `${product.name} by Angora, delivered across Pakistan.`;
  return {
    title: product.name,
    description,
    alternates: { canonical: productUrl(product.slug) },
    openGraph: { title: product.name, description, url: productUrl(product.slug), images: image ? [{ url: mediaSrc(image.path) }] : undefined },
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const [product, site] = await Promise.all([params.then(({ slug }) => getProduct(slug)), getSite()]);
  if (!product) notFound();

  return (
    <>
      <JsonLd data={productJsonLd(product, site.delivery)} />
      <JsonLd data={productBreadcrumbJsonLd(product)} />
      <ProductView product={product} delivery={site.delivery}>
        <ProductDetails product={product} />
        <ProductReviews product={product} />
        <ProductRow title="You may also like" products={product.related} className="border-t border-line px-(--gutter) pt-12 pb-16 md:pt-16 md:pb-24" />
      </ProductView>
    </>
  );
}
