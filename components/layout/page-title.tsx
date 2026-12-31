import type { ReactNode } from "react";
import { flush } from "@/lib/flush";
import { cn } from "@/lib/utils";

/** The title of a page in the shop's large wide letters, with a line of text under it. */
export function PageTitle({ title, intro }: { title: string; intro?: ReactNode }) {
  return (
    <div className="pt-8 pb-8 md:pt-14 md:pb-12">
      <h1 className={cn("type-wide text-[clamp(2.75rem,8vw,8rem)]", flush(title))}>{title}</h1>
      {intro ? <p className="mt-4 max-w-[52ch] text-lg text-ink-soft md:mt-6">{intro}</p> : null}
    </div>
  );
}
