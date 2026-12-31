"use client";

import { useEffect, useId, useRef, useState } from "react";
import { LoaderCircle, PlusIcon, XIcon } from "lucide-react";
import { useAddToCart } from "@/components/shop/use-add-to-cart";
import type { ProductCard } from "@/lib/shop";
import { cn } from "@/lib/utils";

type Sizes = { size: string; in_stock: boolean }[];

/**
 * The "+" on a product's photo: opens its sizes over the photo, and a size goes straight into the cart. A list only
 * knows which sizes are in stock in any colour, so a product in several colours asks for its sizes when opened.
 */
export function QuickAdd({ product, color }: { product: ProductCard; color: { slug: string; name: string } }) {
  const several = product.colors.length > 1;
  const [open, setOpen] = useState(false);
  const [byColor, setByColor] = useState<Record<string, Sizes> | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const { pending, add } = useAddToCart();
  const panel = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();

  const inAnyColor = product.sizes.map((size) => ({ size, in_stock: product.sizes_in_stock.includes(size) }));
  const sizes = several ? (byColor?.[color.slug] ?? null) : inAnyColor;

  // From the second colour on, the stock of this colour is needed; if it cannot be read, the cart says when a size is gone.
  useEffect(() => {
    if (!open || !several || byColor) return;
    let current = true;
    fetch(`/api/products/${product.slug}/sizes`)
      .then((response) => (response.ok ? (response.json() as Promise<{ colors: Record<string, Sizes> }>) : Promise.reject()))
      .then(({ colors }) => current && setByColor(colors))
      .catch(() => current && setByColor({ [color.slug]: product.sizes.map((size) => ({ size, in_stock: product.sizes_in_stock.includes(size) })) }));
    return () => {
      current = false;
    };
  }, [open, several, byColor, product, color.slug]);

  useEffect(() => {
    if (open) panel.current?.focus();
  }, [open]);

  const close = () => {
    setOpen(false);
    button.current?.focus({ preventScroll: true });
  };

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={`Choose a size of ${product.name}`}
        tabIndex={open ? -1 : undefined}
        onClick={() => setOpen(true)}
        className={cn(
          "absolute right-2 bottom-2 grid size-11 place-items-center bg-paper text-ink transition-[opacity,background-color,color] duration-200 hover:bg-key hover:text-on-key focus-visible:opacity-100",
          "[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/tile:opacity-100",
        )}
      >
        <PlusIcon aria-hidden className="size-5" strokeWidth={1.75} />
      </button>
      {open ? (
        <div
          ref={panel}
          id={id}
          role="group"
          aria-label={`Sizes of ${product.name}, ${color.name}`}
          tabIndex={-1}
          onKeyDown={(event) => event.key === "Escape" && close()}
          className="absolute inset-x-0 bottom-0 animate-in bg-paper p-3 text-ink outline-none slide-in-from-bottom-4 fade-in motion-reduce:animate-none"
        >
          <div className="flex items-center justify-between text-sm font-medium">
            Choose a size
            <button type="button" aria-label="Close" onClick={close} className="-my-2 -mr-2 grid size-11 place-items-center">
              <XIcon aria-hidden className="size-4" />
            </button>
          </div>
          <ul className="mt-1 grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-1">
            {(sizes ?? product.sizes.map((size) => ({ size, in_stock: null }))).map(({ size, in_stock }) => (
              <li key={size}>
                <button
                  type="button"
                  disabled={!in_stock || pending}
                  aria-label={in_stock === false ? `${size}, sold out` : `Add size ${size} to the cart`}
                  onClick={() => {
                    setPicked(size);
                    add({ product: product.slug, name: product.name, price: product.price_paisa, color: color.slug, size }, close);
                  }}
                  className={cn("grid h-11 w-full place-items-center border border-edge text-[15px] tabular-nums transition-colors enabled:hover:border-key enabled:hover:bg-key enabled:hover:text-on-key", in_stock === false && "struck text-ink-soft")}
                >
                  {pending && picked === size ? <LoaderCircle aria-label="Adding" className="size-4 animate-spin" /> : size}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </>
  );
}
