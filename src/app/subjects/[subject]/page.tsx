import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MaterialCard } from "@/components/materials/MaterialCard";
import { getExamCoverage, getExamUnits } from "@/data/subjects";
import { getPublishedSubjectBySlug } from "@/lib/subjects/queries";
import type { ExamType, Material, UnitPortion } from "@/types/subject";

export const dynamic = "force-dynamic";

interface SubjectPageProps {
  params: Promise<{ subject: string }>;
}

const PORTION_LABELS: Record<UnitPortion, string> = {
  full: "Full unit",
  "first-half": "First half",
  "second-half": "Second half",
};

export async function generateMetadata({
  params,
}: SubjectPageProps): Promise<Metadata> {
  const { subject: slug } = await params;
  const subject = await getPublishedSubjectBySlug(slug);

  if (!subject) {
    return {
      title: "Subject Not Found",
    };
  }

  return {
    title: `${subject.name} (Semester ${subject.semester})`,
    description: subject.description,
  };
}

function EmptySectionState({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface px-6 py-8 text-sm leading-6 text-muted">
      {message}
    </div>
  );
}

function MaterialGroupSection({
  id,
  title,
  subtitle,
  materials,
  emptyMessage,
}: {
  id: string;
  title: string;
  subtitle: string;
  materials: Material[];
  emptyMessage: string;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-8">
      <div className="mb-5">
        <h2
          id={`${id}-heading`}
          className="text-2xl font-bold tracking-tight text-foreground"
        >
          {title}
        </h2>
        <p className="mt-1.5 text-sm text-muted">{subtitle}</p>
      </div>

      {materials.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {materials.map((material) => (
            <MaterialCard key={material.id} material={material} />
          ))}
        </div>
      ) : (
        <EmptySectionState message={emptyMessage} />
      )}
    </section>
  );
}

export default async function SubjectDetailPage({ params }: SubjectPageProps) {
  const { subject: slug } = await params;
  const subject = await getPublishedSubjectBySlug(slug);

  if (!subject) {
    notFound();
  }

  const examTypes: ExamType[] = ["cat1", "cat2", "semester"];
  const cat1Materials = subject.materials.filter(
    (material) => material.examCategory === "cat1",
  );
  const cat2Materials = subject.materials.filter(
    (material) => material.examCategory === "cat2",
  );
  const semesterMaterials = subject.materials.filter(
    (material) => material.examCategory === "semester",
  );
  const preparationMaterials = subject.materials.filter(
    (material) => material.examCategory === "preparation",
  );

  return (
    <div className="pb-20">
      {/* Subject Header */}
      <section className="border-b border-border bg-surface py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-sm text-muted">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link
                  href="/"
                  className="rounded-sm transition hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href="/#subjects"
                  className="rounded-sm transition hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  Subjects
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-medium text-foreground">
                {subject.name}
              </li>
            </ol>
          </nav>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="inline-flex rounded-full border border-accent-border bg-accent px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
              {subject.category}
            </span>
            <span className="inline-flex rounded-full border border-border bg-background px-3.5 py-1 text-xs font-medium text-muted">
              Semester {subject.semester}
            </span>
            <span className="inline-flex rounded-full border border-border bg-background px-3.5 py-1 text-xs font-medium text-muted">
              Academic Year {subject.academicYear}
            </span>
          </div>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            {subject.name}
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-7 text-muted sm:text-lg">
            {subject.description}
          </p>

          <p className="mt-6 max-w-3xl rounded-lg border border-accent-border bg-accent/60 px-4 py-3 text-sm font-medium text-primary">
            Important questions are preparation resources, not predictions of
            the examination paper.
          </p>

          {/* Section Quick Links */}
          <nav
            aria-label="Subject sections"
            className="mt-8 flex flex-wrap gap-2.5"
          >
            {[
              { href: "#cat-1", label: "CAT 1" },
              { href: "#cat-2", label: "CAT 2" },
              { href: "#semester-exam", label: "Semester Exam" },
              { href: "#unit-wise", label: "Unit-wise Materials" },
              { href: "#preparation-notes", label: "Preparation Notes" },
              { href: "#youtube-resources", label: "YouTube Resources" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-lg border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground transition hover:border-border-hover hover:bg-accent hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <div className="mx-auto mt-12 max-w-7xl space-y-14 px-6 lg:px-8">
        {/* Exam Coverage Explanation */}
        <section aria-labelledby="exam-coverage-heading">
          <div className="mb-5">
            <h2
              id="exam-coverage-heading"
              className="text-2xl font-bold tracking-tight text-foreground"
            >
              Exam Syllabus Coverage
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              Standard unit breakdown across CAT 1 (first 2.5 units), CAT 2
              (remaining 2.5 units), and the Semester Examination (all 5 units).
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {examTypes.map((exam) => {
              const coverage = getExamCoverage(exam);
              const coveredUnits = getExamUnits(subject, exam);

              return (
                <article
                  key={exam}
                  className="rounded-xl border border-border bg-surface p-6"
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                    {coverage.label}
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-foreground">
                    {coverage.summary}
                  </p>

                  {coveredUnits.length > 0 ? (
                    <ul className="mt-4 space-y-2 border-t border-border pt-4 text-sm text-muted">
                      {coveredUnits.map(({ unit, portion }) => (
                        <li
                          key={`${exam}-${unit.number}`}
                          className="flex items-start justify-between gap-3"
                        >
                          <span>
                            <span className="font-medium text-foreground">
                              Unit {unit.number}:
                            </span>{" "}
                            {unit.title}
                          </span>
                          <span className="shrink-0 rounded-md bg-background px-2 py-0.5 text-xs font-medium text-muted">
                            {PORTION_LABELS[portion]}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-4 border-t border-border pt-4 text-sm text-muted">
                      No units published for this exam portion yet.
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* CAT 1 Important Questions */}
        <MaterialGroupSection
          id="cat-1"
          title="CAT 1 Important Questions"
          subtitle="Preparation materials aligned to Units 1, 2, and the first half of Unit 3."
          materials={cat1Materials}
          emptyMessage="Verified CAT 1 important question sets and unit notes for this subject will appear here once reviewed."
        />

        {/* CAT 2 Important Questions */}
        <MaterialGroupSection
          id="cat-2"
          title="CAT 2 Important Questions"
          subtitle="Preparation materials aligned to the second half of Unit 3, Unit 4, and Unit 5."
          materials={cat2Materials}
          emptyMessage="Verified CAT 2 important question sets and unit notes for this subject will appear here once reviewed."
        />

        {/* Semester Examination */}
        <MaterialGroupSection
          id="semester-exam"
          title="Semester Examination"
          subtitle="Comprehensive revision packs and full-syllabus preparation resources covering Units 1–5."
          materials={semesterMaterials}
          emptyMessage="Consolidated semester examination reference packs and past-pattern practice topics will appear here once published."
        />

        {/* Unit-wise Materials */}
        <section
          id="unit-wise"
          aria-labelledby="unit-wise-heading"
          className="scroll-mt-8"
        >
          <div className="mb-5">
            <h2
              id="unit-wise-heading"
              className="text-2xl font-bold tracking-tight text-foreground"
            >
              Unit-wise Materials
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              Syllabus unit breakdown with key topics, diagram slots, and
              unit-level resources.
            </p>
          </div>

          {subject.units.length > 0 ? (
            <div className="space-y-6">
              {subject.units.map((unit) => {
                const unitMaterials = subject.materials.filter(
                  (material) => material.unitNumber === unit.number,
                );
                const unitVideos = subject.youtubeResources.filter(
                  (resource) => resource.unitNumber === unit.number,
                );

                return (
                  <article
                    key={unit.number}
                    className="rounded-xl border border-border bg-surface p-6 sm:p-7"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="inline-flex rounded-md bg-accent px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
                        Unit {unit.number}
                      </span>

                      {unit.isSample && (
                        <span className="inline-flex rounded-full border border-accent-border bg-accent/60 px-3 py-0.5 text-xs font-medium text-primary">
                          Sample content
                        </span>
                      )}
                    </div>

                    <h3 className="mt-4 text-xl font-bold text-foreground">
                      {unit.title}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-muted">
                      {unit.summary}
                    </p>

                    <div className="mt-6 grid gap-6 border-t border-border pt-5 md:grid-cols-2">
                      <div>
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                          Important Topics
                        </h4>
                        {unit.importantTopics.length > 0 ? (
                          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted">
                            {unit.importantTopics.map((topic) => (
                              <li key={topic}>{topic}</li>
                            ))}
                          </ul>
                        ) : (
                          <p className="mt-3 text-sm text-muted">
                            Unit topic breakdown has not been added yet.
                          </p>
                        )}
                      </div>

                      <div>
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                          Diagram &amp; Flow Notes
                        </h4>
                        {unit.diagramNotes.length > 0 ? (
                          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted">
                            {unit.diagramNotes.map((note) => (
                              <li key={note}>{note}</li>
                            ))}
                          </ul>
                        ) : (
                          <p className="mt-3 text-sm text-muted">
                            Architecture diagrams and process flow notes for
                            Unit {unit.number} will be listed here when
                            available.
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-6 border-t border-border pt-5">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                        Related Resources
                      </h4>

                      {unitMaterials.length > 0 || unitVideos.length > 0 ? (
                        <div className="mt-3 grid gap-4 sm:grid-cols-2">
                          {unitMaterials.map((material) => (
                            <MaterialCard
                              key={material.id}
                              material={material}
                            />
                          ))}
                          {unitVideos.map((video) => (
                            <article
                              key={video.id}
                              className="rounded-xl border border-border bg-background p-5"
                            >
                              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                                Video Resource
                              </p>
                              <h5 className="mt-1.5 font-semibold text-foreground">
                                {video.title}
                              </h5>
                              <p className="mt-1.5 text-sm text-muted">
                                {video.description}
                              </p>
                              {video.href && (
                                <a
                                  href={video.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-hover"
                                >
                                  Watch video <span aria-hidden="true">↗</span>
                                </a>
                              )}
                            </article>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-2 text-sm text-muted">
                          No unit-specific PDFs, notes, or video links are
                          attached to Unit {unit.number} yet.
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <EmptySectionState message="Unit outlines for this subject have not been published yet." />
          )}
        </section>

        {/* Preparation Notes */}
        <MaterialGroupSection
          id="preparation-notes"
          title="Preparation Notes"
          subtitle="Formula sheets, quick-reference summaries, and faculty-reviewed study guides."
          materials={preparationMaterials}
          emptyMessage="Quick-revision sheets, formula references, and exam preparation guides for this subject will appear here once curated."
        />

        {/* Recommended YouTube Resources */}
        <section
          id="youtube-resources"
          aria-labelledby="youtube-resources-heading"
          className="scroll-mt-8"
        >
          <div className="mb-5">
            <h2
              id="youtube-resources-heading"
              className="text-2xl font-bold tracking-tight text-foreground"
            >
              Recommended YouTube Resources
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              Curated video lectures and topic walkthroughs mapped to the
              syllabus.
            </p>
          </div>

          {subject.youtubeResources.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {subject.youtubeResources.map((resource) => (
                <article
                  key={resource.id}
                  className="flex flex-col justify-between rounded-xl border border-border bg-surface p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex rounded-md bg-accent px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
                        YouTube
                      </span>
                      {resource.unitNumber && (
                        <span className="text-xs font-medium text-muted">
                          Unit {resource.unitNumber}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-4 text-lg font-semibold text-foreground">
                      {resource.title}
                    </h3>

                    {resource.channel && (
                      <p className="mt-1 text-xs font-medium text-primary">
                        {resource.channel}
                      </p>
                    )}

                    <p className="mt-2 text-sm leading-6 text-muted">
                      {resource.description}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-border pt-4 text-xs">
                    {resource.href ? (
                      <a
                        href={resource.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-primary transition hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                      >
                        <span>Watch on YouTube</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    ) : (
                      <span className="font-medium text-muted">
                        Not yet linked
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptySectionState message="Vetted YouTube lecture playlists and topic walkthroughs for this subject will appear here once reviewed." />
          )}
        </section>
      </div>
    </div>
  );
}
