"use client";

import { useEffect, useRef } from "react";

/**
 * Tells the header when the first screen has scrolled away (html[data-past-hero], see globals.css). Leaving the page
 * counts as past it: the router can keep the home page hidden in the document, where CSS alone would still find it.
 */
export function HeroEdge() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const header = parseFloat(getComputedStyle(root).getPropertyValue("--header-h")) * parseFloat(getComputedStyle(root).fontSize);
    const observer = new IntersectionObserver(([entry]) => root.toggleAttribute("data-past-hero", !entry.isIntersecting), { rootMargin: `-${Math.round(header)}px 0px 0px 0px` });
    observer.observe(ref.current!);
    return () => {
      observer.disconnect();
      root.setAttribute("data-past-hero", "");
    };
  }, []);

  return <span ref={ref} aria-hidden className="pointer-events-none absolute inset-0" />;
}
