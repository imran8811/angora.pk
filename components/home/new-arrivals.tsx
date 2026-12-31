import { ProductTile } from "@/components/shop/product-tile";
import type { ProductCard } from "@/lib/shop";
import { cn } from "@/lib/utils";

/** How many the home page asks for: one large and eight small fill every row, on phones and on wide screens. */
export const NEW_ARRIVALS = 9;

/** The newest products. With five or nine, the newest one is shown large; other numbers fill plain rows. */
export function NewArrivals({ products }: { products: ProductCard[] }) {
  const feature = products.length === 5 || products.length === NEW_ARRIVALS;

  return (
    <section className="px-(--gutter) pt-16 pb-20 md:pt-24 md:pb-28">
      <h2 className="type-wide -ml-[0.09em] text-[clamp(2.5rem,6.4vw,6.5rem)]">New arrivals</h2>
      <ul className="mt-8 grid grid-cols-2 gap-x-2 gap-y-8 md:mt-12 md:grid-cols-4 md:gap-x-3 md:gap-y-10">
        {products.map((product, index) => {
          const large = feature && index === 0;
          return (
            <li key={product.slug} className={cn("min-w-0", large && "col-span-2 md:row-span-2")}>
              <ProductTile product={product} large={large} sizes={large ? "(min-width: 768px) 50vw, 100vw" : undefined} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
