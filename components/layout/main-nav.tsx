"use client";

import Link from "next/link";
import { NavigationMenu } from "radix-ui";
import { categoryUrl, departmentUrl, type ShopDepartment } from "@/lib/shop";
import { cn } from "@/lib/utils";

/** Desktop menu: each department opens a panel across the page with its categories in large letters. */
export function MainNav({ departments, className }: { departments: ShopDepartment[]; className?: string }) {
  return (
    <NavigationMenu.Root delayDuration={60} className={className}>
      <NavigationMenu.List className="flex gap-6 text-[15px] font-medium">
        {departments.map((department) => (
          <NavigationMenu.Item key={department.slug}>
            <NavigationMenu.Trigger className="h-11 underline-offset-4 hover:underline data-[state=open]:underline">
              {department.name}
            </NavigationMenu.Trigger>
            <NavigationMenu.Content className="fixed inset-x-0 top-(--header-h) border-t border-line bg-paper text-ink data-[motion=from-end]:fade-in data-[motion=from-start]:fade-in data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=open]:animate-in data-[state=open]:fade-in motion-reduce:animate-none">
              <ul className={cn("grid gap-x-8 gap-y-1 px-(--gutter) pt-8 pb-12", department.categories.length > 4 ? "grid-cols-2 lg:grid-cols-3" : "grid-cols-1")}>
                {[{ slug: "", name: `All ${department.name.toLowerCase()}` }, ...department.categories].map((category) => (
                  <li key={category.slug}>
                    <NavigationMenu.Link asChild>
                      <Link
                        href={category.slug ? categoryUrl(department.slug, category.slug) : departmentUrl(department.slug)}
                        className="type-wide inline-block py-2 text-3xl decoration-[0.06em] underline-offset-[0.14em] hover:underline lg:text-4xl"
                      >
                        {category.name}
                      </Link>
                    </NavigationMenu.Link>
                  </li>
                ))}
              </ul>
            </NavigationMenu.Content>
          </NavigationMenu.Item>
        ))}
      </NavigationMenu.List>
    </NavigationMenu.Root>
  );
}
