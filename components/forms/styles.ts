/*
 * Class names for the public site's forms, shared by server and client components.
 * Kept out of "use client" modules: a server component importing a plain value from a
 * client module gets a client reference instead of the string.
 */

export const fieldClass =
  "h-12 w-full min-w-0 border border-edge bg-paper px-3.5 text-base text-ink outline-none transition-colors placeholder:text-ink-soft focus-visible:border-ink focus-visible:ring-1 focus-visible:ring-ink disabled:opacity-60 aria-invalid:border-bad aria-invalid:ring-1 aria-invalid:ring-bad";

/** A part of a page under a line, with its heading in large letters. */
export const sectionClass = "border-t border-ink pt-5 md:pt-6";
export const sectionTitleClass = "type-wide text-2xl md:text-3xl";

/** The block that stands apart on a page, such as the totals of an order. */
export const blockClass = "bg-tile p-5 sm:p-7";
