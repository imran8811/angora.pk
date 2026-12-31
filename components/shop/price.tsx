import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

/** How much a sale price takes off, in whole percent; null when the product is not on sale. */
export function percentOff(price: number, was: number | null): number | null {
  return was !== null && was > price ? Math.round((1 - price / was) * 100) : null;
}

/** A price. On sale: the regular price struck through, then what the customer pays. */
export function Price({ price, was, className }: { price: number; was: number | null; className?: string }) {
  const onSale = was !== null && was > price;
  return (
    <span className={cn("tabular-nums", className)}>
      {onSale ? (
        <>
          <s className="mr-2 font-normal text-ink-soft">
            <span className="sr-only">was </span>
            {formatPrice(was)}
          </s>
          <span className="font-medium text-key">{formatPrice(price)}</span>
        </>
      ) : (
        formatPrice(price)
      )}
    </span>
  );
}
