"use client";

import { useState, useTransition } from "react";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/forms/styles";
import { applyDiscount, removeDiscount } from "@/lib/account/actions/cart";
import type { Cart } from "@/lib/account/types";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

/** The cart's totals: subtotal, the discount code (or why it does not apply), delivery, and how far free delivery is. */
export function CartTotals({ cart }: { cart: Cart }) {
  return (
    <dl className="grid gap-2">
      <div className="flex justify-between gap-4">
        <dt className="text-ink-soft">
          Subtotal ({cart.item_count} {cart.item_count === 1 ? "item" : "items"})
        </dt>
        <dd className="tabular-nums">{formatPrice(cart.subtotal_paisa)}</dd>
      </div>
      {cart.discount && !cart.discount.error && cart.discount_paisa > 0 ? (
        <div className="flex justify-between gap-4 text-good">
          <dt>Discount ({cart.discount.code})</dt>
          <dd className="tabular-nums">-{formatPrice(cart.discount_paisa)}</dd>
        </div>
      ) : null}
      <div className="flex justify-between gap-4">
        <dt className="text-ink-soft">Delivery</dt>
        <dd className="tabular-nums">{cart.delivery_paisa === 0 && cart.subtotal_paisa > 0 ? "Free" : formatPrice(cart.delivery_paisa)}</dd>
      </div>
      <div className="mt-1 flex items-baseline justify-between gap-4 border-t border-ink pt-3 text-xl font-medium">
        <dt>Total</dt>
        <dd className="tabular-nums">{formatPrice(cart.total_paisa)}</dd>
      </div>
    </dl>
  );
}

/** "Add Rs 350 more for free delivery", while delivery is charged and free delivery above an amount is on. */
export function FreeDeliveryHint({ cart }: { cart: Cart }) {
  if (cart.free_delivery_missing_paisa === null || cart.free_delivery_missing_paisa <= 0 || cart.free_delivery_over_paisa === null) return null;
  const progress = Math.min(100, Math.round((1 - cart.free_delivery_missing_paisa / cart.free_delivery_over_paisa) * 100));
  return (
    <div className="grid gap-2">
      <p>
        Add <strong className="font-medium">{formatPrice(cart.free_delivery_missing_paisa)}</strong> more for free delivery.
      </p>
      <div aria-hidden className="h-1 bg-ink/10">
        <div className="h-full bg-key" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}

/** Typing a discount code, or the code in use (with why it does not apply, and a way to remove it). */
export function DiscountCodeForm({ cart }: { cart: Cart }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (cart.discount) {
    return (
      <div className="grid gap-1 border-y border-ink/15 py-3">
        <div className="flex items-center justify-between gap-3">
          <p className={cn("font-medium", cart.discount.error && "text-key")}>
            Code {cart.discount.code}
            {!cart.discount.error && cart.discount.free_delivery ? <span className="font-normal">: free delivery</span> : null}
          </p>
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                const result = await removeDiscount();
                if (!result.ok) toast.error(result.message);
              })
            }
            aria-label={`Remove the code ${cart.discount.code}`}
            className="inline-flex min-h-9 items-center gap-2 text-[15px] underline underline-offset-4 hover:text-key disabled:opacity-60"
          >
            {pending ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null} Remove
          </button>
        </div>
        {cart.discount.error ? <p>{cart.discount.error} Remove it to check out.</p> : null}
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (code.trim() === "") return;
        startTransition(async () => {
          const result = await applyDiscount(code.trim());
          if (result.ok) {
            setCode("");
            toast.success("Discount code added.");
          } else {
            setError(result.message);
          }
        });
      }}
      className="grid gap-1.5"
    >
      <label htmlFor="discount-code">Discount code</label>
      <div className="flex">
        <input
          id="discount-code"
          value={code}
          onChange={(event) => {
            setCode(event.target.value);
            setError(null);
          }}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={30}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "discount-code-error" : undefined}
          className={cn(fieldClass, "flex-1 border-r-0 uppercase placeholder:normal-case")}
          placeholder="e.g. EID20"
        />
        <Button type="submit" variant="outline" className="h-12" disabled={pending || code.trim() === ""}>
          {pending ? <LoaderCircle className="animate-spin" /> : null} Apply
        </Button>
      </div>
      {error ? (
        <p id="discount-code-error" className="text-[15px] text-bad">
          {error}
        </p>
      ) : null}
    </form>
  );
}
