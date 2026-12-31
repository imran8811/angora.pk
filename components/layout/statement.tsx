import type { ReactNode } from "react";
import { flush } from "@/lib/flush";
import { cn } from "@/lib/utils";

/**
 * A page that only says one thing, large on the maroon band across the whole screen: a missing page, the newsletter's
 * answers. The footer continues it after a line.
 */
export function Statement({ title, text, children, className }: { title: string; text: string; children: ReactNode; className?: string }) {
  return (
    <section className="band px-(--gutter)">
      <div className={cn("flex min-h-[calc(100svh-var(--header-h))] flex-col justify-end border-b border-on-band/20 pt-20 pb-14 md:pb-20", className)}>
        <h1 className={cn("type-wide max-w-[14ch] text-[clamp(3rem,10vw,10rem)]", flush(title))}>{title}</h1>
        <p className="mt-6 max-w-[48ch] text-lg text-on-band-soft md:mt-8 md:text-xl">{text}</p>
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}
