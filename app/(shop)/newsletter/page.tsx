import { Suspense } from "react";
import Link from "next/link";
import { Statement } from "@/components/layout/statement";
import { Button } from "@/components/ui/button";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = privatePageMetadata("Newsletter", "/newsletter");

/** Where the newsletter's confirmation link ends: whether it worked. */
export default function NewsletterPage({ searchParams }: PageProps<"/newsletter">) {
  return (
    <Suspense fallback={<div className="band min-h-[calc(100svh-var(--header-h))]" />}>
      <Result searchParams={searchParams} />
    </Suspense>
  );
}

async function Result({ searchParams }: Pick<PageProps<"/newsletter">, "searchParams">) {
  const confirmed = (await searchParams).status === "confirmed";
  return (
    <Statement
      title={confirmed ? "You are subscribed" : "This link did not work"}
      text={
        confirmed
          ? "Thank you! You will hear from us about new arrivals, sales and offers. Every newsletter has a link to unsubscribe."
          : "The link is not complete, or the address was unsubscribed since. You can sign up again at the bottom of any page."
      }
    >
      <Button asChild variant="pop" size="lg">
        <Link href="/">Continue shopping</Link>
      </Button>
    </Statement>
  );
}
