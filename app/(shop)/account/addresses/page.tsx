import { AccountTitle } from "@/components/account/account-title";
import { AddressBook } from "@/components/account/address-book";
import { customerApi, requireCustomer } from "@/lib/account/session";
import type { Address } from "@/lib/account/types";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = privatePageMetadata("Your addresses", "/account/addresses");

export default async function AddressesPage() {
  await requireCustomer();
  const addresses = await customerApi<Address[]>("/v1/account/addresses");

  return (
    <>
      <AccountTitle title="Addresses" intro="Where we deliver your orders. The default one is chosen first at checkout." />
      {/* Keyed by the addresses, so the list is fresh after a change. */}
      <AddressBook key={JSON.stringify(addresses)} addresses={addresses} />
    </>
  );
}
