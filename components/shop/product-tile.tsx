"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { percentOff, Price } from "@/components/shop/price";
import { QuickAdd } from "@/components/shop/quick-add";
import { WishlistButton } from "@/components/shop/wishlist-button";
import { mediaSrc } from "@/lib/media";
import { productUrl, type ProductCard } from "@/lib/shop";
import { cn } from "@/lib/utils";

/**
 * A product in a grid: a large square-cornered photo with the name, price and rating under it. White photo
 * backgrounds take the palette's tile colour, so photos from different days still match. Hovering shows the second
 * photo; a colour changes the photo; "+" chooses a size on it. `large`: twice the size on wide screens, as high as the
 * two rows beside it. `sizes`: how wide the photo is shown. `preload`: it is on the first screen.
 */
export function ProductTile({ product, large = false, sizes = "(min-width: 768px) 25vw, 50vw", preload = false }: { product: ProductCard; large?: boolean; sizes?: string; preload?: boolean }) {
  const [chosen, setChosen] = useState(0);
  const color = product.colors[chosen] ?? product.colors[0];
  const href = productUrl(product.slug, chosen > 0 ? color.slug : undefined);
  const off = percentOff(product.price_paisa, product.was_paisa);
  const note = product.sold_out ? "Sold out" : off !== null ? `${off}% off` : null;

  return (
    <div className="group/tile flex h-full flex-col">
      <div className={cn("relative isolate aspect-[3/4] overflow-hidden bg-tile", large && "md:aspect-auto md:flex-1")}>
        <Link href={href} className="absolute inset-0" tabIndex={-1} aria-hidden>
          <Image key={color.image.path} src={mediaSrc(color.image.path)} alt="" fill preload={preload && chosen === 0} sizes={sizes} className={cn("object-cover mix-blend-multiply", product.sold_out && "opacity-55")} />
          {color.hover_image ? (
            <span className="absolute inset-0 bg-tile opacity-0 transition-opacity duration-500 [@media(hover:hover)]:group-hover/tile:opacity-100">
              <Image src={mediaSrc(color.hover_image.path)} alt="" fill sizes={sizes} className="object-cover mix-blend-multiply" />
            </span>
          ) : null}
        </Link>
        {note ? <span className={cn("absolute top-0 left-0 px-2.5 py-1.5 text-[13px] font-medium", product.sold_out ? "bg-paper text-ink" : "bg-key text-on-key")}>{note}</span> : null}
        <WishlistButton slug={product.slug} name={product.name} price={product.price_paisa} className="absolute top-0 right-0" />
        {product.sold_out ? null : <QuickAdd key={color.slug} product={product} color={color} />}
      </div>

      {/* The colours stand beside the name where there is room, so rows with and without them are equally high. */}
      <div className="flex flex-wrap items-start justify-between gap-x-4 pt-3 text-[15px] leading-snug">
        <div>
          <h3 className="font-medium">
            <Link href={href} className="underline-offset-4 hover:underline">
              {product.name}
            </Link>
          </h3>
          <p className="mt-0.5 flex flex-wrap gap-x-3">
            <Price price={product.price_paisa} was={product.was_paisa} />
            {product.rating ? (
              <span role="img" aria-label={`Rated ${product.rating.average} out of 5`} className="inline-flex items-center gap-1 text-ink-soft tabular-nums">
                <Star aria-hidden className="size-3.5 fill-key text-key" /> {product.rating.average.toFixed(1)} ({product.rating.count})
              </span>
            ) : null}
          </p>
        </div>
        {product.colors.length > 1 ? (
          <div role="group" aria-label={`Colours of ${product.name}`} className="-mx-2 -mt-1.5 flex">
            {product.colors.slice(0, 6).map((option, index) => (
              <button key={option.slug} type="button" aria-pressed={index === chosen} aria-label={option.name} title={option.name} onClick={() => setChosen(index)} className="grid h-9 w-8 place-items-center">
                <span className={cn("size-4 ring-1 ring-ink/15 ring-inset", index === chosen && "outline-[1.5px] outline-offset-2 outline-ink")} style={{ backgroundColor: option.hex ?? "var(--shop-tile)" }} />
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
