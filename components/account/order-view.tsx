import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import { CancelOrderButton, ReturnRequestForm } from "@/components/account/order-actions";
import { OrderStatusLabel } from "@/components/account/order-status";
import { ReviewForm } from "@/components/account/review-form";
import { TrackEvent } from "@/components/analytics/track-event";
import { Button } from "@/components/ui/button";
import { sectionClass, sectionTitleClass } from "@/components/forms/styles";
import { REFUND_METHOD_LABELS, RETURN_STATUS_LABELS, type Order, type OrderReturn, type OrderStatus } from "@/lib/account/types";
import { rupees } from "@/lib/analytics";
import { formatPrice } from "@/lib/format";
import { mediaSrc } from "@/lib/media";
import { productUrl } from "@/lib/shop";
import { cn } from "@/lib/utils";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Karachi" });
const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Karachi" });

/** "2026-12-09" (a Pakistan date) → "9 December 2026" */
const formatDay = (day: string) => dateFormat.format(new Date(`${day}T12:00:00+05:00`));

const STEPS: { status: OrderStatus; label: string; at: (order: Order) => string | null }[] = [
  { status: "placed", label: "Placed", at: (order) => order.placed_at },
  { status: "packed", label: "Packed", at: (order) => order.packed_at },
  { status: "shipped", label: "Shipped", at: (order) => order.shipped_at },
  { status: "delivered", label: "Delivered", at: (order) => order.delivered_at },
];

/**
 * An order for its customer: where it is, what was ordered, where it goes and what to pay on delivery; cancelling it
 * until it is packed, and returning pieces after delivery. `placed`: it was just placed (a thank-you). `offerAccount`:
 * a guest, invited to create an account with the same details. `orderKey`: the key from the order's email links, on
 * a guest's page.
 */
export function OrderView({ order, placed = false, offerAccount = false, orderKey = null }: { order: Order; placed?: boolean; offerAccount?: boolean; orderKey?: string | null }) {
  const showReturns = order.status === "delivered" || order.returns.length > 0;
  // One review per product: its first line stands for the others (other colours or sizes).
  const reviewable = order.items.filter((item, index) => item.review && order.items.findIndex((other) => other.product.slug === item.product.slug) === index);

  return (
    <div className="grid grid-cols-1 gap-12 md:gap-16">
      {placed ? (
        <TrackEvent
          name="purchase"
          params={{
            transaction_id: order.order_no,
            currency: "PKR",
            value: rupees(order.total_paisa),
            shipping: rupees(order.delivery_paisa),
            coupon: order.discount_code ?? undefined,
            items: order.items.map((item) => ({ item_id: item.product.slug, item_name: item.product.name, item_variant: `${item.color} / ${item.size}`, price: rupees(item.price_paisa), quantity: item.quantity })),
          }}
        />
      ) : null}
      {placed ? (
        // Across the whole page, directly under the header.
        <div role="status" className="band -mx-(--gutter) -mt-8 px-(--gutter) pt-14 pb-12 md:-mt-14 md:pt-24 md:pb-20">
          <p className="type-wide -ml-[0.02em] max-w-[14ch] text-[clamp(2.75rem,9vw,9rem)]">
            Thank you,
            <br />
            {order.name.split(" ")[0]}!
          </p>
          <p className="mt-6 max-w-[52ch] text-lg md:mt-10 md:text-xl">
            Your order is placed, and we emailed the details to {order.email}. Please pay <strong className="font-medium">{formatPrice(order.total_paisa)}</strong> in cash when it arrives.
          </p>
        </div>
      ) : null}

      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h1 className="type-wide -ml-[0.06em] text-[clamp(2.25rem,5.5vw,5.5rem)]">
            Order <span className="whitespace-nowrap">{order.order_no}</span>
          </h1>
          <p className="mt-3 text-lg text-ink-soft">Placed on {dateFormat.format(new Date(order.placed_at))}</p>
        </div>
        <OrderStatusLabel status={order.status} className="px-4 py-2 text-base" />
      </div>

      <section aria-label="Where your order is">
        <OrderProgress order={order} />
        {order.can_cancel ? (
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <p className="text-ink-soft">Changed your mind? You can cancel this order until we pack it.</p>
            <CancelOrderButton orderNo={order.order_no} orderKey={orderKey} />
          </div>
        ) : null}
      </section>

      <div className="grid grid-cols-1 items-start gap-x-8 gap-y-12 lg:grid-cols-12 xl:gap-x-16">
        <section aria-label="What you ordered" className={cn(sectionClass, "lg:col-span-7")}>
          <ul className="grid gap-4">
            {order.items.map((item) => (
              <li key={item.id} className="flex gap-4">
                <div className="relative isolate aspect-[3/4] w-20 shrink-0 bg-tile">{item.image ? <Image src={mediaSrc(item.image)} alt="" fill sizes="80px" className="object-cover mix-blend-multiply" /> : null}</div>
                <div className="min-w-0 flex-1">
                  <Link href={productUrl(item.product.slug)} className="text-lg font-medium underline-offset-4 hover:underline">
                    {item.product.name}
                  </Link>
                  <p className="text-ink-soft">
                    {item.color}, size {item.size}
                  </p>
                  {item.quantity > 1 ? (
                    <p className="text-ink-soft tabular-nums">
                      {item.quantity} × {formatPrice(item.price_paisa)}
                    </p>
                  ) : null}
                </div>
                <p className="shrink-0 text-lg tabular-nums">{formatPrice(item.line_paisa)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-6 grid gap-2 border-t border-line pt-5">
            <div className="flex justify-between gap-4">
              <dt className="text-ink-soft">Subtotal</dt>
              <dd className="tabular-nums">{formatPrice(order.subtotal_paisa)}</dd>
            </div>
            {order.discount_paisa > 0 ? (
              <div className="flex justify-between gap-4 text-good">
                <dt>Discount ({order.discount_code})</dt>
                <dd className="tabular-nums">-{formatPrice(order.discount_paisa)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between gap-4">
              <dt className="text-ink-soft">Delivery</dt>
              <dd className="tabular-nums">{order.delivery_paisa === 0 ? "Free" : formatPrice(order.delivery_paisa)}</dd>
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-4 text-xl font-medium">
              <dt>Total, cash on delivery</dt>
              <dd className="tabular-nums">{formatPrice(order.total_paisa)}</dd>
            </div>
          </dl>
        </section>

        <div className="grid gap-12 lg:col-span-5">
          <section className={sectionClass}>
            <h2 className={sectionTitleClass}>Delivery to</h2>
            <address className="mt-4 leading-relaxed not-italic">
              {order.name}, {order.phone}
              <br />
              {order.address.line1}
              {order.address.line2 ? `, ${order.address.line2}` : ""}
              <br />
              {[order.address.city, order.address.postal_code].filter(Boolean).join(" ")}
            </address>
            {order.note ? <p className="mt-3 text-ink-soft">Note: {order.note}</p> : null}
          </section>

          {offerAccount ? (
            <section className="bg-tile p-5 sm:p-7">
              <h2 className={sectionTitleClass}>Save your details for next time</h2>
              <p className="mt-3">Create an account with {order.email}: your addresses are kept, and this order shows in it once you confirm your email.</p>
              <Button asChild className="mt-5">
                <Link href={`/signup?${new URLSearchParams({ email: order.email, name: order.name })}`}>Create an account</Link>
              </Button>
            </section>
          ) : null}
        </div>
      </div>

      {reviewable.length > 0 ? (
        <section aria-labelledby="your-reviews" className={sectionClass}>
          <h2 id="your-reviews" className={sectionTitleClass}>
            Review your pieces
          </h2>
          <p className="mt-3 text-ink-soft">Help other customers choose: how is the fit, the fabric, the colour?</p>
          <ul className="mt-6 grid">
            {reviewable.map((item) => (
              <li key={item.product.slug} className="grid gap-4 border-t border-line py-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Link href={productUrl(item.product.slug)} className="text-lg font-medium underline-offset-4 hover:underline">
                    {item.product.name}
                  </Link>
                  {item.review === "done" ? (
                    <span className="inline-flex items-center gap-1.5 text-good">
                      <Check aria-hidden className="size-5" /> Reviewed. Thank you!
                    </span>
                  ) : null}
                </div>
                {item.review === "open" ? <ReviewForm orderNo={order.order_no} orderKey={orderKey} product={item.product} /> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {showReturns ? (
        <section aria-labelledby="returns" className={cn(sectionClass, "grid gap-6")}>
          <div>
            <h2 id="returns" className={sectionTitleClass}>
              Returns
            </h2>
            {order.return_deadline ? (
              <p className="mt-3 max-w-[60ch] text-ink-soft">
                {order.returns_open
                  ? `You can return pieces until ${formatDay(order.return_deadline)}. We refund you by JazzCash or Easypaisa once they arrive.`
                  : `Returns were possible until ${formatDay(order.return_deadline)}. If something is wrong with your order, please contact us.`}
              </p>
            ) : null}
          </div>
          {order.returns.length > 0 ? (
            <ul className="grid gap-3">
              {order.returns.map((item) => (
                <ReturnCard key={item.id} item={item} />
              ))}
            </ul>
          ) : null}
          {order.returns_open && order.items.some((item) => item.returnable > 0) ? <ReturnRequestForm order={order} orderKey={orderKey} /> : null}
        </section>
      ) : null}
    </div>
  );
}

/** Placed → packed → shipped → delivered, with each step's date; or why the order stopped. */
function OrderProgress({ order }: { order: Order }) {
  if (order.status === "cancelled") {
    return (
      <div className={sectionClass}>
        <p className="text-lg font-medium">This order was cancelled{order.cancelled_at ? ` on ${dateFormat.format(new Date(order.cancelled_at))}` : ""}. Nothing is due.</p>
        {order.cancel_reason ? <p className="mt-1 text-ink-soft">Reason: {order.cancel_reason}</p> : null}
      </div>
    );
  }
  if (order.status === "undelivered") {
    return (
      <div className={sectionClass}>
        <p className="text-lg font-medium">This order could not be delivered and came back to us.</p>
        <p className="mt-1 text-ink-soft">Nothing is due. If you still want these pieces, please contact us or place a new order.</p>
      </div>
    );
  }

  const reached = STEPS.findIndex((step) => step.status === order.status);
  return (
    <>
      <ol className="grid grid-cols-4 gap-1">
        {STEPS.map((step, index) => {
          const done = index <= reached;
          const at = step.at(order);
          return (
            <li key={step.status} aria-current={index === reached ? "step" : undefined} className={cn("border-t-4 pt-3", done ? "border-key" : "border-line text-ink-soft")}>
              <span className="block font-medium md:text-lg">
                {step.label}
                <span className="sr-only">{done ? "" : ": not yet"}</span>
              </span>
              <span className="text-[15px] text-ink-soft">{done && at ? shortDate.format(new Date(at)) : ""}</span>
            </li>
          );
        })}
      </ol>
      <p className="mt-6 max-w-[60ch] text-lg">
        {order.status === "placed" ? "We received your order and are getting it ready." : null}
        {order.status === "packed" ? "Your order is packed and goes to the courier soon." : null}
        {order.status === "shipped" ? (
          <>
            On its way with <strong className="font-medium">{order.courier}</strong>
            {order.tracking_no ? (
              <>
                , tracking number <strong className="font-medium">{order.tracking_no}</strong>
              </>
            ) : null}
            . Please keep {formatPrice(order.total_paisa)} ready to pay in cash.
          </>
        ) : null}
        {order.status === "delivered" ? "Delivered. Thank you for shopping with Angora!" : null}
      </p>
    </>
  );
}

function ReturnCard({ item }: { item: OrderReturn }) {
  const next: Record<OrderReturn["status"], string> = {
    requested: "We are checking your request and will email you how to send the pieces back.",
    approved: "Approved: please send the pieces back as we explained in our email.",
    rejected: "We could not accept this return.",
    received: `We received the pieces. Your refund goes to ${REFUND_METHOD_LABELS[item.refund_method]} ${item.refund_account} soon.`,
    refunded: `Refunded ${formatPrice(item.refund_paisa ?? 0)} by ${REFUND_METHOD_LABELS[item.refund_method]} to ${item.refund_account}${item.refund_reference ? ` (transaction ID ${item.refund_reference})` : ""}.`,
  };

  return (
    <li className="bg-tile p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-medium">Return requested on {dateFormat.format(new Date(item.created_at))}</p>
        <span className={cn("px-2.5 py-1 text-sm font-medium", item.status === "rejected" ? "bg-paper" : item.status === "refunded" ? "bg-key text-on-key" : "bg-pop text-on-pop")}>{RETURN_STATUS_LABELS[item.status] ?? item.status}</span>
      </div>
      <ul className="mt-2 text-ink-soft">
        {item.items.map((piece) => (
          <li key={piece.order_item_id}>
            {piece.quantity} × {piece.product_name} ({piece.color}, size {piece.size})
          </li>
        ))}
      </ul>
      <p className="mt-2">{next[item.status]}</p>
      {item.staff_note && (item.status === "approved" || item.status === "rejected") ? <p className="mt-3 border-l-4 border-key bg-paper px-4 py-3 whitespace-pre-line">{item.staff_note}</p> : null}
    </li>
  );
}
