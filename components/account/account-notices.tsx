"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { resendVerification } from "@/lib/account/actions/auth";
import type { FormState } from "@/lib/form-state";
import { useSearchParam } from "@/lib/use-search-param";

/** One-off messages after a redirect (?welcome=1, ?verified=1 …), read after hydration. */
export function AccountNotice() {
  const welcome = useSearchParam("welcome");
  const verified = useSearchParam("verified");
  const verify = useSearchParam("verify");
  const password = useSearchParam("password");

  const text = welcome
    ? "Welcome to Angora! Your account is ready. Please confirm your email address with the link we just sent."
    : verified
      ? "Thank you, your email address is confirmed."
      : password === "reset"
        ? "Your new password is saved, and you are logged in."
        : null;

  if (verify === "failed") {
    return (
      <p role="status" className="mb-8 bg-pop px-5 py-4 text-on-pop">
        That confirmation link is no longer valid. Use the button below to get a new one.
      </p>
    );
  }
  if (!text) return null;
  return (
    <p role="status" className="mb-8 flex items-start gap-2.5 bg-tile px-5 py-4 text-good">
      <CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0" />
      {text}
    </p>
  );
}

/**
 * Shown until the customer confirms their email address, so order emails reach them. The link is usually opened in
 * another tab or on a phone, so whenever the customer comes back to this tab the page asks the server again: the
 * banner then disappears without a reload.
 */
export function VerifyEmailBanner({ email }: { email: string }) {
  const router = useRouter();
  const [result, setResult] = useState<FormState | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    let last = 0;
    const recheck = () => {
      // Focus and visibility often fire together: one check is enough.
      if (document.visibilityState !== "visible" || Date.now() - last < 2000) return;
      last = Date.now();
      router.refresh();
    };
    window.addEventListener("focus", recheck);
    document.addEventListener("visibilitychange", recheck);
    return () => {
      window.removeEventListener("focus", recheck);
      document.removeEventListener("visibilitychange", recheck);
    };
  }, [router]);

  return (
    <div className="flex flex-col gap-4 bg-pop p-5 text-on-pop sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="min-w-0">
        <p className="text-lg font-medium">Please confirm your email address</p>
        <p className="mt-1 break-words">
          We sent a link to <strong className="font-medium">{email}</strong>, so that your order updates reach you.
        </p>
        {result?.message ? (
          <p role="status" className="mt-2 font-medium">
            {result.message}
          </p>
        ) : null}
      </div>
      <Button type="button" disabled={pending} onClick={() => startTransition(async () => setResult(await resendVerification()))}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Send a new link
      </Button>
    </div>
  );
}
