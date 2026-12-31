import { ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/account/types";
import { cn } from "@/lib/utils";

/** An order's status, as the customer sees it: in colour while the order is on its way or delivered. */
export function OrderStatusLabel({ status, className }: { status: OrderStatus; className?: string }) {
  const stopped = status === "cancelled" || status === "undelivered";
  return (
    <span className={cn("inline-block px-2.5 py-1 text-sm font-medium whitespace-nowrap", stopped ? "bg-tile text-ink" : status === "delivered" ? "bg-key text-on-key" : "bg-pop text-on-pop", className)}>
      {ORDER_STATUS_LABELS[status] ?? status}
    </span>
  );
}
