import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/** Five stars filled to the rating, the last one in part (4.5 fills half of the fifth), read out as "Rated 4.5 out of 5". */
export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span role="img" aria-label={`Rated ${rating} out of 5`} className={cn("inline-flex items-center gap-0.5 text-key", className)}>
      {[0, 1, 2, 3, 4].map((before) => {
        const share = Math.min(Math.max(rating - before, 0), 1);
        return (
          <span key={before} aria-hidden className="relative">
            <Star strokeWidth={1.5} className="size-4" />
            {share > 0 ? <Star strokeWidth={1.5} className="absolute inset-0 size-4 fill-current" style={share < 1 ? { clipPath: `inset(0 ${100 - share * 100}% 0 0)` } : undefined} /> : null}
          </span>
        );
      })}
    </span>
  );
}
