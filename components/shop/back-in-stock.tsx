"use client";

import { useState, useTransition } from "react";
import { CircleCheck, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/forms/styles";
import { requestStockAlert } from "@/lib/account/actions/stock-alerts";
import { cn } from "@/lib/utils";

/** For a sold-out size: leave an email address, and get one email when it is back in stock. */
export function BackInStock({ product, color, colorName, size }: { product: string; color: string; colorName: string; size: string }) {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (done) {
    return (
      <p role="status" className="mt-3 flex items-start gap-2 text-good">
        <CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0" /> We will email {email} once {colorName} in size {size} is back in stock.
      </p>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(async () => {
          const result = await requestStockAlert(product, color, size, email);
          if (result.ok) setDone(true);
          else setError(result.message);
        });
      }}
      className="mt-3 grid gap-3 bg-tile p-4"
    >
      <label htmlFor="stock-alert-email" className="font-medium">
        {colorName} in size {size} is sold out. Email me when it is back:
      </label>
      <div className="flex">
        <input
          id="stock-alert-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setError(null);
          }}
          placeholder="Your email"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "stock-alert-error" : undefined}
          className={cn(fieldClass, "flex-1 border-r-0")}
        />
        <Button type="submit" className="h-12" disabled={pending || email.trim() === ""}>
          {pending ? <LoaderCircle className="animate-spin" /> : null} Notify me
        </Button>
      </div>
      {error ? (
        <p id="stock-alert-error" className="text-[15px] text-bad">
          {error}
        </p>
      ) : null}
    </form>
  );
}
