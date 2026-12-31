import Image from "next/image";
import Link from "next/link";
import { flush } from "@/lib/flush";
import { mediaSrc } from "@/lib/media";
import { categoryUrl, departmentUrl, type ProductCard, type ShopDepartment } from "@/lib/shop";
import { cn } from "@/lib/utils";

/**
 * The departments while there are no large photos of them: on the lively tint, a row each with the name in very large
 * letters, its categories and its newest products. Product photos on white take the tint, so they look cut out.
 */
export function DepartmentRows({ rows }: { rows: { department: ShopDepartment; products: ProductCard[] }[] }) {
  return (
    <section aria-label="Shop by department" className="bg-pop px-(--gutter) text-on-pop">
      {rows.map(({ department, products }) => (
        <div key={department.slug} className="group/row relative grid gap-x-8 gap-y-5 border-t border-on-pop/25 py-6 first:border-t-0 md:grid-cols-[minmax(0,1fr)_auto] md:py-(--gutter)">
          <div className="flex min-w-0 flex-col justify-between gap-4">
            <h2 className={cn("type-wide text-[clamp(4rem,12vw,13rem)]", flush(department.name))}>
              {/* The whole row leads to the department; its categories lie above that link. */}
              <Link href={departmentUrl(department.slug)} className="decoration-[0.05em] underline-offset-[0.1em] group-hover/row:underline after:absolute after:inset-0">
                {department.name}
              </Link>
            </h2>
            <ul className="relative flex flex-wrap gap-x-5 self-start text-base md:text-lg">
              {department.categories.map((category) => (
                <li key={category.slug}>
                  <Link href={categoryUrl(department.slug, category.slug)} className="inline-block py-2 whitespace-nowrap underline-offset-4 hover:underline">
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <ul aria-hidden className="grid grid-cols-3 gap-1 md:flex md:gap-2">
            {products.map((product) => (
              <li key={product.slug} className="relative isolate aspect-[3/4] overflow-hidden bg-pop md:w-[14vw]">
                <Image src={mediaSrc(product.colors[0].image.path)} alt="" fill sizes="(min-width: 768px) 14vw, 33vw" className="object-cover mix-blend-multiply" />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
