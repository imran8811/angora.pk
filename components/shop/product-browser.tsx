"use client";

import { useState, useSyncExternalStore } from "react";
import { SlidersHorizontalIcon, XIcon } from "lucide-react";
import { ProductTile } from "@/components/shop/product-tile";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { compareSizes, SORTS, type ProductCard, type ShopSort } from "@/lib/shop";
import { cn } from "@/lib/utils";

type Filters = { sizes: string[]; fits: string[]; sale: boolean; sort: ShopSort };

const noSubscription = () => () => {};

/** The filters in the address (?size=30,32&fit=Slim&sale=1&sort=price-asc), read after hydration so the page stays static. */
function useAddressFilters(): Filters | null {
  const search = useSyncExternalStore(noSubscription, () => window.location.search, () => null);
  if (search === null) return null;
  const params = new URLSearchParams(search);
  const list = (name: string) => (params.get(name) ?? "").split(",").filter(Boolean);
  const sort = SORTS.find((option) => option.value === params.get("sort"))?.value ?? "newest";
  return { sizes: list("size"), fits: list("fit"), sale: params.get("sale") === "1", sort };
}

function writeAddress(filters: Filters) {
  const url = new URL(window.location.href);
  for (const [name, value] of [
    ["size", filters.sizes.join(",")],
    ["fit", filters.fits.join(",")],
    ["sale", filters.sale ? "1" : ""],
    ["sort", filters.sort === "newest" ? "" : filters.sort],
  ]) {
    if (value) url.searchParams.set(name, value);
    else url.searchParams.delete(name);
  }
  window.history.replaceState(window.history.state, "", url);
}

/**
 * Products with filters by size (in stock), fit and sale, and a sort. Everything happens in the browser: the page itself
 * is static. Sold-out products come last. On phones the filters open as a panel, so the products come first.
 */
export function ProductBrowser({ products }: { products: ProductCard[] }) {
  const fromAddress = useAddressFilters();
  const [chosen, setChosen] = useState<Filters | null>(null);
  const filters = chosen ?? fromAddress ?? { sizes: [], fits: [], sale: false, sort: "newest" };
  const anyOnSale = products.some((product) => product.was_paisa !== null);

  const sizes = [...new Set(products.flatMap((product) => product.sizes))].sort(compareSizes);
  const fits = [...new Set(products.map((product) => product.fit).filter((fit): fit is string => Boolean(fit)))].sort();

  const update = (changes: Partial<Filters>) => {
    const next = { ...filters, ...changes };
    setChosen(next);
    writeAddress(next);
  };
  const toggle = (list: string[], value: string) => (list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);

  const shown = products
    .filter((product) => filters.sizes.length === 0 || filters.sizes.some((size) => product.sizes_in_stock.includes(size)))
    .filter((product) => filters.fits.length === 0 || (product.fit !== null && filters.fits.includes(product.fit)))
    .filter((product) => !filters.sale || product.was_paisa !== null)
    .map((product, index) => ({ product, index }))
    .sort(
      (a, b) =>
        Number(a.product.sold_out) - Number(b.product.sold_out) ||
        (filters.sort === "price-asc" ? a.product.price_paisa - b.product.price_paisa : filters.sort === "price-desc" ? b.product.price_paisa - a.product.price_paisa : 0) ||
        a.index - b.index,
    )
    .map(({ product }) => product);
  const chosenCount = filters.sizes.length + filters.fits.length + (filters.sale ? 1 : 0);
  const clear = () => update({ sizes: [], fits: [], sale: false });
  const count = `${shown.length} product${shown.length === 1 ? "" : "s"}`;

  const groups = [
    sizes.length > 1 ? (
      <FilterGroup key="size" label="Size" hint="in stock">
        {sizes.map((size) => (
          <Option key={size} active={filters.sizes.includes(size)} onClick={() => update({ sizes: toggle(filters.sizes, size) })}>
            {size}
          </Option>
        ))}
      </FilterGroup>
    ) : null,
    fits.length > 1 ? (
      <FilterGroup key="fit" label="Fit">
        {fits.map((fit) => (
          <Option key={fit} active={filters.fits.includes(fit)} onClick={() => update({ fits: toggle(filters.fits, fit) })}>
            {fit}
          </Option>
        ))}
      </FilterGroup>
    ) : null,
    anyOnSale ? (
      <FilterGroup key="sale" label="Offers">
        <Option active={filters.sale} onClick={() => update({ sale: !filters.sale })}>
          On sale
        </Option>
      </FilterGroup>
    ) : null,
  ].filter((group) => group !== null);

  return (
    <>
      <div className="mt-3 flex items-center justify-between gap-x-8 border-y border-line py-1.5 md:mt-5 md:py-3">
        {groups.length > 0 ? (
          <>
            <Sheet>
              <SheetTrigger className="-ml-1 flex min-h-11 items-center gap-2 px-1 font-medium md:hidden">
                <SlidersHorizontalIcon aria-hidden className="size-4.5" strokeWidth={1.75} /> Filter{chosenCount > 0 ? ` (${chosenCount})` : ""}
              </SheetTrigger>
              <SheetContent side="bottom" showCloseButton={false} className="max-h-[88svh] gap-0 border-0 text-base">
                <div className="flex items-center justify-between px-(--gutter) pt-3">
                  <SheetTitle className="type-wide text-2xl">Filter</SheetTitle>
                  <SheetClose aria-label="Close" className="-mr-2.5 grid size-11 place-items-center">
                    <XIcon aria-hidden className="size-6" strokeWidth={1.75} />
                  </SheetClose>
                </div>
                <SheetDescription className="sr-only">The products behind this panel change as you choose.</SheetDescription>
                <div className="grid gap-7 overflow-y-auto px-(--gutter) py-6">{groups}</div>
                <div className="flex gap-2 border-t border-line p-(--gutter)">
                  {chosenCount > 0 ? (
                    <Button variant="outline" size="lg" onClick={clear}>
                      Clear
                    </Button>
                  ) : null}
                  <SheetClose asChild>
                    <Button size="lg" className="flex-1">
                      Show {count}
                    </Button>
                  </SheetClose>
                </div>
              </SheetContent>
            </Sheet>
            <div className="hidden flex-wrap items-center gap-x-8 gap-y-3 md:flex">
              {groups}
              {chosenCount > 0 ? (
                <button type="button" onClick={clear} className="font-medium underline underline-offset-4 hover:text-key">
                  Clear
                </button>
              ) : null}
            </div>
          </>
        ) : null}
        <div className="ml-auto flex shrink-0 items-center gap-x-4 self-start">
          <p aria-live="polite" className="text-[15px] text-ink-soft tabular-nums">
            {count}
          </p>
          <select
            aria-label="Sort"
            value={filters.sort}
            onChange={(event) => update({ sort: event.target.value as ShopSort })}
            className="select-arrow field-sizing-content h-11 max-w-[11rem] bg-[position:right_0.25rem_center] pr-6 pl-1 text-base font-medium md:h-9 md:text-[15px]"
          >
            {SORTS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {shown.length > 0 ? (
        <ul className="mt-4 grid grid-cols-2 gap-x-2 gap-y-8 md:mt-6 md:grid-cols-3 md:gap-x-3 md:gap-y-10 lg:grid-cols-4">
          {shown.map((product, index) => (
            <li key={product.slug} className="min-w-0">
              <ProductTile product={product} preload={index < 2} sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw" />
            </li>
          ))}
        </ul>
      ) : (
        <div className="py-16 md:py-24">
          <p className="type-wide max-w-[18ch] text-3xl md:text-5xl">No products match these filters.</p>
          <Button variant="outline" size="lg" className="mt-6" onClick={clear}>
            Clear the filters
          </Button>
        </div>
      )}
    </>
  );
}

/** A filter with its choices: beside its name on wide screens, under it in the panel on phones. */
function FilterGroup({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={hint ? `${label} (${hint})` : label} className="grid gap-3 md:flex md:items-center">
      <span className="font-medium md:text-[15px]">
        {label}
        {hint ? <span className="font-normal text-ink-soft md:hidden"> {hint}</span> : null}
      </span>
      <div className="flex flex-wrap gap-1">{children}</div>
    </div>
  );
}

function Option({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn("h-11 min-w-12 border px-3 text-[15px] tabular-nums transition-colors md:h-9 md:min-w-10 md:px-2.5", active ? "border-key bg-key text-on-key" : "border-edge hover:border-ink")}
    >
      {children}
    </button>
  );
}
