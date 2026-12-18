import Link from "next/link";
import { Suspense } from "react";
import { SubjectSearch } from "@/components/subjects/SubjectSearch";
import { Badge, Card, Container, EmptyState, buttonClasses } from "@/components/ui";
import { CountUpNumber } from "@/components/ui/CountUpNumber";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { getExamCoverage } from "@/data/subjects";
import { IMPORTANT_QUESTIONS_DISCLAIMER } from "@/lib/constants/disclaimer";
import {
  getPublishedMaterialCount,
  getPublishedSubjects,
  getRecentPublishedMaterials,
} from "@/lib/subjects/queries";
import type { DbExamCategory, DbMaterialType } from "@/types/database";
import type { ExamType } from "@/types/subject";

export const revalidate = 300;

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

function StatsBandSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading platform statistics"
      className="bg-primary py-12 text-white"
    >
      <Container>
        <div className="grid gap-8 sm:grid-cols-3">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="rounded-xl border border-white/10 bg-navy-subtle/70 p-6"
            >
              <div className="h-3 w-28 animate-pulse rounded bg-white/20" />
              <div className="mt-3 h-8 w-20 animate-pulse rounded bg-white/25" />
              <div className="mt-2 h-3 w-44 animate-pulse rounded bg-white/15" />
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

function SubjectsBandSkeleton() {
  return (
    <section
      id="subjects"
      aria-busy="true"
      aria-label="Loading subjects"
      className="scroll-mt-20 border-y border-border bg-surface py-16 sm:py-24"
    >
      <Container>
        <div className="mb-10 max-w-2xl space-y-3">
          <div className="h-3 w-28 animate-pulse rounded bg-border" />
          <div className="h-9 w-80 max-w-full animate-pulse rounded bg-border" />
          <div className="h-5 w-96 max-w-full animate-pulse rounded bg-surface-subtle" />
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="h-44 animate-pulse rounded-xl border border-border bg-background p-6"
            />
          ))}
        </div>
      </Container>
    </section>
  );
}

function RecentMaterialsSkeleton() {
  return (
    <section aria-busy="true" className="py-16 sm:py-20">
      <Container>
        <div className="max-w-2xl space-y-3">
          <div className="h-3 w-28 animate-pulse rounded bg-border" />
          <div className="h-9 w-72 max-w-full animate-pulse rounded bg-border" />
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="h-40 animate-pulse rounded-xl border border-border bg-surface p-6"
            />
          ))}
        </div>
      </Container>
    </section>
  );
}

async function HomeStatsBand() {
  const [subjects, materialCount] = await Promise.all([
    getPublishedSubjects(),
    getPublishedMaterialCount(),
  ]);

  return (
    <section className="bg-primary py-12 text-white">
      <Container>
        <dl className="grid gap-8 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-navy-subtle/70 p-6">
            <dt className="text-xs font-semibold uppercase tracking-wider text-navy-muted">
              Published Subjects
            </dt>
            <dd className="mt-2 text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">
              {subjects.length > 0 ? (
                <CountUpNumber value={subjects.length} />
              ) : (
                "Catalog Preparing"
              )}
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
            <dd className="mt-2 text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">
              {materialCount > 0 ? (
                <CountUpNumber value={materialCount} />
              ) : (
                "Review In Progress"
              )}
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
            <dd className="mt-2 text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">
              3 Exam Tracks
            </dd>
            <p className="mt-1.5 text-xs text-navy-muted">
              CAT 1, CAT 2, and Semester Examination
            </p>
          </div>
        </dl>
      </Container>
    </section>
  );
}

async function HomeSubjectsBand() {
  const subjects = await getPublishedSubjects();

  return (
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
  );
}

async function HomeRecentMaterialsBand() {
  const recentMaterials = await getRecentPublishedMaterials(6);

  if (recentMaterials.length === 0) {
    return null;
  }

  return (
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
                  {item.lastUpdated ? ` · Updated ${item.lastUpdated}` : ""}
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
  );
}

export default function Home() {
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

              <h1 className="mt-6 text-5xl font-bold leading-[1.05] tracking-tight text-foreground sm:text-6xl lg:text-[4rem]">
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
                  className={`group ${buttonClasses({ variant: "primary", size: "lg" })}`}
                >
                  <span>Explore Subjects</span>
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  >
                    →
                  </span>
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
            <div
              aria-hidden="true"
              className="relative mx-auto w-full max-w-md animate-fade-up"
            >
              <div className="animate-float-subtle rounded-2xl border border-border bg-surface p-5 shadow-md">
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
                  <div
                    style={{ animationDelay: "80ms" }}
                    className="animate-fade-up rounded-lg border border-accent-border bg-accent/60 p-2.5"
                  >
                    <p className="text-[11px] font-semibold text-primary">
                      CAT 1
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted">2.5 units</p>
                  </div>
                  <div
                    style={{ animationDelay: "140ms" }}
                    className="animate-fade-up rounded-lg border border-border bg-background p-2.5"
                  >
                    <p className="text-[11px] font-semibold text-foreground">
                      CAT 2
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted">2.5 units</p>
                  </div>
                  <div
                    style={{ animationDelay: "200ms" }}
                    className="animate-fade-up rounded-lg border border-border bg-background p-2.5"
                  >
                    <p className="text-[11px] font-semibold text-foreground">
                      Semester
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted">All 5 units</p>
                  </div>
                </div>

                <div className="mt-4 space-y-2.5">
                  {[1, 2, 3].map((unit, idx) => (
                    <div
                      key={unit}
                      style={{ animationDelay: `${240 + idx * 60}ms` }}
                      className="animate-fade-up flex items-center justify-between rounded-lg border border-border bg-background px-3.5 py-2.5"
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
      <Suspense fallback={<StatsBandSkeleton />}>
        <HomeStatsBand />
      </Suspense>

      {/* 3. Why Project_R Bento */}
      <section className="border-b border-border bg-surface py-16 sm:py-20">
        <Container>
          <ScrollReveal>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Why Project_R
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Built around how CSE semesters work
              </h2>
              <p className="mt-3 text-base leading-7 text-muted">
                Every subject page organizes notes, important questions, and
                media around your syllabus units and exam schedule.
              </p>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-6">
              <Card interactive className="md:col-span-3">
                <Badge variant="accent">Subject-Wise Organization</Badge>
                <h3 className="mt-4 text-lg font-bold text-foreground">
                  Dedicated workspace per subject
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted">
                  Browse by semester and jump directly into a subject&apos;s
                  syllabus units, notes, and preparation materials.
                </p>
              </Card>

              <Card interactive className="md:col-span-3">
                <Badge variant="accent">Exam Tracks</Badge>
                <h3 className="mt-4 text-lg font-bold text-foreground">
                  CAT 1, CAT 2 &amp; Semester alignment
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted">
                  Materials and important questions are mapped to the exact unit
                  ranges for CAT 1, CAT 2, and end-semester exams.
                </p>
              </Card>

              <Card interactive className="md:col-span-2">
                <Badge variant="neutral">Units 1–5</Badge>
                <h3 className="mt-4 text-base font-bold text-foreground">
                  Unit-wise materials
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted">
                  Structured unit summaries, key topics, and diagram notes.
                </p>
              </Card>

              <Card interactive className="md:col-span-2">
                <Badge variant="neutral">Video &amp; Playlists</Badge>
                <h3 className="mt-4 text-base font-bold text-foreground">
                  YouTube resources
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted">
                  Curated topic videos and playlists linked right alongside unit
                  notes.
                </p>
              </Card>

              <Card interactive className="md:col-span-2">
                <Badge variant="neutral">Verified Access</Badge>
                <h3 className="mt-4 text-base font-bold text-foreground">
                  Private PDFs
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted">
                  Published PDFs are served through short-lived, reviewed access
                  links.
                </p>
              </Card>
            </div>
          </ScrollReveal>
        </Container>
      </section>

      {/* 4. Exam Preparation Tracks Stepper */}
      <section id="exam-tracks" className="scroll-mt-20 py-16 sm:py-20">
        <Container>
          <ScrollReveal>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Syllabus Structure
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Exam preparation tracks
              </h2>
              <p className="mt-3 text-base leading-7 text-muted">
                Every subject follows a consistent three-stage unit breakdown so
                you can focus on the exact syllabus portion for each assessment.
              </p>
            </div>

            <div className="relative mt-10">
              <div
                aria-hidden="true"
                className="absolute top-6 right-12 left-12 hidden h-0.5 bg-border md:block"
              />
              <ol className="grid gap-6 md:grid-cols-3">
                {examTracks.map((exam, idx) => {
                  const coverage = getExamCoverage(exam);

                  return (
                    <li key={exam} className="relative">
                      <Card interactive className="relative h-full pt-7">
                        <div className="mb-4 flex items-center gap-3">
                          <span className="relative z-10 flex h-9 w-9 items-center justify-center rounded-full border border-accent-border bg-primary text-xs font-bold text-white tabular-nums">
                            0{idx + 1}
                          </span>
                          <Badge variant="accent">{coverage.label}</Badge>
                        </div>
                        <h3 className="text-lg font-bold text-foreground">
                          {coverage.summary}
                        </h3>
                        <p className="mt-2 text-sm leading-6 text-muted">
                          Mapped across {coverage.units.length}{" "}
                          {coverage.units.length === 1 ? "unit" : "units"}{" "}
                          inside each subject page.
                        </p>
                      </Card>
                    </li>
                  );
                })}
              </ol>
            </div>
          </ScrollReveal>
        </Container>
      </section>

      {/* 4. Subject Discovery */}
      <Suspense fallback={<SubjectsBandSkeleton />}>
        <HomeSubjectsBand />
      </Suspense>

      {/* 5. Recently Added Materials (hidden if none) */}
      <Suspense fallback={<RecentMaterialsSkeleton />}>
        <HomeRecentMaterialsBand />
      </Suspense>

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
                {IMPORTANT_QUESTIONS_DISCLAIMER}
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
