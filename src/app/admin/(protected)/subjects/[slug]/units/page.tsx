import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminUnitManager } from "@/components/admin/AdminUnitManager";
import { Badge } from "@/components/ui";
import { getAdminSubjectUnits } from "@/lib/admin/units";
import { requireAdmin } from "@/lib/auth/require-admin";

export const metadata: Metadata = {
  title: "Manage Units",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

interface AdminSubjectUnitsPageProps {
  params: Promise<{ slug: string }>;
}

export default async function AdminSubjectUnitsPage({
  params,
}: AdminSubjectUnitsPageProps) {
  const { slug } = await params;
  const auth = await requireAdmin(`/admin/subjects/${slug}/units`);

  if (!auth.authorized) {
    return null;
  }

  const data = await getAdminSubjectUnits(slug);
  if (!data) {
    notFound();
  }

  const { subject, units } = data;

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/admin/subjects"
          className="text-xs font-semibold text-primary transition hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          ← Back to Subjects
        </Link>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Badge variant={subject.isPublished ? "success" : "neutral"}>
            {subject.isPublished ? "Published" : "Draft"}
          </Badge>
          <Badge variant="accent">Semester {subject.semester}</Badge>
          <Badge variant="neutral">{subject.category}</Badge>
          <Badge variant="neutral">{subject.academicYear}</Badge>
        </div>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
          {subject.name} — Units
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          Create and organize syllabus Units 1–5 for this subject.
        </p>
      </div>

      <AdminUnitManager subject={subject} units={units} />
    </div>
  );
}
