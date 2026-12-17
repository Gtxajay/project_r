import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot Password",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ForgotPasswordPage() {
  return (
    <section className="mx-auto flex max-w-md flex-col px-6 py-16 sm:py-24">
      <div className="rounded-2xl border border-border bg-surface p-7 shadow-sm sm:p-8">
        <span className="inline-flex rounded-full border border-accent-border bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
          Password Recovery
        </span>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground">
          Reset admin password
        </h1>

        <p className="mt-2 text-sm leading-6 text-muted">
          Enter your administrator email address to receive a password reset
          link.
        </p>

        <ForgotPasswordForm />

        <div className="mt-6 border-t border-border pt-4 text-center text-xs text-muted">
          <Link
            href="/admin/login"
            className="font-medium text-primary transition hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            ← Back to Sign in
          </Link>
        </div>
      </div>
    </section>
  );
}
