import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * The Angora logo: the name in wide capitals, drawn as strokes so it needs no font. The diagonals run past the
 * viewBox, which cuts them level with the other letters.
 * The colour follows `currentColor`, so set it with a text colour class; set the size with a height class. It is about
 * six times as wide as it is high.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="-1 0 612 100" aria-hidden className={cn("overflow-hidden", className)} xmlns="http://www.w3.org/2000/svg">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth={15}
        d="M3.8 110 46 -10 88.2 110M20 69H72M117.5 100V0M117.5 -8 183.5 108M183.5 100V0M289.6 21.6A42.5 42.5 0 1 0 300.3 54H262M372 7.5A42.5 42.5 0 1 1 371.9 7.5ZM447.5 100V7.5H476A23.5 23.5 0 0 1 476 54.5H447.5M472 54.5 505.5 110M521.8 110 564 -10 606.2 110M538 69H590"
      />
    </svg>
  );
}

type LogoProps = {
  /** "dark" = brand blue logo for light backgrounds, "light" = white logo for dark backgrounds. */
  tone?: "dark" | "light";
  className?: string;
  /** Height of the logo, e.g. "h-6". Defaults to h-5 (20px). */
  markClassName?: string;
};

export function Logo({ tone = "dark", className, markClassName }: LogoProps) {
  return (
    <Link href="/" aria-label="Angora, home" className={cn("flex shrink-0 items-center", className)}>
      <LogoMark className={cn("h-5 w-auto", tone === "light" ? "text-white" : "text-brand", markClassName)} />
    </Link>
  );
}
