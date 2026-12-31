import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { ProductBrowser } from "@/components/shop/product-browser";
import { ShopHeading } from "@/components/shop/shop-heading";
import { getProducts, getSections } from "@/lib/catalog";
import { departmentUrl, findDepartment } from "@/lib/shop";

/** Always served complete: after staff change something, the next visitor waits for the fresh page. */
export const ensureStatic = "navigation";
// The address is read before anything streams, so a 404 keeps its HTTP status.
export const instant = false;

/** Every department (there is always at least one). One staff add later is made on its first visit. */
export async function generateStaticParams() {
  const { departments } = await getSections();
  return departments.map((department) => ({ department: department.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[department]">): Promise<Metadata> {
  const department = findDepartment(await getSections(), (await params).department);
  if (!department) return {};
  return {
    title: `${department.possessive} clothing`,
    description: `Shop ${department.possessive.toLowerCase()} ${department.categories.map((c) => c.name.toLowerCase()).join(", ") || "clothing"} by Angora, delivered across Pakistan.`,
    alternates: { canonical: departmentUrl(department.slug) },
  };
}

export default async function DepartmentPage({ params }: PageProps<"/[department]">) {
  const { department: slug } = await params;
  const department = findDepartment(await getSections(), slug);
  if (!department) notFound();
  const products = await getProducts({ department: slug });

  return (
    <>
      <ShopHeading department={department} title={department.name} />
      <Container className="pb-20 md:pb-28">
        {products.length > 0 ? <ProductBrowser products={products} /> : <p className="border-t border-line py-10 text-lg text-ink-soft md:mt-8">New products are on their way.</p>}
      </Container>
    </>
  );
}
