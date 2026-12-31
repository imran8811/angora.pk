import { Suspense } from "react";
import { AccountNav, AccountNavFallback } from "@/components/account/account-nav";
import { Container } from "@/components/layout/container";

/**
 * The customer account: a tab bar above each page. Data is loaded by the pages, never here. The tabs mark the current
 * page from the URL, so they stream in behind a static fallback.
 */
export default function AccountLayout({ children }: LayoutProps<"/account">) {
  return (
    <>
      <div className="border-b border-line px-(--gutter)">
        <Suspense fallback={<AccountNavFallback />}>
          <AccountNav />
        </Suspense>
      </div>
      <Container className="pt-8 pb-20 md:pt-14 md:pb-28">{children}</Container>
    </>
  );
}
