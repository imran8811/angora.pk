"use client";

import { ActionForm, FormMessage, SubmitButton, useActionForm } from "@/components/forms/action-form";
import { subscribeNewsletter } from "@/lib/account/actions/newsletter";

/** The footer's newsletter sign-up (a confirmation email follows). */
export function NewsletterForm() {
  return (
    <ActionForm action={subscribeNewsletter} className="grid gap-3">
      <EmailRow />
      <FormMessage className="rounded-none bg-on-band/10 text-on-band" />
    </ActionForm>
  );
}

function EmailRow() {
  const { state } = useActionForm();
  const error = state.fields?.email;
  return (
    <>
      <label htmlFor="newsletter-email" className="sr-only">
        Your email
      </label>
      <div className="flex">
        <input
          id="newsletter-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="Your email"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "newsletter-email-error" : undefined}
          className="h-13 w-full min-w-0 border border-r-0 border-on-band/40 bg-transparent px-4 text-base outline-none placeholder:text-on-band-soft focus-visible:border-on-band focus-visible:ring-1 focus-visible:ring-on-band focus-visible:ring-inset aria-invalid:border-on-band"
        />
        <SubmitButton variant="pop" size="lg" className="shrink-0">
          Subscribe
        </SubmitButton>
      </div>
      {error ? (
        <p id="newsletter-email-error" className="text-sm font-medium">
          {error}
        </p>
      ) : null}
    </>
  );
}
