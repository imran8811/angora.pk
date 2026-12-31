"use client";

import { useRef } from "react";
import Link from "next/link";
import { ActionForm, FormMessage, SubmitButton, TextInput } from "@/components/forms/action-form";
import { forgotPassword, login, resetPassword, signup } from "@/lib/account/actions/auth";
import { useHydrated, useSearchParam } from "@/lib/use-search-param";
import { cn } from "@/lib/utils";

const linkClass = "font-medium text-ink underline underline-offset-4 hover:text-key";

/** Messages for links that open the login page (?ended=1 etc.). */
function LoginNotice() {
  const ended = useSearchParam("ended");
  const verified = useSearchParam("verified");
  const verify = useSearchParam("verify");

  const notice = ended
    ? { tone: "info", text: "Your session has ended. Please log in again." }
    : verified
      ? { tone: "success", text: "Thank you, your email address is confirmed. Log in to continue." }
      : verify === "failed"
        ? { tone: "info", text: "That confirmation link is not valid any more. Log in and we can send you a new one." }
        : null;
  if (!notice) return null;

  return (
    <p role="status" className={cn("mb-6 px-4 py-3", notice.tone === "success" ? "bg-tile text-good" : "bg-pop text-on-pop")}>
      {notice.text}
    </p>
  );
}

export function LoginForm() {
  const next = useSearchParam("next") ?? "";
  return (
    <>
      <LoginNotice />
      {/* Keyed by the return path, which is only known after hydration. */}
      <ActionForm key={next} action={login} fullReload className="grid grid-cols-1 gap-5">
        <input type="hidden" name="next" value={next} />
        <TextInput label="Email" name="email" type="email" autoComplete="email" required autoFocus />
        <TextInput
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          hint={
            <Link href="/forgot-password" className={linkClass}>
              Forgot your password?
            </Link>
          }
        />
        <FormMessage />
        <SubmitButton size="lg" pendingLabel="Logging in…">
          Log in
        </SubmitButton>
        <p className="text-ink-soft">
          New here?{" "}
          <Link href={next ? `/signup?next=${encodeURIComponent(next)}` : "/signup"} className={linkClass}>
            Create an account
          </Link>
        </p>
      </ActionForm>
    </>
  );
}

export function SignupForm() {
  const next = useSearchParam("next") ?? "";
  // A guest's order page offers an account with the order's details (?email=…&name=…).
  const email = useSearchParam("email") ?? "";
  const name = useSearchParam("name") ?? "";
  const startedAt = useRef<HTMLInputElement>(null);
  // Record when the visitor starts filling in the form; the server refuses forms sent in under 3 seconds.
  const markStarted = () => {
    if (startedAt.current && !startedAt.current.value) startedAt.current.value = String(Date.now());
  };

  return (
    <ActionForm key={`${next}|${email}|${name}`} action={signup} fullReload onFocus={markStarted} onKeyDown={markStarted} className="relative grid grid-cols-1 gap-5">
      <input type="hidden" name="next" value={next} />
      <input ref={startedAt} type="hidden" name="started_at" defaultValue="" />
      {/* Trap field: hidden from people, filled in by bots */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Fax number
          <input type="text" name="fax_number" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <TextInput label="Your name" name="name" autoComplete="name" required defaultValue={name} />
      <TextInput label="Email" name="email" type="email" autoComplete="email" required defaultValue={email} />
      <TextInput label="Password" name="password" type="password" autoComplete="new-password" required hint="At least 8 characters." />
      <TextInput label="Repeat the password" name="password_confirmation" type="password" autoComplete="new-password" required />
      <FormMessage />
      <SubmitButton size="lg" pendingLabel="Creating your account…">
        Create account
      </SubmitButton>
      <p className="text-sm text-ink-soft">
        By creating an account you agree to our{" "}
        <Link href="/terms" className="underline underline-offset-2 hover:text-ink">
          terms
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="underline underline-offset-2 hover:text-ink">
          privacy policy
        </Link>
        .
      </p>
      <p className="text-ink-soft">
        Already have an account?{" "}
        <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} className={linkClass}>
          Log in
        </Link>
      </p>
    </ActionForm>
  );
}

export function ForgotPasswordForm() {
  return (
    <ActionForm action={forgotPassword} className="grid grid-cols-1 gap-5">
      <TextInput label="Email" name="email" type="email" autoComplete="email" required autoFocus hint="The address you use to log in." />
      <FormMessage />
      <SubmitButton size="lg" pendingLabel="Sending…">
        Email me a link
      </SubmitButton>
      <p className="text-ink-soft">
        Remembered it?{" "}
        <Link href="/login" className={linkClass}>
          Log in
        </Link>
      </p>
    </ActionForm>
  );
}

export function ResetPasswordForm() {
  const token = useSearchParam("token");
  const hydrated = useHydrated();
  if (!hydrated) return <div className="h-56" aria-hidden />;
  if (token === null) {
    return (
      <p className="text-lg text-ink-soft">
        This page opens from the link in our email. Need a new link?{" "}
        <Link href="/forgot-password" className={linkClass}>
          Ask for one here
        </Link>
        .
      </p>
    );
  }

  return (
    <ActionForm action={resetPassword} fullReload className="grid grid-cols-1 gap-5">
      <input type="hidden" name="token" value={token} />
      <TextInput label="New password" name="password" type="password" autoComplete="new-password" required autoFocus hint="At least 8 characters." />
      <TextInput label="Repeat the new password" name="password_confirmation" type="password" autoComplete="new-password" required />
      <FormMessage />
      <SubmitButton size="lg" pendingLabel="Saving…">
        Save and log in
      </SubmitButton>
    </ActionForm>
  );
}
