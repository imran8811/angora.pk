import Link from "next/link";
import { Statement } from "@/components/layout/statement";
import { Button } from "@/components/ui/button";

/** An address in the shop that is not a page, or a product the shop no longer shows: with the shop's menu and footer. */
export default function NotFound() {
  return (
    <Statement title="Page not found" text="This page does not exist, or the product is no longer in the shop.">
      <Button asChild variant="pop" size="lg">
        <Link href="/">Go to the shop</Link>
      </Button>
    </Statement>
  );
}
