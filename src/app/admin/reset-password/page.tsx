import type { Metadata } from "next";
import Link from "next/link";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset Password",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ResetPasswordPage() {
  return (
    <section className="mx-auto flex max-w-md flex-col px-6 py-16 sm:py-24">
      <div className="rounded-2xl border border-border bg-surface p-7 shadow-sm sm:p-8">
        <span className="inline-flex rounded-full border border-accent-border bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
          Password Recovery
        </span>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground">
          Set a new password
        </h1>

        <p className="mt-2 text-sm leading-6 text-muted">
          Choose a strong password of at least 12 characters for your
          administrator account.
        </p>

        <ResetPasswordForm />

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
