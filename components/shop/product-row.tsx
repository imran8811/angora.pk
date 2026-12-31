import { ProductTile } from "@/components/shop/product-tile";
import { flush } from "@/lib/flush";
import type { ProductCard } from "@/lib/shop";
import { cn } from "@/lib/utils";

/** Four products under a large heading; nothing at all without products. */
export function ProductRow({ title, products, className }: { title: string; products: ProductCard[]; className?: string }) {
  if (products.length === 0) return null;
  return (
    <section aria-label={title} className={className}>
      <h2 className={cn("type-wide text-[clamp(2.25rem,5vw,5rem)]", flush(title))}>{title}</h2>
      <ul className="mt-6 grid grid-cols-2 gap-x-2 gap-y-8 md:mt-10 md:grid-cols-4 md:gap-x-3">
        {products.map((product) => (
          <li key={product.slug} className="min-w-0">
            <ProductTile product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}
