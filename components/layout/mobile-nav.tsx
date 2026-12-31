"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, XIcon } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { AccountLink } from "@/components/layout/account-links";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { categoryUrl, departmentUrl, type ShopDepartment } from "@/lib/shop";
import { cn } from "@/lib/utils";

/** The menu on phones: the whole screen in the palette's colour, each department in large letters with its categories. */
export function MobileNav({ departments, className }: { departments: ShopDepartment[]; className?: string }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger aria-label="Open menu" className={cn("grid size-11 place-items-center", className)}>
        <Menu aria-hidden className="size-6" strokeWidth={1.75} />
      </SheetTrigger>
      <SheetContent side="left" showCloseButton={false} className="w-full gap-0 overflow-y-auto band border-0 bg-band p-0 text-base text-on-band data-[side=left]:w-full data-[side=left]:border-r-0 data-[side=left]:sm:max-w-md">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SheetDescription className="sr-only">Shop by department and category</SheetDescription>
        <div className="flex h-(--header-h) shrink-0 items-center justify-between px-(--gutter)">
          <LogoMark className="h-auto w-(--logo-w) text-pop" />
          <SheetClose aria-label="Close menu" className="-mr-2.5 grid size-11 place-items-center">
            <XIcon aria-hidden className="size-6" strokeWidth={1.75} />
          </SheetClose>
        </div>
        <nav aria-label="Mobile" className="grid gap-9 px-(--gutter) pt-6 pb-10">
          {departments.map((department) => (
            <section key={department.slug}>
              <Link href={departmentUrl(department.slug)} onClick={close} className="type-wide block py-1 text-5xl">
                {department.name}
              </Link>
              <ul className="mt-2 grid grid-cols-2 gap-x-4 text-base text-on-band-soft">
                {department.categories.map((category) => (
                  <li key={category.slug}>
                    <Link href={categoryUrl(department.slug, category.slug)} onClick={close} className="flex min-h-11 items-center">
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <ul className="grid grid-cols-2 gap-x-4 border-t border-on-band/20 pt-4 text-base font-medium">
            <li>
              <Link href="/search" onClick={close} className="flex min-h-11 items-center">
                Search
              </Link>
            </li>
            <li>
              <AccountLink onClick={close} />
            </li>
            <li>
              <Link href="/delivery" onClick={close} className="flex min-h-11 items-center">
                Delivery
              </Link>
            </li>
            <li>
              <Link href="/contact" onClick={close} className="flex min-h-11 items-center">
                Contact us
              </Link>
            </li>
          </ul>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
