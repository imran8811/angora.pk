"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { addToCart } from "@/lib/account/actions/cart";
import { notifyUiChange } from "@/lib/account/use-ui-state";
import { rupees, trackEvent } from "@/lib/analytics";

export type CartPiece = { product: string; name: string; price: number; color: string; size: string };

/** Adds one piece to the cart, updates the header's count and says so. `onAdded` runs only when it worked. */
export function useAddToCart(): { pending: boolean; add: (piece: CartPiece, onAdded?: () => void) => void } {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const add = ({ product, name, price, color, size }: CartPiece, onAdded?: () => void) =>
    startTransition(async () => {
      const result = await addToCart(product, color, size);
      if (result.ok) {
        notifyUiChange();
        trackEvent("add_to_cart", { currency: "PKR", value: rupees(price), items: [{ item_id: product, item_name: name, item_variant: `${color} / ${size}`, price: rupees(price), quantity: 1 }] });
        toast.success("Added to your cart.", { action: { label: "View cart", onClick: () => router.push("/cart") } });
        onAdded?.();
      } else if (result.sessionEnded) {
        window.location.replace("/account/session-ended");
      } else {
        toast.error(result.message);
      }
    });

  return { pending, add };
}
