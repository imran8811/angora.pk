import Link from "next/link";
import { AccountNotice, VerifyEmailBanner } from "@/components/account/account-notices";
import { AccountTitle } from "@/components/account/account-title";
import { Button } from "@/components/ui/button";
import { sectionClass, sectionTitleClass } from "@/components/forms/styles";
import { customerApi, getCart, requireCustomer } from "@/lib/account/session";
import type { Address } from "@/lib/account/types";
import { formatPrice } from "@/lib/format";
import { privatePageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata = privatePageMetadata("Your account", "/account");

export default async function AccountPage() {
  const customer = await requireCustomer();
  const [cart, addresses] = await Promise.all([getCart(), customerApi<Address[]>("/v1/account/addresses")]);
  const home = addresses.find((address) => address.is_default);
  const parts = [
    {
      title: "Your orders",
      text: "Where they are, returns and reviews.",
      link: { href: "/account/orders", label: "See your orders" },
    },
    {
      title: "Your cart",
      text: cart.item_count === 0 ? "Empty for now." : `${cart.item_count} ${cart.item_count === 1 ? "item" : "items"}, ${formatPrice(cart.subtotal_paisa)}`,
      link: cart.item_count === 0 ? { href: "/", label: "Start shopping" } : { href: "/cart", label: "View your cart" },
    },
    {
      title: "Delivery address",
      text: home ? `${home.line1}, ${home.city}` : "None saved yet.",
      link: { href: "/account/addresses", label: home ? "Your addresses" : "Add an address" },
    },
  ];

  return (
    <>
      <AccountNotice />
      <AccountTitle title={`Hello, ${customer.name.split(" ")[0]}`} intro={customer.email} />
      {!customer.email_verified ? <VerifyEmailBanner email={customer.email} /> : null}
      <div className={cn("grid gap-x-8 gap-y-12 md:grid-cols-3", !customer.email_verified && "mt-12 md:mt-16")}>
        {parts.map((part) => (
          <section key={part.title} className={cn(sectionClass, "flex flex-col")}>
            <h2 className={sectionTitleClass}>{part.title}</h2>
            <p className="mt-3 mb-6 text-lg text-ink-soft">{part.text}</p>
            <Button asChild variant="outline" className="mt-auto self-start">
              <Link href={part.link.href}>{part.link.label}</Link>
            </Button>
          </section>
        ))}
      </div>
    </>
  );
}
