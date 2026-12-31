import type { Tone } from "@/components/admin/page-parts";
import { ORDER_STATUS_LABELS, RETURN_STATUS_LABELS, type OrderStatus, type ReturnStatus } from "@/lib/account/types";

/* How the admin shows the statuses of orders and returns. Orange: waiting for the shop to act. */

export const ORDER_STATUS: Record<OrderStatus, { label: string; tone: Tone }> = {
  placed: { label: ORDER_STATUS_LABELS.placed, tone: "waiting" },
  packed: { label: ORDER_STATUS_LABELS.packed, tone: "waiting" },
  shipped: { label: ORDER_STATUS_LABELS.shipped, tone: "progress" },
  delivered: { label: ORDER_STATUS_LABELS.delivered, tone: "good" },
  undelivered: { label: ORDER_STATUS_LABELS.undelivered, tone: "bad" },
  cancelled: { label: ORDER_STATUS_LABELS.cancelled, tone: "muted" },
};

export const RETURN_STATUS: Record<ReturnStatus, { label: string; tone: Tone }> = {
  requested: { label: RETURN_STATUS_LABELS.requested, tone: "waiting" },
  approved: { label: RETURN_STATUS_LABELS.approved, tone: "progress" },
  received: { label: RETURN_STATUS_LABELS.received, tone: "waiting" },
  refunded: { label: RETURN_STATUS_LABELS.refunded, tone: "good" },
  rejected: { label: RETURN_STATUS_LABELS.rejected, tone: "muted" },
};

/** The steps in an order's history. */
export const EVENT_LABELS: Record<string, string> = {
  placed: "Order placed",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
  undelivered: "Came back undelivered",
  cancelled: "Cancelled",
  note: "Note",
  return_requested: "Return requested",
  return_approved: "Return approved",
  return_rejected: "Return rejected",
  return_received: "Returned pieces received",
  refunded: "Refund sent",
};
