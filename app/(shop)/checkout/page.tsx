import { Suspense } from "react";
import Link from "next/link";
import { CheckoutForm } from "@/components/account/checkout-form";
import { AccountSkeleton } from "@/components/account/account-skeleton";
import { Container } from "@/components/layout/container";
import { PageTitle } from "@/components/layout/page-title";
import { ShopLinks } from "@/components/shop/shop-links";
import { Button } from "@/components/ui/button";
import { customerApi, getCart, getCustomer } from "@/lib/account/session";
import type { Address } from "@/lib/account/types";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = privatePageMetadata("Checkout", "/checkout");

/** Checkout for customers and guests (owner decision 2026-12-02): cash on delivery. */
export default function CheckoutPage() {
  return (
    <Container className="pb-20 md:pb-28">
      <PageTitle title="Checkout" />
      <Suspense fallback={<AccountSkeleton label="Loading checkout" />}>
        <CheckoutContent />
      </Suspense>
    </Container>
  );
}

async function CheckoutContent() {
  const [cart, customer] = await Promise.all([getCart(), getCustomer()]);
  if (!cart.can_checkout) {
    return (
      <div className="border-t border-ink pt-6">
        <p className="text-lg">{cart.items.length === 0 ? "Your cart is empty." : "Some items in your cart need your attention first."}</p>
        {cart.items.length === 0 ? (
          <ShopLinks />
        ) : (
          <Button asChild size="lg" className="mt-6">
            <Link href="/cart">Review your cart</Link>
          </Button>
        )}
      </div>
    );
  }
  const addresses = customer ? await customerApi<Address[]>("/v1/account/addresses") : [];

  return <CheckoutForm key={JSON.stringify(cart)} cart={cart} addresses={addresses} customerEmail={customer?.email ?? null} />;
}
