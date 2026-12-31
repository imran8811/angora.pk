import Image from "next/image";
import { BadgeCheck } from "lucide-react";
import { ProductSection } from "@/components/shop/product-details";
import { Stars } from "@/components/shop/stars";
import { mediaSrc } from "@/lib/media";
import type { Product } from "@/lib/shop";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Karachi" });

/** A product's reviews by buyers (owner decision 2026-12-02: buyers only, shown at once), newest first. */
export function ProductReviews({ product }: { product: Product }) {
  const { rating, reviews } = product;

  return (
    <ProductSection id="reviews" title="Reviews">
      {rating ? (
        <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
          <p aria-hidden className="type-wide text-7xl tabular-nums md:text-8xl">
            {rating.average.toFixed(1)}
          </p>
          <div>
            <Stars rating={rating.average} className="[&_svg]:size-5" />
            <p className="mt-1 text-ink-soft">
              out of 5, from {rating.count} {rating.count === 1 ? "review" : "reviews"} by buyers
            </p>
          </div>
        </div>
      ) : (
        <p className="max-w-[60ch] text-lg text-ink-soft">No reviews yet. Bought it? You can review it from your order&apos;s page once it is delivered.</p>
      )}

      {reviews.length > 0 ? (
        <ul className="mt-10 grid gap-x-8 gap-y-10 lg:grid-cols-2">
          {reviews.map((review) => (
            <li key={review.id} className="border-t border-line pt-5">
              <Stars rating={review.rating} />
              {review.title ? <p className="mt-3 text-lg font-medium">{review.title}</p> : null}
              <p className="mt-2 leading-relaxed whitespace-pre-line">{review.body}</p>
              {review.photos.length > 0 ? (
                <ul className="mt-4 flex gap-1" aria-label="Photos">
                  {review.photos.map((photo, index) => (
                    <li key={photo.path}>
                      <a href={mediaSrc(photo.path)} target="_blank" rel="noopener" className="relative block size-24 bg-tile">
                        <Image src={mediaSrc(photo.path)} alt={`Photo ${index + 1} by ${review.author}`} fill sizes="96px" className="object-cover" />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
              <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-ink-soft">
                <span className="font-medium text-ink">{review.author}</span>
                <span className="inline-flex items-center gap-1">
                  <BadgeCheck aria-hidden className="size-4 text-key" /> Verified buyer
                </span>
                <span>{dateFormat.format(new Date(review.created_at))}</span>
                {review.bought ? <span>Bought {review.bought}</span> : null}
              </p>
            </li>
          ))}
        </ul>
      ) : null}
    </ProductSection>
  );
}
