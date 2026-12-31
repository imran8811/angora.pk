import type { ReactNode } from "react";
import { flush } from "@/lib/flush";
import { cn } from "@/lib/utils";

/** The title of an account page, with a line of text under it. */
export function AccountTitle({ title, intro }: { title: string; intro?: ReactNode }) {
  return (
    <div className="pb-8 md:pb-12">
      <h1 className={cn("type-wide text-[clamp(2.5rem,6vw,6rem)]", flush(title))}>{title}</h1>
      {intro ? <p className="mt-4 max-w-[52ch] text-lg text-ink-soft">{intro}</p> : null}
    </div>
  );
}
