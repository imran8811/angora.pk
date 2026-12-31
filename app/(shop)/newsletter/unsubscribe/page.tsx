import { Suspense } from "react";
import { Statement } from "@/components/layout/statement";
import { UnsubscribeButton } from "@/components/layout/unsubscribe-button";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = privatePageMetadata("Unsubscribe", "/newsletter/unsubscribe");

/** The unsubscribe link of every newsletter: a button confirms it (mail scanners only open links). */
export default function UnsubscribePage({ searchParams }: PageProps<"/newsletter/unsubscribe">) {
  return (
    <Statement title="Unsubscribe from our newsletter?" text="You will no longer receive news about new arrivals, sales and offers. Emails about your orders still reach you.">
      <Suspense fallback={<div className="h-13" />}>
        <Unsubscribe searchParams={searchParams} />
      </Suspense>
    </Statement>
  );
}

async function Unsubscribe({ searchParams }: Pick<PageProps<"/newsletter/unsubscribe">, "searchParams">) {
  const token = (await searchParams).token;
  return <UnsubscribeButton token={typeof token === "string" ? token : ""} />;
}
