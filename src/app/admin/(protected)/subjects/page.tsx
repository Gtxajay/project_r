import type { Metadata } from "next";
import Link from "next/link";
import { AdminSubjectManager } from "@/components/admin/AdminSubjectManager";
import { getAdminSubjects } from "@/lib/admin/subjects";
import { requireAdmin } from "@/lib/auth/require-admin";

export const metadata: Metadata = {
  title: "Manage Subjects",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

export default async function AdminSubjectsPage() {
  const auth = await requireAdmin("/admin/subjects");

  if (!auth.authorized) {
    return null;
  }

  const subjects = await getAdminSubjects();

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/admin"
          className="text-xs font-semibold text-primary transition hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          ← Back to Admin Dashboard
        </Link>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
          Subjects
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          Create, edit, publish, or safely remove non-sample academic subjects.
        </p>
      </div>

      <AdminSubjectManager subjects={subjects} />
    </div>
  );
}
