"use client";

import { useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { LoaderCircle, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CartTotals, DiscountCodeForm, FreeDeliveryHint } from "@/components/account/cart-summary";
import { blockClass, sectionTitleClass } from "@/components/forms/styles";
import { Price } from "@/components/shop/price";
import { removeCartItem, updateCartItem, type CartResult } from "@/lib/account/actions/cart";
import type { Cart, CartItem } from "@/lib/account/types";
import { notifyUiChange } from "@/lib/account/use-ui-state";
import { formatPrice } from "@/lib/format";
import { mediaSrc } from "@/lib/media";
import { productUrl } from "@/lib/shop";
import { cn } from "@/lib/utils";

/** A cart with something in it: each colour and size with its quantity, and the total of what can be ordered. */
export function CartView({ cart }: { cart: Cart }) {
  return (
    <div className="grid grid-cols-1 items-start gap-x-8 gap-y-10 lg:grid-cols-12 xl:gap-x-16">
      <ul className="border-t border-ink lg:col-span-7 xl:col-span-8">
        {cart.items.map((item) => (
          <CartLine key={item.id} item={item} />
        ))}
      </ul>
      <aside className={cn(blockClass, "grid gap-5 lg:sticky lg:top-[calc(var(--header-h)+1rem)] lg:col-span-5 xl:col-span-4")}>
        <h2 className={sectionTitleClass}>Summary</h2>
        <CartTotals cart={cart} />
        <FreeDeliveryHint cart={cart} />
        <DiscountCodeForm cart={cart} />
        {cart.can_checkout ? (
          <Button asChild size="lg">
            <Link href="/checkout">Check out</Link>
          </Button>
        ) : (
          <>
            <p className="font-medium text-key">
              {cart.discount?.error && cart.items.every((item) => item.state === "ok") ? "The discount code needs your attention before you can check out." : "Some items need your attention before you can check out."}
            </p>
            <Button size="lg" disabled>
              Check out
            </Button>
          </>
        )}
        <p className="text-[15px] text-ink-soft">Pay in cash when your order arrives.</p>
      </aside>
    </div>
  );
}

function CartLine({ item }: { item: CartItem }) {
  const [pending, startTransition] = useTransition();
  const run = (change: () => Promise<CartResult>) =>
    startTransition(async () => {
      const result = await change();
      if (result.ok) notifyUiChange();
      else if (result.sessionEnded) window.location.replace("/account/session-ended");
      else toast.error(result.message);
    });
  const canChange = item.state === "ok" || item.state === "reduced";
  const href = productUrl(item.product.slug, item.color.slug);

  return (
    <li className={cn("flex gap-4 border-b border-line py-5 transition-opacity md:gap-6", pending && "opacity-60")}>
      <Link href={href} tabIndex={-1} aria-hidden className="relative isolate aspect-[3/4] w-24 shrink-0 self-start bg-tile sm:w-32">
        {item.image ? <Image src={mediaSrc(item.image.path)} alt="" fill sizes="128px" className={cn("object-cover mix-blend-multiply", !canChange && "opacity-55")} /> : null}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-4 text-lg leading-snug">
          <Link href={href} className="font-medium underline-offset-4 hover:underline">
            {item.product.name}
          </Link>
          <p className="shrink-0 tabular-nums">{formatPrice(item.line_paisa)}</p>
        </div>
        <p className="mt-1 text-ink-soft">
          {item.color.name}, size {item.size}
        </p>
        {item.quantity > 1 || item.was_paisa !== null ? (
          <p className="text-[15px] text-ink-soft">
            <Price price={item.price_paisa} was={item.was_paisa} /> each
          </p>
        ) : null}
        <StateNote item={item} onFix={(quantity) => run(() => updateCartItem(item.id, quantity))} />
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          {canChange ? (
            <div className="flex items-center border border-edge">
              <button type="button" aria-label="One fewer" disabled={pending || item.quantity <= 1} onClick={() => run(() => updateCartItem(item.id, item.quantity - 1))} className="grid size-11 place-items-center transition-colors enabled:hover:bg-tile disabled:opacity-35">
                <Minus aria-hidden className="size-4" />
              </button>
              <span className="w-8 text-center tabular-nums" aria-label={`Quantity ${item.quantity}`}>
                {pending ? <LoaderCircle aria-hidden className="mx-auto size-4 animate-spin" /> : item.quantity}
              </span>
              <button
                type="button"
                aria-label="One more"
                disabled={pending || (item.available !== null && item.quantity >= item.available)}
                onClick={() => run(() => updateCartItem(item.id, item.quantity + 1))}
                className="grid size-11 place-items-center transition-colors enabled:hover:bg-tile disabled:opacity-35"
              >
                <Plus aria-hidden className="size-4" />
              </button>
            </div>
          ) : (
            <span />
          )}
          <button type="button" aria-label={`Remove ${item.product.name}, ${item.color.name}, size ${item.size}`} disabled={pending} onClick={() => run(() => removeCartItem(item.id))} className="min-h-11 text-[15px] underline underline-offset-4 hover:text-key">
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}

function StateNote({ item, onFix }: { item: CartItem; onFix: (quantity: number) => void }) {
  const className = "mt-2 font-medium text-key";
  if (item.state === "reduced" && item.available !== null) {
    return (
      <p className={className}>
        Only {item.available} left in this size.{" "}
        <button type="button" onClick={() => onFix(item.available ?? 1)} className="underline underline-offset-4">
          Change to {item.available}
        </button>
      </p>
    );
  }
  if (item.state === "sold_out") return <p className={className}>Sold out in this size. Please remove it.</p>;
  if (item.state === "unavailable") return <p className={className}>No longer in the shop. Please remove it.</p>;
  return null;
}
