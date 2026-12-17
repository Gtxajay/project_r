"use client";

import { useRef, useState, type FormEvent } from "react";
import { createSupabaseAuthBrowserClient } from "@/lib/supabase/auth-browser";

const GENERIC_SENT_MESSAGE = "If that email exists, a reset link was sent";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const pendingRef = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (pendingRef.current || isSubmitting) {
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setValidationError("Please enter your email address.");
      setStatusMessage(null);
      return;
    }

    pendingRef.current = true;
    setIsSubmitting(true);
    setValidationError(null);
    setStatusMessage(null);

    try {
      const supabase = createSupabaseAuthBrowserClient();
      const redirectTo = `${window.location.origin}/admin/reset-password`;

      await supabase.auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo,
      });
    } catch {
      // Intentionally swallow errors to avoid account enumeration.
    } finally {
      setStatusMessage(GENERIC_SENT_MESSAGE);
      pendingRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
      {validationError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          {validationError}
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          className="rounded-lg border border-accent-border bg-accent px-4 py-3 text-sm font-medium text-primary"
        >
          {statusMessage}
        </div>
      )}

      <div>
        <label
          htmlFor="forgot-email"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          Email
        </label>
        <input
          id="forgot-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="xzy@gmail.com"
          className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15"
        />
      </div>


      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-full items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Sending link..." : "Send reset link"}
      </button>
    </form>
  );
}
