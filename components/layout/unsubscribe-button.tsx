"use client";

import { useState, useTransition } from "react";
import { CircleCheck, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { unsubscribeNewsletter } from "@/lib/account/actions/newsletter";
import type { FormState } from "@/lib/form-state";

export function UnsubscribeButton({ token }: { token: string }) {
  const [result, setResult] = useState<FormState | null>(null);
  const [pending, startTransition] = useTransition();

  if (result?.status === "success") {
    return (
      <p role="status" className="flex items-center gap-2.5 text-lg font-medium">
        <CircleCheck aria-hidden className="size-6" /> {result.message}
      </p>
    );
  }
  return (
    <div className="grid justify-items-start gap-3">
      <Button type="button" variant="pop" size="lg" disabled={pending || token === ""} onClick={() => startTransition(async () => setResult(await unsubscribeNewsletter(token)))}>
        {pending ? <LoaderCircle className="animate-spin" /> : null} Unsubscribe
      </Button>
      {result?.message ? (
        <p role="alert" className="font-medium">
          {result.message}
        </p>
      ) : token === "" ? (
        <p className="text-on-band-soft">This link is not complete.</p>
      ) : null}
    </div>
  );
}
