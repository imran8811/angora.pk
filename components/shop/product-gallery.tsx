"use client";

import { useState } from "react";
import Image from "next/image";
import { mediaSrc } from "@/lib/media";
import type { Product } from "@/lib/shop";
import { cn } from "@/lib/utils";

/**
 * The photos of a product's colour, in their true colours: two beside each other on wide screens (an odd last one takes
 * the whole row), one at a time to swipe on phones. A single photo is as high as the screen allows, so the whole piece
 * is in view.
 */
export function ProductGallery({ images }: { images: Product["colors"][number]["images"] }) {
  const [current, setCurrent] = useState(0);
  const single = images.length === 1;

  return (
    <div className="relative min-w-0">
      <ul
        aria-label="Photos"
        tabIndex={single ? undefined : 0}
        onScroll={(event) => setCurrent(Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth))}
        className={cn(
          "flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] lg:grid lg:snap-none lg:gap-1 lg:overflow-visible",
          single ? "lg:mx-auto lg:w-[min(100%,(100svh-var(--header-h)-2rem)*0.75)]" : "lg:grid-cols-2",
        )}
      >
        {images.map((image, index) => {
          const wholeRow = !single && index === images.length - 1 && index % 2 === 0;
          return (
            <li key={image.path} className={cn("relative aspect-[3/4] w-full shrink-0 snap-center bg-tile", wholeRow && "lg:col-span-2")}>
              <Image src={mediaSrc(image.path)} alt={image.alt} fill preload={index === 0} sizes={`(min-width: 1024px) ${single ? 45 : wholeRow ? 60 : 30}vw, 100vw`} className="object-cover" />
            </li>
          );
        })}
      </ul>
      {single ? null : (
        <p aria-hidden className="absolute right-0 bottom-0 bg-paper px-3 py-1.5 text-sm tabular-nums lg:hidden">
          {current + 1} / {images.length}
        </p>
      )}
    </div>
  );
}
