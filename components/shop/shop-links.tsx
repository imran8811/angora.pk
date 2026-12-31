import Link from "next/link";
import { ProductRow } from "@/components/shop/product-row";
import { Button } from "@/components/ui/button";
import { getProducts, getSections } from "@/lib/catalog";
import { departmentUrl } from "@/lib/shop";
import { cn } from "@/lib/utils";

/** Where a page has nothing else to show (an empty cart, no orders yet): a button to each department and the newest products. */
export async function ShopLinks({ className = "mt-6" }: { className?: string }) {
  const [{ departments }, newest] = await Promise.all([getSections(), getProducts({ limit: 4 })]);
  const shown = departments.filter((department) => department.product_count > 0);

  return (
    <>
      <ul className={cn("flex flex-wrap gap-1.5 md:gap-2", className)}>
        {(shown.length > 0 ? shown.map((department) => ({ href: departmentUrl(department.slug), label: `Shop ${department.name.toLowerCase()}` })) : [{ href: "/", label: "Go to the shop" }]).map((link) => (
          <li key={link.href} className="max-md:flex-1">
            <Button asChild size="lg" className="max-md:w-full max-md:px-1.5">
              <Link href={link.href}>{link.label}</Link>
            </Button>
          </li>
        ))}
      </ul>
      <ProductRow title="New arrivals" products={newest} className="mt-16 md:mt-24" />
    </>
  );
}
