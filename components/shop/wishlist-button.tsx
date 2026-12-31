"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Heart, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { toggleWishlist } from "@/lib/account/actions/wishlist";
import { setWishlist, useWishlist } from "@/lib/account/wishlist-store";
import { useUiState } from "@/lib/account/use-ui-state";
import { rupees, trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

/**
 * The heart that saves a product to the wishlist (accounts only: guests go to the login page first, and come back).
 * White inside a thin black line, so that it shows on light and dark photos; in the key colour inside a white line once saved.
 */
export function WishlistButton({ slug, name, price, className }: { slug: string; name: string; price: number; className?: string }) {
  const { signedIn } = useUiState();
  const saved = useWishlist(signedIn);
  const isSaved = saved?.has(slug) ?? false;
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const toLogin = () => router.push(`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);

  return (
    <button
      type="button"
      aria-pressed={isSaved}
      aria-label={isSaved ? `Remove ${name} from your wishlist` : `Save ${name} to your wishlist`}
      title={isSaved ? "Saved to your wishlist" : "Save to your wishlist"}
      disabled={pending}
      onClick={() => {
        if (!signedIn) {
          toLogin();
          return;
        }
        startTransition(async () => {
          const result = await toggleWishlist(slug, !isSaved);
          if (result.ok) {
            setWishlist(result.slugs);
            if (!isSaved) {
              trackEvent("add_to_wishlist", { currency: "PKR", value: rupees(price), items: [{ item_id: slug, item_name: name, price: rupees(price) }] });
              toast.success("Saved to your wishlist.", { action: { label: "View", onClick: () => router.push("/account/wishlist") } });
            }
          } else if (result.signedOut) {
            toLogin();
          } else {
            toast.error(result.message);
          }
        });
      }}
      className={cn("grid size-11 place-items-center disabled:opacity-70", className)}
    >
      {pending ? <LoaderCircle className="size-4 animate-spin rounded-full bg-white text-black" /> : <Heart strokeWidth={1.5} className={cn("size-5", isSaved ? "fill-key text-white" : "fill-white/70 text-black")} />}
    </button>
  );
}
