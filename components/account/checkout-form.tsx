"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AddressFields } from "@/components/account/address-fields";
import { CartTotals } from "@/components/account/cart-summary";
import { ActionForm, CheckboxInput, FormMessage, SubmitButton, TextAreaInput, TextInput } from "@/components/forms/action-form";
import { blockClass, sectionClass, sectionTitleClass } from "@/components/forms/styles";
import { placeOrder } from "@/lib/account/actions/checkout";
import type { Address, Cart } from "@/lib/account/types";
import { rupees, trackEvent } from "@/lib/analytics";
import { formatPrice } from "@/lib/format";
import { mediaSrc } from "@/lib/media";
import { cn } from "@/lib/utils";

/**
 * Checkout, cash on delivery: where to deliver (a saved address or a new one), an email address for guests, a note,
 * and the order's summary.
 */
export function CheckoutForm({ cart, addresses, customerEmail }: { cart: Cart; addresses: Address[]; customerEmail: string | null }) {
  const first = addresses.find((address) => address.is_default) ?? addresses[0];
  const [choice, setChoice] = useState<string>(first ? String(first.id) : "new");

  useEffect(() => {
    trackEvent("begin_checkout", {
      currency: "PKR",
      value: rupees(cart.total_paisa),
      coupon: cart.discount?.code,
      items: cart.items.map((item) => ({ item_id: item.product.slug, item_name: item.product.name, item_variant: `${item.color.name} / ${item.size}`, price: rupees(item.price_paisa), quantity: item.quantity })),
    });
    // Once, when checkout opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ActionForm action={placeOrder} fullReload className="grid grid-cols-1 items-start gap-x-8 gap-y-12 lg:grid-cols-12 xl:gap-x-16">
      <div className="grid gap-12 lg:col-span-7">
        <section aria-labelledby="delivery" className={sectionClass}>
          <h2 id="delivery" className={sectionTitleClass}>
            Delivery address
          </h2>
          <input type="hidden" name="address_id" value={choice} />
          {addresses.length > 0 ? (
            <div role="radiogroup" aria-label="Delivery address" className="mt-6 grid gap-2">
              {[...addresses.map((address) => ({ value: String(address.id), address })), { value: "new", address: null }].map(({ value, address }) => (
                <label key={value} className={cn("flex cursor-pointer gap-3 border p-4 transition-colors", choice === value ? "border-key bg-tile" : "border-edge hover:border-ink")}>
                  <input type="radio" name="address_choice" value={value} checked={choice === value} onChange={() => setChoice(value)} className="mt-0.5 size-5 shrink-0 accent-key" />
                  {address ? (
                    <span>
                      <span className="font-medium">{address.name}</span>, {address.phone}
                      <br />
                      <span className="text-ink-soft">
                        {address.line1}
                        {address.line2 ? `, ${address.line2}` : ""}, {address.city}
                      </span>
                    </span>
                  ) : (
                    <span className="font-medium">A new address</span>
                  )}
                </label>
              ))}
            </div>
          ) : null}
          {choice === "new" ? (
            <div className="mt-6 grid gap-5">
              <AddressFields />
              {customerEmail ? <CheckboxInput name="save_address" label="Save this address to my account" defaultChecked /> : null}
            </div>
          ) : null}
        </section>

        <section aria-labelledby="contact" className={sectionClass}>
          <h2 id="contact" className={sectionTitleClass}>
            Order emails
          </h2>
          {customerEmail ? (
            <p className="mt-4">
              Your order confirmation goes to <strong className="font-medium">{customerEmail}</strong>.
            </p>
          ) : (
            <div className="mt-6 grid gap-3">
              <TextInput label="Email" name="email" type="email" autoComplete="email" required hint="Your order confirmation and its link go here." />
              <p className="text-ink-soft">
                Have an account?{" "}
                <Link href="/login?next=/checkout" className="font-medium text-ink underline underline-offset-4 hover:text-key">
                  Log in
                </Link>{" "}
                to use your saved addresses.
              </p>
            </div>
          )}
          <div className="mt-6">
            <TextAreaInput label="Note for delivery" name="note" maxLength={500} placeholder="e.g. Please call when you are near the gate" hint="Optional." />
          </div>
        </section>
      </div>

      <aside className={cn(blockClass, "grid gap-5 lg:sticky lg:top-[calc(var(--header-h)+1rem)] lg:col-span-5")}>
        <h2 className={sectionTitleClass}>Your order</h2>
        <ul className="grid gap-3">
          {cart.items.map((item) => (
            <li key={item.id} className="flex gap-3">
              <span className="relative isolate aspect-[3/4] w-14 shrink-0 bg-paper">{item.image ? <Image src={mediaSrc(item.image.path)} alt="" fill sizes="56px" className="object-cover" /> : null}</span>
              <span className="min-w-0 flex-1 leading-snug">
                <span className="font-medium">{item.product.name}</span>
                <span className="mt-0.5 block text-[15px] text-ink-soft">
                  {item.color.name}, size {item.size}
                  {item.quantity > 1 ? `, ${item.quantity} pieces` : ""}
                </span>
              </span>
              <span className="shrink-0 tabular-nums">{formatPrice(item.line_paisa)}</span>
            </li>
          ))}
        </ul>
        <div className="border-t border-ink/15 pt-4">
          <CartTotals cart={cart} />
        </div>
        <p className="bg-pop px-4 py-3 text-on-pop">
          <strong className="font-medium">Cash on delivery.</strong> Pay {formatPrice(cart.total_paisa)} when your order arrives.
        </p>
        <FormMessage />
        <SubmitButton size="lg" pendingLabel="Placing your order…">
          Place order
        </SubmitButton>
        <p className="text-sm text-ink-soft">
          By placing your order you agree to our{" "}
          <Link href="/terms" className="underline underline-offset-2 hover:text-ink">
            terms
          </Link>{" "}
          and{" "}
          <Link href="/returns" className="underline underline-offset-2 hover:text-ink">
            returns policy
          </Link>
          .{" "}
          <Link href="/cart" className="underline underline-offset-2 hover:text-ink">
            Back to your cart
          </Link>
        </p>
      </aside>
    </ActionForm>
  );
}
