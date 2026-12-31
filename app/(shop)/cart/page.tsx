import { Suspense } from "react";
import { CartView } from "@/components/account/cart-view";
import { Container } from "@/components/layout/container";
import { PageTitle } from "@/components/layout/page-title";
import { ShopLinks } from "@/components/shop/shop-links";
import { Skeleton } from "@/components/ui/skeleton";
import { getCart } from "@/lib/account/session";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = privatePageMetadata("Your cart", "/cart");

export default function CartPage() {
  return (
    <Container className="pb-20 md:pb-28">
      <PageTitle title="Your cart" />
      <Suspense fallback={<CartSkeleton />}>
        <CartContent />
      </Suspense>
    </Container>
  );
}

async function CartContent() {
  const cart = await getCart();
  if (cart.items.length === 0) {
    return (
      <div className="border-t border-ink pt-6">
        <p className="text-lg">Your cart is empty.</p>
        <ShopLinks />
      </div>
    );
  }
  // Keyed by the cart, so a page kept alive by the router shows the current cart when it comes back.
  return <CartView key={JSON.stringify(cart)} cart={cart} />;
}

function CartSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-12" aria-busy="true" aria-label="Loading your cart">
      <div className="grid gap-4 lg:col-span-7 xl:col-span-8">
        <Skeleton className="h-40" />
        <Skeleton className="h-40" />
      </div>
      <Skeleton className="h-72 lg:col-span-5 xl:col-span-4" />
    </div>
  );
}
