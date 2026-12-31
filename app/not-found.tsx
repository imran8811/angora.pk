import Link from "next/link";
import { LogoMark } from "@/components/brand/logo";
import { Statement } from "@/components/layout/statement";
import { Button } from "@/components/ui/button";

/** Any other address that is not a page. The shop's own missing pages (app/(shop)/not-found.tsx) keep its menu. */
export default function NotFound() {
  return (
    <main className="relative flex-1">
      <Link href="/" aria-label="Angora, home" className="absolute top-6 left-(--gutter) text-(--shop-band-pop)">
        <LogoMark className="h-auto w-(--logo-w)" />
      </Link>
      <Statement title="Page not found" text="This page does not exist." className="min-h-svh border-b-0">
        <Button asChild variant="pop" size="lg">
          <Link href="/">Go to the shop</Link>
        </Button>
      </Statement>
    </main>
  );
}
