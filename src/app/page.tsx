import Link from "next/link";
import { SubjectSearch } from "@/components/subjects/SubjectSearch";
import { Badge, Card, Container, EmptyState, buttonClasses } from "@/components/ui";
import { getExamCoverage } from "@/data/subjects";
import {
  getPublishedMaterialCount,
  getPublishedSubjects,
  getRecentPublishedMaterials,
} from "@/lib/subjects/queries";
import type { DbExamCategory, DbMaterialType } from "@/types/database";
import type { ExamType } from "@/types/subject";

export const dynamic = "force-dynamic";

const MATERIAL_TYPE_LABELS: Record<DbMaterialType, string> = {
  pdf: "PDF",
  notes: "Notes",
  questions: "Questions",
  video: "Video",
  other: "Resource",
};

const EXAM_CATEGORY_LABELS: Record<DbExamCategory, string> = {
  cat1: "CAT 1",
  cat2: "CAT 2",
  semester: "Semester Exam",
  unit: "Unit Material",
  preparation: "Preparation",
};

export default async function Home() {
  const [subjects, materialCount, recentMaterials] = await Promise.all([
    getPublishedSubjects(),
    getPublishedMaterialCount(),
    getRecentPublishedMaterials(6),
  ]);

  const examTracks: ExamType[] = ["cat1", "cat2", "semester"];

  return (
    <>
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-24 lg:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <div className="absolute -top-24 right-0 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
          <div
            className="absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, var(--color-border) 1px, transparent 0)",
              backgroundSize: "24px 24px",
            }}
          />
        </div>

        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-highlight-border bg-highlight px-3.5 py-1 text-xs font-semibold text-highlight-foreground">
                CSE Department · Academic Resource Hub
              </span>

              <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-[3.75rem]">
                Everything you need to prepare{" "}
                <span className="text-primary">better.</span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-8 text-muted sm:text-lg">
                Organize your semester with unit-wise study notes, CAT 1 and
                CAT 2 preparation topics, and verified PDFs in one structured
                place.
              </p>

              <div className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                <a
                  href="#subjects"
                  className={buttonClasses({ variant: "primary", size: "lg" })}
                >
                  <span>Explore Subjects</span>
                  <span aria-hidden="true">→</span>
                </a>

                <Link
                  href="/about"
                  className={buttonClasses({
                    variant: "secondary",
                    size: "lg",
                  })}
                >
                  About Project_R
                </Link>
              </div>
            </div>

            {/* Right-side CSS/SVG stacked UI preview (structural UI preview, no fake data) */}
            <div aria-hidden="true" className="relative mx-auto w-full max-w-md">
              <div className="rounded-2xl border border-border bg-surface p-5 shadow-md">
                <div className="flex items-center justify-between border-b border-border pb-3.5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-xs font-bold text-white">
                      PR
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-foreground">
                        Subject Workspace
                      </p>
                      <p className="text-[11px] text-muted">
                        Syllabus &amp; Exam Alignment
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-accent-border bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                    Units 1–5
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2">
                  <div className="rounded-lg border border-accent-border bg-accent/60 p-2.5">
                    <p className="text-[11px] font-semibold text-primary">
                      CAT 1
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted">2.5 units</p>
                  </div>
                  <div className="rounded-lg border border-border bg-background p-2.5">
                    <p className="text-[11px] font-semibold text-foreground">
                      CAT 2
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted">2.5 units</p>
                  </div>
                  <div className="rounded-lg border border-border bg-background p-2.5">
                    <p className="text-[11px] font-semibold text-foreground">
                      Semester
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted">All 5 units</p>
                  </div>
                </div>

                <div className="mt-4 space-y-2.5">
                  {[1, 2, 3].map((unit) => (
                    <div
                      key={unit}
                      className="flex items-center justify-between rounded-lg border border-border bg-background px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="rounded bg-accent px-1.5 py-0.5 text-[11px] font-bold text-primary">
                          U{unit}
                        </span>
                        <span className="h-2.5 w-28 rounded-full bg-border" />
                      </div>
                      <span className="h-2 w-12 rounded-full bg-accent-border" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. Stats Band (Deep Navy) */}
      <section className="bg-primary py-12 text-white">
        <Container>
          <dl className="grid gap-8 sm:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-navy-subtle/70 p-6">
              <dt className="text-xs font-semibold uppercase tracking-wider text-navy-muted">
                Published Subjects
              </dt>
              <dd className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                {subjects.length > 0 ? subjects.length : "Catalog Preparing"}
              </dd>
              <p className="mt-1.5 text-xs text-navy-muted">
                {subjects.length > 0
                  ? "Organized by semester and department"
                  : "Subjects are currently being reviewed"}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-navy-subtle/70 p-6">
              <dt className="text-xs font-semibold uppercase tracking-wider text-navy-muted">
                Verified Materials
              </dt>
              <dd className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                {materialCount > 0 ? materialCount : "Review In Progress"}
              </dd>
              <p className="mt-1.5 text-xs text-navy-muted">
                {materialCount > 0
                  ? "Published PDFs, notes, and question sets"
                  : "Notes and PDFs publish after review"}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-navy-subtle/70 p-6">
              <dt className="text-xs font-semibold uppercase tracking-wider text-navy-muted">
                Exam Preparation
              </dt>
              <dd className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                3 Exam Tracks
              </dd>
              <p className="mt-1.5 text-xs text-navy-muted">
                CAT 1, CAT 2, and Semester Examination
              </p>
            </div>
          </dl>
        </Container>
      </section>

      {/* 3. Exam Preparation Tracks */}
      <section id="exam-tracks" className="scroll-mt-20 py-16 sm:py-20">
        <Container>
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Syllabus Structure
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Exam preparation tracks
            </h2>
            <p className="mt-3 text-base leading-7 text-muted">
              Every subject follows a consistent unit breakdown so you can focus
              on the exact syllabus portion for each assessment.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {examTracks.map((exam) => {
              const coverage = getExamCoverage(exam);

              return (
                <Card
                  key={exam}
                  interactive
                  className="relative overflow-hidden pt-7"
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[3px] bg-primary"
                  />
                  <Badge variant="accent">{coverage.label}</Badge>
                  <h3 className="mt-4 text-lg font-bold text-foreground">
                    {coverage.summary}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted">
                    Mapped across {coverage.units.length}{" "}
                    {coverage.units.length === 1 ? "unit" : "units"} inside each
                    subject page.
                  </p>
                </Card>
              );
            })}
          </div>
        </Container>
      </section>

      {/* 4. Subject Discovery */}
      <section
        id="subjects"
        className="scroll-mt-20 border-y border-border bg-surface py-16 sm:py-24"
      >
        <Container>
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Browse Resources
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Find your subject, start preparing.
            </h2>
            <p className="mt-3 text-base leading-7 text-muted">
              Search by subject name, category, or semester to jump straight to
              notes and exam topics.
            </p>
          </div>

          {subjects.length > 0 ? (
            <SubjectSearch subjects={subjects} />
          ) : (
            <EmptyState
              title="No published subjects are available right now."
              description="Subjects and study materials will appear here once they are reviewed and published for the semester."
            />
          )}
        </Container>
      </section>

      {/* 5. Recently Added Materials (hidden if none) */}
      {recentMaterials.length > 0 && (
        <section className="py-16 sm:py-20">
          <Container>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Latest Updates
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Recently added materials
              </h2>
              <p className="mt-3 text-base leading-7 text-muted">
                Newly published notes, PDFs, and question sets across active
                subjects.
              </p>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {recentMaterials.map((item) => (
                <Link
                  key={item.id}
                  href={`/subjects/${item.subjectSlug}`}
                  className="group flex flex-col justify-between rounded-xl border border-border bg-surface p-6 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-border-hover hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="accent">
                        {MATERIAL_TYPE_LABELS[item.type]}
                      </Badge>
                      <Badge variant="neutral">
                        {EXAM_CATEGORY_LABELS[item.examCategory]}
                      </Badge>
                    </div>

                    <h3 className="mt-4 text-base font-semibold text-foreground">
                      {item.title}
                    </h3>

                    <p className="mt-1.5 text-xs font-medium text-muted">
                      {item.subjectName} · Semester {item.subjectSemester}
                      {item.lastUpdated
                        ? ` · Updated ${item.lastUpdated}`
                        : ""}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-1 border-t border-border pt-3.5 text-xs font-semibold text-primary">
                    <span>Open subject</span>
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* 6. Closing CTA Band */}
      <section className="border-t border-border bg-surface-subtle/70 py-14 sm:py-16">
        <Container>
          <Card className="flex flex-col justify-between gap-6 p-8 sm:flex-row sm:items-center sm:p-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Ready to Study
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Organized semester prep, without the clutter.
              </h2>
              <p className="mt-2.5 text-sm leading-6 text-muted">
                Important questions are preparation resources, not predictions
                of the examination paper.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <a
                href="#subjects"
                className={buttonClasses({ variant: "primary", size: "md" })}
              >
                Explore Subjects →
              </a>
              <Link
                href="/about"
                className={buttonClasses({ variant: "secondary", size: "md" })}
              >
                About Project_R
              </Link>
            </div>
          </Card>
        </Container>
      </section>
    </>
  );
}
