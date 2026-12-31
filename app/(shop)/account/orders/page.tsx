import Image from "next/image";
import Link from "next/link";
import { AccountTitle } from "@/components/account/account-title";
import { OrderStatusLabel } from "@/components/account/order-status";
import { ShopLinks } from "@/components/shop/shop-links";
import { customerApi, requireCustomer } from "@/lib/account/session";
import type { OrderSummary } from "@/lib/account/types";
import { formatPrice } from "@/lib/format";
import { mediaSrc } from "@/lib/media";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = privatePageMetadata("Your orders", "/account/orders");

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Karachi" });

export default async function OrdersPage() {
  await requireCustomer();
  const orders = await customerApi<(OrderSummary & { image: string | null })[]>("/v1/account/orders");

  if (orders.length === 0) {
    return (
      <>
        <AccountTitle title="Orders" intro="You have not ordered yet." />
        <ShopLinks className="mt-0" />
      </>
    );
  }
  return (
    <>
      <AccountTitle title="Orders" intro="Orders you placed while logged in, and those placed with your email address once it is confirmed." />
      <ul className="border-t border-ink">
        {orders.map((order) => (
          <li key={order.order_no}>
            <Link href={`/account/orders/${order.order_no}`} className="group flex items-center gap-4 border-b border-line py-4 md:gap-6">
              <div className="relative isolate aspect-[3/4] w-16 shrink-0 bg-tile md:w-20">{order.image ? <Image src={mediaSrc(order.image)} alt="" fill sizes="80px" className="object-cover mix-blend-multiply" /> : null}</div>
              <div className="min-w-0 flex-1">
                <p className="text-lg font-medium underline-offset-4 group-hover:underline">{order.order_no}</p>
                <p className="text-ink-soft">
                  {dateFormat.format(new Date(order.placed_at))}, {order.item_count} {order.item_count === 1 ? "item" : "items"}
                </p>
                <p className="mt-1 tabular-nums md:hidden">{formatPrice(order.total_paisa)}</p>
              </div>
              <p className="hidden text-lg tabular-nums md:block">{formatPrice(order.total_paisa)}</p>
              <OrderStatusLabel status={order.status} className="md:min-w-28 md:text-center" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
