import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";
import { PageHeader } from "@/components/admin/page-parts";
import { ProductEditor } from "@/components/admin/product-editor";
import { adminApi } from "@/lib/admin/session";
import type { AdminSizeChart, CatalogDefinitions } from "@/lib/admin/types";

export const metadata: Metadata = { title: "New product" };

export default async function NewProductPage() {
  const [charts, catalog] = await Promise.all([adminApi<AdminSizeChart[]>("/v1/admin/size-charts"), adminApi<CatalogDefinitions>("/v1/admin/catalog")]);

  return (
    <>
      <Link href="/admin/products" className="mb-2 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon className="size-3.5" /> Products
      </Link>
      <PageHeader title="New product" description="Everything on one page: the product, its sizes, its colours with photos and the stock of each." />
      <ProductEditor product={null} charts={charts} catalog={catalog} />
    </>
  );
}
