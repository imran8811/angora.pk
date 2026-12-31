import Link from "next/link";
import { Container } from "@/components/layout/container";
import { flush } from "@/lib/flush";
import { categoryUrl, departmentUrl, type ShopDepartment } from "@/lib/shop";
import { cn } from "@/lib/utils";

/** The title of a department (very large) or category page, with links to the department's categories in one row. */
export function ShopHeading({ department, current, title }: { department: ShopDepartment; current?: string; title: string }) {
  return (
    <Container className="pt-8 md:pt-12">
      <h1 className={cn("type-wide", flush(title), current ? "text-[clamp(2.75rem,8vw,8rem)]" : "text-[clamp(4rem,12vw,13rem)]")}>{title}</h1>
      {department.categories.length > 1 ? (
        <nav aria-label={`Categories of ${department.name}`} className="-mx-(--gutter) mt-4 md:mt-8">
          <ul className="flex scroll-px-(--gutter) gap-x-6 overflow-x-auto px-(--gutter) text-base [scrollbar-width:none] md:flex-wrap md:gap-x-8 md:text-lg">
            {[{ slug: undefined, name: "All" }, ...department.categories].map((category) => {
              const active = category.slug === current;
              return (
                // On phones the row starts at the current category where the browser can do that.
                <li key={category.slug ?? "all"} className={cn(active && "[scroll-initial-target:nearest]")}>
                  <Link
                    href={category.slug ? categoryUrl(department.slug, category.slug) : departmentUrl(department.slug)}
                    aria-current={active ? "page" : undefined}
                    className={cn("flex min-h-11 items-center whitespace-nowrap decoration-2 underline-offset-8", active ? "font-medium text-key underline" : "text-ink-soft hover:text-ink hover:underline")}
                  >
                    {category.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
    </Container>
  );
}
