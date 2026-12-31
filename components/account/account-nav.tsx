"use client";

import { useTransition } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LoaderCircle, LogOut } from "lucide-react";
import { logout } from "@/lib/account/actions/auth";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/account", label: "Overview" },
  { href: "/account/orders", label: "Orders" },
  { href: "/account/wishlist", label: "Wishlist" },
  { href: "/account/addresses", label: "Addresses" },
  { href: "/account/profile", label: "Profile" },
];

/** Tabs of the customer account, with the current page marked. Reads the URL, so it sits inside <Suspense>. */
export function AccountNav() {
  return <AccountTabs pathname={usePathname()} />;
}

/** The same tabs without a marked page: the static fallback while the URL is read. */
export function AccountNavFallback() {
  return <AccountTabs pathname={null} />;
}

/** Tabs of the customer account, and logging out (with a full reload, so no page keeps the old session). */
function AccountTabs({ pathname }: { pathname: string | null }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex items-center justify-between gap-6">
      <nav aria-label="Account" className="-mb-px -ml-(--gutter) flex min-w-0 scroll-pl-(--gutter) gap-6 overflow-x-auto pl-(--gutter) [scrollbar-width:none] md:gap-8">
        {TABS.map((tab) => {
          const active = pathname !== null && (tab.href === "/account" ? pathname === "/account" : pathname.startsWith(tab.href));
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-13 shrink-0 items-center border-b-2 pt-0.5 transition-colors md:text-lg",
                active ? "border-key font-medium text-key [scroll-initial-target:nearest]" : "border-transparent text-ink-soft hover:text-ink",
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            await logout().catch(() => undefined);
            window.location.replace("/");
          })
        }
        className="inline-flex min-h-11 shrink-0 items-center gap-2 underline-offset-4 hover:underline disabled:opacity-60"
      >
        {pending ? <LoaderCircle aria-hidden className="size-4.5 animate-spin" /> : <LogOut aria-hidden className="size-4.5" strokeWidth={1.75} />}
        <span className="hidden sm:inline">Log out</span>
        <span className="sr-only sm:hidden">Log out</span>
      </button>
    </div>
  );
}
