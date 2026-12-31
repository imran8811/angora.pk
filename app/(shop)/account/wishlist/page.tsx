import { ProductTile } from "@/components/shop/product-tile";
import { ShopLinks } from "@/components/shop/shop-links";
import { AccountTitle } from "@/components/account/account-title";
import { customerApi, requireCustomer } from "@/lib/account/session";
import { privatePageMetadata } from "@/lib/seo";
import type { ProductCard } from "@/lib/shop";

export const metadata = privatePageMetadata("Your wishlist", "/account/wishlist");

/** The products the customer saved (owner decision 2026-12-02: accounts only), the latest first. */
export default async function WishlistPage() {
  await requireCustomer();
  const { items, slugs } = await customerApi<{ items: ProductCard[]; slugs: string[] }>("/v1/account/wishlist");
  const gone = slugs.length - items.length;

  if (items.length === 0) {
    return (
      <>
        <AccountTitle title="Wishlist" intro={gone > 0 ? "The products you saved are no longer in the shop." : "Nothing saved yet. Tap the heart on a product to keep it here."} />
        <ShopLinks className="mt-0" />
      </>
    );
  }
  return (
    <>
      <AccountTitle title="Wishlist" intro="Products you saved with the heart. Tap it again to remove one." />
      <ul className="grid grid-cols-2 gap-x-2 gap-y-8 md:grid-cols-3 md:gap-x-3 md:gap-y-10 lg:grid-cols-4">
        {items.map((product) => (
          <li key={product.slug} className="min-w-0">
            <ProductTile product={product} sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw" />
          </li>
        ))}
      </ul>
      {gone > 0 ? (
        <p className="mt-8 text-ink-soft">
          {gone} saved {gone === 1 ? "product is" : "products are"} no longer in the shop.
        </p>
      ) : null}
    </>
  );
}
