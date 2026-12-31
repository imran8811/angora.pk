import type { ReactNode } from "react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/* Building blocks shared by admin pages. */

export function PageHeader({ title, description, actions }: { title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{title}</h1>
        {description ? <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function Panel({ id, title, description, children, className }: { id?: string; title?: ReactNode; description?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={cn("scroll-mt-4 rounded-2xl border bg-white p-5 sm:p-6", className)}>
      {title ? (
        <header className="mb-5">
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
        </header>
      ) : null}
      {children}
    </section>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed bg-white/60 px-6 py-14 text-center">
      <p className="text-lg font-semibold">{title}</p>
      {children ? <div className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{children}</div> : null}
    </div>
  );
}

/** Loading placeholder shown while an admin page fetches its data. */
export function AdminLoading() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="mt-3 h-4 w-80 max-w-full" />
      <div className="mt-8 grid gap-3">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-14 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

/** progress: under way. waiting: the shop has to do something. */
export type Tone = "neutral" | "progress" | "good" | "waiting" | "bad" | "muted";

/** Small coloured label, e.g. a status. */
export function Pill({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  const tones = {
    neutral: "bg-tile text-ink ring-line",
    progress: "bg-white text-key ring-key/50",
    good: "bg-good/8 text-good ring-good/30",
    waiting: "bg-pop text-on-pop ring-key/25",
    bad: "bg-bad/8 text-bad ring-bad/30",
    muted: "bg-white text-muted-foreground ring-border",
  };
  return <span className={cn("inline-flex items-center px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset", tones[tone])}>{children}</span>;
}

/** Links that filter a list (e.g. by status), with their counts; `children` sits at the end of the row (e.g. a search). */
export function FilterTabs({ tabs, children }: { tabs: { href: string; label: string; count?: number; active: boolean }[]; children?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-center gap-2">
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          aria-current={tab.active ? "page" : undefined}
          className={cn("flex items-center gap-1.5 border px-3 py-1.5 text-sm", tab.active ? "border-key bg-key text-on-key" : "bg-white hover:border-ink")}
        >
          {tab.label}
          {tab.count !== undefined ? <span className={cn("text-xs tabular-nums", tab.active ? "text-on-key/70" : "text-muted-foreground")}>{tab.count}</span> : null}
        </Link>
      ))}
      {children}
    </div>
  );
}

/**
 * A headline number: label, value and an optional note. `href` makes the whole tile a link (e.g. to the list behind
 * the count); `attention` marks work waiting for the shop (the label says what, so colour is never the only cue).
 */
export function StatTile({ label, value, note, href, attention = false }: { label: string; value: ReactNode; note?: ReactNode; href?: string; attention?: boolean }) {
  const body = (
    <>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight text-ink">{value}</p>
      {note ? <p className="mt-1 text-xs text-muted-foreground">{note}</p> : null}
    </>
  );
  const className = cn("block rounded-2xl border bg-white p-4 sm:p-5", attention && "border-key/50 bg-pop/35");
  return href ? (
    <Link href={href} className={cn(className, "transition-colors hover:border-ink")}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}
