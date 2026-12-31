"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useUiState } from "@/lib/account/use-ui-state";
import { cn } from "@/lib/utils";

/*
 * Account and cart links in the header. Pages are static, so the login state and cart count
 * come from the display cookie after hydration (the first paint shows the logged-out state).
 */

const linkClass = "inline-flex h-11 items-center underline-offset-4 hover:underline";

export function AccountLink({ className, onClick }: { className?: string; onClick?: () => void }) {
  const { signedIn } = useUiState();
  return (
    <Link href={signedIn ? "/account" : "/login"} onClick={onClick} className={cn(linkClass, className)}>
      {signedIn ? "Account" : "Log in"}
    </Link>
  );
}

/** "Cart (2)" on wide screens; on phones the bag with its count. */
export function CartLink() {
  const { cartCount } = useUiState();
  return (
    <Link
      href="/cart"
      aria-label={cartCount > 0 ? `Cart, ${cartCount} ${cartCount === 1 ? "piece" : "pieces"}` : "Cart"}
      className={cn(linkClass, "gap-1 max-md:min-w-11 max-md:justify-center max-md:px-2")}
    >
      <ShoppingBag aria-hidden className="size-5 md:hidden" />
      <span className="max-md:hidden">Cart</span>
      {cartCount > 0 ? <span className="tabular-nums">({cartCount > 99 ? "99+" : cartCount})</span> : null}
    </Link>
  );
}
