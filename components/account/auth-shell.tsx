import type { ReactNode } from "react";
import { flush } from "@/lib/flush";
import { cn } from "@/lib/utils";

/** Layout of the login, signup and password pages: the title large on the maroon band, the form beside it. */
export function AuthShell({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section className="grid lg:min-h-[calc(100svh-var(--header-h))] lg:grid-cols-2">
      <div className="band flex flex-col justify-end px-(--gutter) pt-14 pb-10 lg:pb-(--gutter)">
        <h1 className={cn("type-wide text-[clamp(3rem,7.5vw,8rem)]", flush(title))}>{title}</h1>
        {intro ? <p className="mt-4 max-w-[44ch] text-lg text-on-band-soft md:mt-6">{intro}</p> : null}
      </div>
      <div className="px-(--gutter) py-12 lg:flex lg:items-center lg:justify-center lg:py-16">
        <div className="w-full max-w-lg">{children}</div>
      </div>
    </section>
  );
}
