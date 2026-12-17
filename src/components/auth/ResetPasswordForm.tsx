"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { createSupabaseAuthBrowserClient } from "@/lib/supabase/auth-browser";

const MIN_PASSWORD_LENGTH = 12;

export function ResetPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [sessionState, setSessionState] = useState<
    "checking" | "ready" | "missing"
  >("checking");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const pendingRef = useRef(false);

  useEffect(() => {
    let active = true;
    let recovered = false;
    const supabase = createSupabaseAuthBrowserClient();

    const searchParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(
      window.location.hash.startsWith("#")
        ? window.location.hash.slice(1)
        : window.location.hash,
    );

    const hasErrorParam =
      searchParams.has("error") ||
      searchParams.has("error_code") ||
      hashParams.has("error") ||
      hashParams.has("error_code");

    const hasRecoveryCallbackParam =
      searchParams.has("code") ||
      searchParams.get("type") === "recovery" ||
      hashParams.get("type") === "recovery" ||
      hashParams.has("access_token");

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "PASSWORD_RECOVERY" && session?.user) {
        recovered = true;
        setSessionState("ready");
      }
    });

    const timeoutMs = hasErrorParam
      ? 0
      : hasRecoveryCallbackParam
        ? 5000
        : 250;

    const timer = window.setTimeout(() => {
      if (!active || recovered) return;
      setSessionState("missing");
    }, timeoutMs);

    return () => {
      active = false;
      window.clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (pendingRef.current || isSubmitting || sessionState !== "ready") {
      return;
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      setErrorMessage(
        `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`,
      );
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    pendingRef.current = true;
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const supabase = createSupabaseAuthBrowserClient();
      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) {
        setErrorMessage(
          "Unable to update password. Please request a new reset link.",
        );
        return;
      }

      setSuccessMessage("Password updated. Redirecting to sign in...");
      await supabase.auth.signOut();
      router.replace("/admin/login");
      router.refresh();
    } catch {
      setErrorMessage(
        "Unable to update password. Please request a new reset link.",
      );
    } finally {
      pendingRef.current = false;
      setIsSubmitting(false);
    }
  }

  if (sessionState === "checking") {
    return (
      <p className="mt-6 text-sm text-muted">Verifying recovery session...</p>
    );
  }

  if (sessionState === "missing") {
    return (
      <div className="mt-6 space-y-4">
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          This password reset link is missing, invalid, or has expired.
        </div>

        <Link
          href="/admin/forgot-password"
          className="inline-flex w-full items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Request a new reset link
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="rounded-lg border border-accent-border bg-accent px-4 py-3 text-sm font-medium text-primary"
        >
          {successMessage}
        </div>
      )}

      <div>
        <label
          htmlFor="new-password"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          New password
        </label>
        <input
          id="new-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={MIN_PASSWORD_LENGTH}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15"
        />
        <p className="mt-1.5 text-xs text-muted">
          Minimum {MIN_PASSWORD_LENGTH} characters.
        </p>
      </div>

      <div>
        <label
          htmlFor="confirm-password"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          Confirm new password
        </label>
        <input
          id="confirm-password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          minLength={MIN_PASSWORD_LENGTH}
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting || Boolean(successMessage)}
        className="inline-flex w-full items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Updating password..." : "Update password"}
      </button>
    </form>
  );
}
