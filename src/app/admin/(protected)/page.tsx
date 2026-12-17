import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/require-admin";
import { getPublishedSubjects } from "@/lib/subjects/queries";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const auth = await requireAdmin("/admin");

  if (!auth.authorized) {
    return null;
  }

  const publishedSubjects = await getPublishedSubjects();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Admin Dashboard
        </h1>
        <p className="mt-2 text-sm text-muted">
          Manage published academic subjects, units, and verified study
          materials for Project_R.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <article className="rounded-xl border border-border bg-surface p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Published Subjects
          </p>
          <p className="mt-2 text-3xl font-bold text-foreground">
            {publishedSubjects.length}
          </p>
          <p className="mt-1.5 text-xs text-muted">
            Currently visible on the public homepage.
          </p>
        </article>

        <article className="rounded-xl border border-border bg-surface p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Access Verification
          </p>
          <p className="mt-2 text-lg font-bold text-foreground">
            Verified Admin
          </p>
          <p className="mt-1.5 text-xs text-muted">
            Checked server-side via auth.getUser() and is_admin().
          </p>
        </article>

        <article className="rounded-xl border border-border bg-surface p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Subjects
          </p>
          <p className="mt-2 text-lg font-bold text-foreground">
            Subject Catalog
          </p>
          <p className="mt-1.5 text-xs text-muted">
            Create, edit, and publish academic subjects.
          </p>
          <Link
            href="/admin/subjects"
            className="mt-4 inline-flex items-center rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Manage Subjects →
          </Link>
        </article>

        <article className="rounded-xl border border-border bg-surface p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Study Materials
          </p>
          <p className="mt-2 text-lg font-bold text-foreground">
            PDF Upload
          </p>
          <p className="mt-1.5 text-xs text-muted">
            Upload new PDF study materials as draft entries.
          </p>
          <Link
            href="/admin/materials"
            className="mt-4 inline-flex items-center rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Upload Material PDF →
          </Link>
        </article>
      </div>
    </div>
  );
}
