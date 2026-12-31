import Link from "next/link";
import { SearchIcon } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { AccountLink, CartLink } from "@/components/layout/account-links";
import { MainNav } from "@/components/layout/main-nav";
import { MobileNav } from "@/components/layout/mobile-nav";
import type { ShopSections } from "@/lib/shop";

/**
 * Sticky header: the departments on the left (a menu button on phones), the logo in the middle, and search, account
 * and cart on the right. Over the home page's first screen it is see-through, and the big ANGORA there shrinks into
 * this logo as the page scrolls (globals.css).
 */
export function SiteHeader({ sections }: { sections: ShopSections }) {
  const departments = sections.departments.filter((department) => department.product_count > 0);

  return (
    <header className="site-header sticky top-0 z-40">
      <div className="grid h-(--header-h) grid-cols-[1fr_auto_1fr] items-center px-(--gutter)">
        <div className="flex">
          <MobileNav departments={departments} className="-ml-3 md:hidden" />
          <MainNav departments={departments} className="hidden md:block" />
        </div>
        <Link href="/" aria-label="Angora, home" className="header-logo block w-(--logo-w)">
          <LogoMark className="h-auto w-full" />
        </Link>
        <div className="-mr-3 flex items-center justify-end text-[15px] font-medium md:mr-0 md:gap-6">
          <Link href="/search" className="grid h-11 place-items-center underline-offset-4 hover:underline max-md:w-11">
            <SearchIcon aria-hidden className="size-5 md:hidden" />
            <span className="max-md:sr-only">Search</span>
          </Link>
          <AccountLink className="max-md:hidden" />
          <CartLink />
        </div>
      </div>
    </header>
  );
}
