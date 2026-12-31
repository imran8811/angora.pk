import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/layout/container";
import { ProductBrowser } from "@/components/shop/product-browser";
import { ShopLinks } from "@/components/shop/shop-links";
import { getProducts } from "@/lib/catalog";

export const metadata: Metadata = { title: "Search", robots: { index: false, follow: true } };

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <Container className="pt-10 pb-20 md:pt-20 md:pb-28">
      <h1 className="sr-only">Search</h1>
      <Suspense fallback={<SearchForm query="" />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}

async function Results({ searchParams }: Pick<PageProps<"/search">, "searchParams">) {
  const value = (await searchParams).q;
  const query = (Array.isArray(value) ? value[0] : value)?.trim().slice(0, 80) ?? "";
  const products = query ? await getProducts({ q: query }) : [];

  return (
    <>
      <SearchForm query={query} />
      {!query ? (
        <ShopLinks />
      ) : products.length > 0 ? (
        <div className="mt-8 md:mt-14">
          <ProductBrowser products={products} />
        </div>
      ) : (
        <div className="mt-8 md:mt-14">
          <p className="max-w-[52ch] text-lg">Nothing found for “{query}”. Try another word, such as a colour or “jeans”, or look through a department.</p>
          <ShopLinks />
        </div>
      )}
    </>
  );
}

/** The search itself is the page's headline: one large field. */
function SearchForm({ query }: { query: string }) {
  return (
    <form action="/search" role="search" className="flex items-end gap-4 border-b-2 border-ink focus-within:border-key">
      <input
        name="q"
        type="search"
        defaultValue={query}
        placeholder="Search"
        aria-label="Search products, colours or categories"
        enterKeyHint="search"
        className="type-wide w-full min-w-0 bg-transparent py-2 text-[clamp(2.75rem,8vw,8rem)] leading-tight! outline-none placeholder:text-edge [&::-webkit-search-cancel-button]:hidden"
      />
      <button type="submit" aria-label="Search" className="mb-3 grid size-12 shrink-0 place-items-center bg-key text-on-key transition-colors hover:bg-ink md:mb-6 md:size-16">
        <ArrowRight aria-hidden className="size-6 md:size-8" strokeWidth={1.75} />
      </button>
    </form>
  );
}
