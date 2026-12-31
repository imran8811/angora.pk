import type { ReactNode } from "react";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { PageTitle } from "@/components/layout/page-title";
import { cn } from "@/lib/utils";

/** The shop's information pages. */
export const INFO_PAGES = [
  { href: "/delivery", label: "Delivery" },
  { href: "/returns", label: "Returns and refunds" },
  { href: "/faq", label: "Questions and answers" },
  { href: "/contact", label: "Contact us" },
  { href: "/privacy", label: "Privacy policy" },
  { href: "/terms", label: "Terms and conditions" },
] as const;

/** When the policies were last changed (shown on each page). */
export const POLICIES_UPDATED = "2 December 2026";

/**
 * An information page: its title, an introduction, the text (headings, paragraphs, lists) and links to the others,
 * beside the text on wide screens and under it on phones.
 */
export function PolicyPage({ title, intro, updated = true, current, children }: { title: string; intro?: ReactNode; updated?: boolean; current: string; children: ReactNode }) {
  return (
    <Container className="pb-20 md:pb-28">
      <PageTitle title={title} intro={intro} />
      <div className="flex flex-col gap-14 border-t border-ink pt-8 md:grid md:grid-cols-12 md:gap-x-8 md:pt-12">
        <nav aria-label="Information" className="order-last border-t border-line pt-5 md:order-none md:col-span-4 md:border-0 md:pt-0 lg:col-span-3">
          <ul className="md:sticky md:top-[calc(var(--header-h)+2rem)]">
            {INFO_PAGES.map((page) => {
              const active = page.href === current;
              return (
                <li key={page.href}>
                  <Link href={page.href} aria-current={active ? "page" : undefined} className={cn("inline-flex min-h-10 items-center underline-offset-4", active ? "font-medium text-key" : "text-ink-soft hover:text-ink hover:underline")}>
                    {page.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="min-w-0 md:col-span-8 lg:col-span-7">
          {updated ? <p className="mb-8 text-ink-soft">Last updated {POLICIES_UPDATED}</p> : null}
          <div
            className={cn(
              "grid gap-4 text-lg leading-relaxed",
              "[&_h2]:type-wide [&_h2]:mt-8 [&_h2]:text-2xl md:[&_h2]:text-3xl [&>h2:first-child]:mt-0",
              "[&_ul]:grid [&_ul]:list-disc [&_ul]:gap-2 [&_ul]:pl-5 [&_ul]:marker:text-key [&_ol]:grid [&_ol]:list-decimal [&_ol]:gap-2 [&_ol]:pl-6 [&_ol]:marker:text-key",
              "[&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-key [&_strong]:font-semibold",
            )}
          >
            {children}
          </div>
        </div>
      </div>
    </Container>
  );
}
