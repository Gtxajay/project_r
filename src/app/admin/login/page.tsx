import type { Metadata } from "next";
import Link from "next/link";
import { AdminLoginForm } from "@/components/auth/AdminLoginForm";
import { getSafeAdminRedirect } from "@/lib/auth/safe-redirect";

export const metadata: Metadata = {
  title: "Admin Sign In",
  robots: {
    index: false,
    follow: false,
  },
};

interface AdminLoginPageProps {
  searchParams: Promise<{ next?: string | string[] }>;
}

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const resolvedSearchParams = await searchParams;
  const safePath = getSafeAdminRedirect(resolvedSearchParams.next);

  return (
    <section className="mx-auto flex max-w-md flex-col px-6 py-16 sm:py-24">
      <div className="rounded-2xl border border-border bg-surface p-7 shadow-sm sm:p-8">
        <span className="inline-flex rounded-full border border-accent-border bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
          Admin Access
        </span>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground">
          Sign in to Project_R
        </h1>

        <p className="mt-2 text-sm leading-6 text-muted">
          Use your administrator email and password to continue.
        </p>

        <AdminLoginForm redirectTo={safePath} />

        <div className="mt-6 border-t border-border pt-4 text-center text-xs text-muted">
          <Link
            href="/"
            className="font-medium text-primary transition hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </section>
  );
}
