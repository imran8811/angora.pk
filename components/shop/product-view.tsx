"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Banknote, LoaderCircle, RulerIcon, Truck, Undo2 } from "lucide-react";
import { BackInStock } from "@/components/shop/back-in-stock";
import { percentOff, Price } from "@/components/shop/price";
import { ProductGallery } from "@/components/shop/product-gallery";
import { Stars } from "@/components/shop/stars";
import { useAddToCart } from "@/components/shop/use-add-to-cart";
import { WishlistButton } from "@/components/shop/wishlist-button";
import { Button } from "@/components/ui/button";
import { rupees, trackEvent } from "@/lib/analytics";
import { formatPrice } from "@/lib/format";
import { mediaSrc } from "@/lib/media";
import { categoryUrl, departmentUrl, type Product } from "@/lib/shop";
import type { Site } from "@/lib/site";
import { cn } from "@/lib/utils";

const noSubscription = () => () => {};

/** ?color=… from the address. Read after hydration, so the page stays static. */
function useColorParam(): string | null {
  return useSyncExternalStore(noSubscription, () => new URLSearchParams(window.location.search).get("color"), () => null);
}

/**
 * The top of a product page: photos, price, rating, colour and size, and adding to the cart. A sold-out size can be
 * chosen too: it offers an email when it is back in stock. `children`: the sections under it; on phones a bar with the
 * price and the button stays at the foot of the screen all the way through them, while the button itself is not in sight.
 */
export function ProductView({ product, delivery, children }: { product: Product; delivery: Site["delivery"]; children: ReactNode }) {
  const requested = useColorParam();
  const [chosen, setChosen] = useState<string | null>(null);
  const [size, setSize] = useState<string | null>(null);
  const [sizeMissing, setSizeMissing] = useState(false);
  const [buttonInSight, setButtonInSight] = useState(true);
  const { pending, add } = useAddToCart();
  const sizes = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  const color = product.colors.find((c) => c.slug === (chosen ?? requested)) ?? product.colors[0];
  const chosenOption = color.sizes.find((s) => s.size === size) ?? null;
  const chosenSize = chosenOption?.size ?? null;
  const colorSoldOut = !color.sizes.some((s) => s.in_stock);
  const soldOut = colorSoldOut || (chosenOption !== null && !chosenOption.in_stock);
  const off = percentOff(product.price_paisa, product.was_paisa);

  useEffect(() => {
    trackEvent("view_item", { currency: "PKR", value: rupees(product.price_paisa), items: [{ item_id: product.slug, item_name: product.name, price: rupees(product.price_paisa) }] });
  }, [product.slug, product.name, product.price_paisa]);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setButtonInSight(entry.isIntersecting));
    observer.observe(button.current!);
    return () => observer.disconnect();
  }, []);

  const selectColor = (slug: string) => {
    setChosen(slug);
    const url = new URL(window.location.href);
    url.searchParams.set("color", slug);
    window.history.replaceState(window.history.state, "", url);
  };

  const buy = () => {
    if (chosenSize === null) {
      setSizeMissing(true);
      sizes.current?.scrollIntoView({ block: "center" });
      sizes.current?.querySelector("button")?.focus({ preventScroll: true });
      return;
    }
    add({ product: product.slug, name: product.name, price: product.price_paisa, color: color.slug, size: chosenSize });
  };
  const buttonContent = (
    <>
      {pending ? <LoaderCircle aria-label="Adding" className="animate-spin" /> : null}
      {soldOut ? "Sold out" : "Add to cart"}
    </>
  );

  return (
    <div>
      <div className="lg:grid lg:grid-cols-[minmax(0,1.6fr)_minmax(22rem,1fr)] lg:gap-x-10 lg:px-(--gutter) xl:gap-x-16">
        <ProductGallery key={color.slug} images={color.images} />

        <div className="px-(--gutter) pt-5 pb-14 lg:sticky lg:top-(--header-h) lg:self-start lg:px-0 lg:pt-4">
          <nav aria-label="Breadcrumb" className="text-[15px] text-ink-soft">
            <Link href={departmentUrl(product.department.slug)} className="inline-block py-1 underline-offset-4 hover:text-ink hover:underline">
              {product.department.name}
            </Link>
            {" / "}
            <Link href={categoryUrl(product.department.slug, product.category.slug)} className="inline-block py-1 underline-offset-4 hover:text-ink hover:underline">
              {product.category.name}
            </Link>
          </nav>
          <div className="mt-2 flex items-start justify-between gap-4">
            <h1 className="type-wide text-4xl xl:text-5xl">{product.name}</h1>
            <WishlistButton slug={product.slug} name={product.name} price={product.price_paisa} className="-mt-1 -mr-3 shrink-0 [&_svg]:size-6" />
          </div>
          <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xl">
            <Price price={product.price_paisa} was={product.was_paisa} />
            {off !== null ? <span className="bg-key px-2 py-0.5 text-sm font-medium text-on-key">{off}% off</span> : null}
          </p>
          {product.rating ? (
            <a href="#reviews" className="mt-2 inline-flex min-h-8 items-center gap-2 text-[15px] underline-offset-4 hover:underline">
              <Stars rating={product.rating.average} /> {product.rating.average.toFixed(1)} ({product.rating.count} {product.rating.count === 1 ? "review" : "reviews"})
            </a>
          ) : null}

          <div className="mt-6">
            <p>
              <span className="text-ink-soft">Colour:</span> {color.name}
            </p>
            {product.colors.length > 1 ? (
              <div role="group" aria-label="Colour" className="mt-2 flex flex-wrap gap-1.5">
                {product.colors.map((option) => (
                  <button
                    key={option.slug}
                    type="button"
                    aria-pressed={option.slug === color.slug}
                    aria-label={option.name}
                    title={option.name}
                    onClick={() => selectColor(option.slug)}
                    className={cn("relative isolate aspect-[3/4] w-15 bg-tile", "after:absolute after:inset-0 after:border-2 after:transition-colors", option.slug === color.slug ? "after:border-key" : "after:border-transparent hover:after:border-edge")}
                  >
                    {option.images[0] ? <Image src={mediaSrc(option.images[0].path)} alt="" fill sizes="60px" className="object-cover mix-blend-multiply" /> : null}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div ref={sizes} className="mt-6">
            <div className="flex items-center justify-between gap-3">
              <p>
                <span className="text-ink-soft">Size{chosenSize ? ":" : ""}</span> {chosenSize}
              </p>
              {product.size_chart ? (
                <a href="#size-guide" className="inline-flex items-center gap-1.5 py-1 underline underline-offset-4 hover:text-key">
                  <RulerIcon aria-hidden className="size-4" strokeWidth={1.75} /> Size guide
                </a>
              ) : null}
            </div>
            <div role="group" aria-label="Size" aria-describedby={sizeMissing && !chosenSize ? "size-missing" : undefined} className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(3.5rem,1fr))] gap-1">
              {color.sizes.map((option) => (
                <button
                  key={option.size}
                  type="button"
                  aria-pressed={option.size === chosenSize}
                  aria-label={option.in_stock ? option.size : `${option.size}, sold out`}
                  onClick={() => setSize(option.size)}
                  className={cn(
                    "h-12 border px-2 text-base tabular-nums transition-colors",
                    option.size === chosenSize && option.in_stock ? "border-key bg-key text-on-key" : "border-edge hover:border-ink",
                    !option.in_stock && "struck text-ink-soft",
                    option.size === chosenSize && !option.in_stock && "border-ink ring-1 ring-ink ring-inset",
                  )}
                >
                  {option.size}
                </button>
              ))}
            </div>
            {sizeMissing && !chosenSize && !colorSoldOut ? (
              <p id="size-missing" role="alert" className="mt-2 font-medium text-bad">
                Choose a size first.
              </p>
            ) : null}
            {colorSoldOut ? <p className="mt-2 font-medium text-key">{color.name} is sold out in every size.</p> : null}
          </div>

          <Button ref={button} type="button" size="lg" className="mt-6 w-full" disabled={pending || soldOut} onClick={buy}>
            {buttonContent}
          </Button>
          {chosenOption && !chosenOption.in_stock ? <BackInStock key={`${color.slug}/${chosenOption.size}`} product={product.slug} color={color.slug} colorName={color.name} size={chosenOption.size} /> : null}

          <ul className="mt-7 border-t border-line text-[15px] [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:text-key">
            <li className="flex items-center gap-3 border-b border-line py-3">
              <Truck aria-hidden strokeWidth={1.5} />
              {delivery.fee_paisa === 0
                ? "Free delivery across Pakistan"
                : delivery.free_over_paisa !== null
                  ? `Free delivery on orders of ${formatPrice(delivery.free_over_paisa)} or more, otherwise ${formatPrice(delivery.fee_paisa)}`
                  : `Delivery across Pakistan: ${formatPrice(delivery.fee_paisa)}`}
            </li>
            <li className="flex items-center gap-3 border-b border-line py-3">
              <Banknote aria-hidden strokeWidth={1.5} /> Cash on delivery: pay when your order arrives
            </li>
            <li className="flex items-center gap-3 border-b border-line py-3">
              <Undo2 aria-hidden strokeWidth={1.5} />
              <span>
                7 days to return.{" "}
                <Link href="/returns" className="underline underline-offset-4 hover:text-key">
                  How it works
                </Link>
              </span>
            </li>
          </ul>
        </div>
      </div>

      {children}

      <div
        inert={buttonInSight}
        className={cn("sticky bottom-0 z-30 flex items-center justify-between gap-4 border-t border-line bg-paper px-(--gutter) py-2.5 transition-transform duration-300 ease-out-soft motion-reduce:transition-none lg:hidden", buttonInSight && "translate-y-full")}
      >
        <p className="min-w-0 leading-snug">
          <span className="block truncate font-medium">{product.name}</span>
          <span className="text-[15px]">
            <Price price={product.price_paisa} was={null} />
            {chosenSize ? `, size ${chosenSize}` : ""}
          </span>
        </p>
        <Button type="button" size="lg" disabled={pending || soldOut} onClick={buy}>
          {buttonContent}
        </Button>
      </div>
    </div>
  );
}
