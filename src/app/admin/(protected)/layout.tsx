import Link from "next/link";
import type { ReactNode } from "react";
import { AdminSignOutButton } from "@/components/auth/AdminSignOutButton";
import { requireAdmin } from "@/lib/auth/require-admin";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const auth = await requireAdmin("/admin");

  if (!auth.authorized) {
    return (
      <section className="mx-auto flex max-w-lg flex-col items-center px-6 py-20 text-center">
        <div className="w-full rounded-2xl border border-border bg-surface p-8 shadow-sm">
          <span className="inline-flex rounded-full border border-red-200 bg-red-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-red-800">
            Access Denied
          </span>

          <h1 className="mt-5 text-2xl font-bold tracking-tight text-foreground">
            Administrator access required
          </h1>

          <p className="mt-3 text-sm leading-6 text-muted">
            Your account is signed in, but it does not have administrator
            permissions for Project_R.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <AdminSignOutButton />
            <Link
              href="/"
              className="inline-flex items-center rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface px-6 py-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Admin Workspace
          </p>
          <p className="mt-0.5 text-sm text-muted">
            Signed in as{" "}
            <span className="font-medium text-foreground">
              {auth.user.email ?? "Administrator"}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="text-xs font-medium text-muted transition hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            View public site
          </Link>
          <AdminSignOutButton />
        </div>
      </div>

      {children}
    </div>
  );
}
