import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Card, buttonClasses } from "@/components/ui";
import { getAdminMaterials } from "@/lib/admin/materials";
import { getAdminSubjects } from "@/lib/admin/subjects";
import { getAdminYoutubeResources } from "@/lib/admin/youtube";
import { requireAdmin } from "@/lib/auth/require-admin";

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

  const [subjects, materials, youtubeResources] = await Promise.all([
    getAdminSubjects(),
    getAdminMaterials(),
    getAdminYoutubeResources(),
  ]);

  const publishedSubjects = subjects.filter((s) => s.isPublished).length;
  const draftSubjects = subjects.length - publishedSubjects;

  const publishedMaterials = materials.filter(
    (m) => m.publicationStatus === "published",
  ).length;
  const pendingMaterials = materials.filter(
    (m) => m.publicationStatus === "pending_review",
  ).length;
  const draftMaterials = materials.filter(
    (m) => m.publicationStatus === "draft",
  ).length;

  const publishedYoutube = youtubeResources.filter(
    (y) => y.publicationStatus === "published",
  ).length;
  const draftYoutube = youtubeResources.length - publishedYoutube;

  const hasSubject = subjects.length > 0;
  const hasUnits = subjects.some((s) => s.unitCount > 0);
  const hasReviewedMaterial = materials.some(
    (m) => m.reviewStatus === "reviewed",
  );
  const hasPublishedContent = publishedSubjects > 0 && publishedMaterials > 0;

  let nextStepText =
    "Everything is set up. Upload new PDFs, review drafts, or add YouTube resources.";
  if (!hasSubject) {
    nextStepText =
      "Start by creating your first subject so you can organize units and materials.";
  } else if (!hasReviewedMaterial) {
    nextStepText =
      "Upload a PDF material and mark it as Reviewed before publishing.";
  } else if (!hasPublishedContent) {
    nextStepText =
      "Publish a subject and at least one reviewed material to make them visible to students.";
  }

  const checklist = [
    {
      label: "Create at least one subject",
      done: hasSubject,
      href: "/admin/subjects",
      cta: "Go to Subjects",
    },
    {
      label: "Subject has syllabus units",
      done: hasUnits,
      href: "/admin/subjects",
      cta: "View Subjects",
    },
    {
      label: "Mark a study material as reviewed",
      done: hasReviewedMaterial,
      href: "/admin/materials",
      cta: "Review Materials",
    },
    {
      label: "Publish a subject and material",
      done: hasPublishedContent,
      href: "/admin/materials",
      cta: "Manage Publishing",
    },
  ];

  const recentSubjects = [...subjects]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3);
  const recentMaterials = materials.slice(0, 4);
  const needsReviewQueue = materials
    .filter(
      (m) =>
        m.reviewStatus === "unreviewed" ||
        m.publicationStatus === "pending_review",
    )
    .slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Greeting & What to do next */}
      <Card className="border-accent-border bg-accent/35">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Welcome back
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Project_R Admin Workspace
            </h1>
            <p className="mt-2 text-sm text-muted">{nextStepText}</p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/admin/subjects"
              className={buttonClasses({ variant: "primary", size: "sm" })}
            >
              + New Subject
            </Link>
            <Link
              href="/admin/materials"
              className={buttonClasses({ variant: "secondary", size: "sm" })}
            >
              Upload Material
            </Link>
            <Link
              href="/admin/youtube"
              className={buttonClasses({ variant: "secondary", size: "sm" })}
            >
              Add YouTube
            </Link>
          </div>
        </div>
      </Card>

      {/* Summary Cards */}
      <div className="grid gap-5 sm:grid-cols-3">
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Subjects
          </p>
          <p className="mt-2 text-3xl font-bold text-foreground">
            {subjects.length > 0 ? subjects.length : "None yet"}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge variant="success">{publishedSubjects} Published</Badge>
            <Badge variant="neutral">{draftSubjects} Draft</Badge>
          </div>
        </Card>

        <Card>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Study Materials
          </p>
          <p className="mt-2 text-3xl font-bold text-foreground">
            {materials.length > 0 ? materials.length : "None yet"}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge variant="success">{publishedMaterials} Published</Badge>
            <Badge variant="warning">{pendingMaterials} Pending</Badge>
            <Badge variant="neutral">{draftMaterials} Draft</Badge>
          </div>
        </Card>

        <Card>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            YouTube Resources
          </p>
          <p className="mt-2 text-3xl font-bold text-foreground">
            {youtubeResources.length > 0 ? youtubeResources.length : "None yet"}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge variant="success">{publishedYoutube} Published</Badge>
            <Badge variant="neutral">{draftYoutube} Draft</Badge>
          </div>
        </Card>
      </div>

      {/* Publishing Checklist */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Publishing Checklist
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              Materials must be marked <strong>Reviewed</strong> before they
              can be published.
            </p>
          </div>
          <Badge variant={hasPublishedContent ? "success" : "accent"}>
            {checklist.filter((c) => c.done).length} / {checklist.length} ready
          </Badge>
        </div>

        <ul className="mt-4 divide-y divide-border">
          {checklist.map((item) => (
            <li
              key={item.label}
              className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-3">
                <Badge variant={item.done ? "success" : "neutral"}>
                  {item.done ? "Done" : "Pending"}
                </Badge>
                <span className="text-sm font-medium text-foreground">
                  {item.label}
                </span>
              </div>

              <Link
                href={item.href}
                className={buttonClasses({ variant: "secondary", size: "sm" })}
              >
                {item.cta} →
              </Link>
            </li>
          ))}
        </ul>
      </Card>

      {/* Needs Review Queue */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
          <div>
            <h2 className="text-base font-bold text-foreground">
              Needs Review Queue
            </h2>
            <p className="text-xs text-muted">
              Materials that are unreviewed or awaiting publication review.
            </p>
          </div>
          <Link
            href="/admin/materials"
            className="text-xs font-semibold text-primary hover:text-primary-hover"
          >
            Open Materials →
          </Link>
        </div>

        {needsReviewQueue.length > 0 ? (
          <ul className="mt-3 divide-y divide-border">
            {needsReviewQueue.map((material) => (
              <li
                key={material.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {material.title}
                  </p>
                  <p className="text-xs text-muted">
                    {material.subjectName} · Semester {material.subjectSemester}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="warning">
                    {material.reviewStatus === "unreviewed"
                      ? "Unreviewed"
                      : "Pending Review"}
                  </Badge>
                  <Link
                    href="/admin/materials"
                    className={buttonClasses({ variant: "secondary", size: "sm" })}
                  >
                    Review
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-muted">
            All uploaded materials have been reviewed.
          </p>
        )}
      </Card>

      {/* Recent Activity (only when available) */}
      {(recentSubjects.length > 0 || recentMaterials.length > 0) && (
        <div className="grid gap-6 lg:grid-cols-2">
          {recentSubjects.length > 0 && (
            <Card>
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h2 className="text-base font-bold text-foreground">
                  Latest Subjects
                </h2>
                <Link
                  href="/admin/subjects"
                  className="text-xs font-semibold text-primary hover:text-primary-hover"
                >
                  Manage all →
                </Link>
              </div>
              <ul className="mt-3 divide-y divide-border">
                {recentSubjects.map((subject) => (
                  <li
                    key={subject.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {subject.name}
                      </p>
                      <p className="text-xs text-muted">
                        Semester {subject.semester} · {subject.category}
                      </p>
                    </div>
                    <Badge
                      variant={subject.isPublished ? "success" : "neutral"}
                    >
                      {subject.isPublished ? "Published" : "Draft"}
                    </Badge>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {recentMaterials.length > 0 && (
            <Card>
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h2 className="text-base font-bold text-foreground">
                  Latest Materials
                </h2>
                <Link
                  href="/admin/materials"
                  className="text-xs font-semibold text-primary hover:text-primary-hover"
                >
                  Manage all →
                </Link>
              </div>
              <ul className="mt-3 divide-y divide-border">
                {recentMaterials.map((material) => (
                  <li
                    key={material.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {material.title}
                      </p>
                      <p className="text-xs text-muted">
                        {material.subjectName}
                        {material.lastUpdated
                          ? ` · Updated ${material.lastUpdated}`
                          : ""}
                      </p>
                    </div>
                    <Badge
                      variant={
                        material.publicationStatus === "published"
                          ? "success"
                          : material.publicationStatus === "pending_review"
                            ? "warning"
                            : "neutral"
                      }
                    >
                      {material.publicationStatus === "published"
                        ? "Published"
                        : material.publicationStatus === "pending_review"
                          ? "Pending"
                          : "Draft"}
                    </Badge>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
