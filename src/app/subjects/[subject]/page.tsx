import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { MaterialCard } from "@/components/materials/MaterialCard";
import { Badge, Card, Container } from "@/components/ui";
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
    <Card className="bg-surface/80 py-8 text-sm leading-6 text-muted shadow-none">
      {message}
    </Card>
  );
}

function SectionHeading({
  id,
  eyebrow,
  title,
  subtitle,
  icon,
}: {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  icon: ReactNode;
}) {
  return (
    <div className="mb-6 flex items-start gap-4">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent-border bg-accent text-primary">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
          aria-hidden="true"
        >
          {icon}
        </svg>
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          {eyebrow}
        </p>
        <h2
          id={`${id}-heading`}
          className="mt-1 text-2xl font-bold tracking-tight text-foreground"
        >
          {title}
        </h2>
        <p className="mt-1 text-sm text-muted">{subtitle}</p>
      </div>
    </div>
  );
}

function MaterialGroupSection({
  id,
  eyebrow,
  title,
  subtitle,
  icon,
  materials,
  emptyMessage,
}: {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  icon: ReactNode;
  materials: Material[];
  emptyMessage: string;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-32">
      <SectionHeading
        id={id}
        eyebrow={eyebrow}
        title={title}
        subtitle={subtitle}
        icon={icon}
      />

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
        <Container>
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
                  href="/subjects"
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

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <Badge variant="accent" className="uppercase tracking-wider">
              {subject.category}
            </Badge>
            <Badge variant="neutral">Semester {subject.semester}</Badge>
            <Badge variant="neutral">
              Academic Year {subject.academicYear}
            </Badge>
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
        </Container>
      </section>

      {/* Sticky In-Page Section Nav */}
      <nav
        aria-label="Subject sections"
        className="sticky top-[65px] z-20 border-b border-border bg-background/95 backdrop-blur-xs sm:top-[73px]"
      >
        <Container>
          <div className="flex items-center gap-2 overflow-x-auto py-3">
            {[
              { href: "#cat-1", label: "CAT 1" },
              { href: "#cat-2", label: "CAT 2" },
              { href: "#semester-exam", label: "Semester" },
              { href: "#unit-wise", label: "Units" },
              { href: "#preparation-notes", label: "Notes" },
              { href: "#youtube-resources", label: "YouTube" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="shrink-0 rounded-lg border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-foreground transition hover:border-border-hover hover:bg-accent hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {item.label}
              </a>
            ))}
          </div>
        </Container>
      </nav>

      <Container className="mt-12 space-y-16">
        {/* Exam Coverage Explanation */}
        <section aria-labelledby="exam-coverage-heading">
          <SectionHeading
            id="exam-coverage"
            eyebrow="Syllabus Alignment"
            title="Exam Syllabus Coverage"
            subtitle="Standard unit breakdown across CAT 1 (first 2.5 units), CAT 2 (remaining 2.5 units), and the Semester Examination (all 5 units)."
            icon={
              <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2" />
            }
          />

          <div className="grid gap-5 md:grid-cols-3">
            {examTypes.map((exam) => {
              const coverage = getExamCoverage(exam);
              const coveredUnits = getExamUnits(subject, exam);

              return (
                <Card key={exam} className="relative overflow-hidden pt-7">
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[3px] bg-primary"
                  />
                  <Badge variant="accent">{coverage.label}</Badge>
                  <p className="mt-3 text-sm font-semibold text-foreground">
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
                          <span className="shrink-0 rounded-md bg-surface-subtle px-2 py-0.5 text-xs font-medium text-muted">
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
                </Card>
              );
            })}
          </div>
        </section>

        {/* CAT 1 Important Questions */}
        <MaterialGroupSection
          id="cat-1"
          eyebrow="First Internal"
          title="CAT 1 Important Questions"
          subtitle="Preparation materials aligned to Units 1, 2, and the first half of Unit 3."
          icon={<path d="M12 3l8 3v6c0 4.5-3.2 7.9-8 9-4.8-1.1-8-4.5-8-9V6l8-3Z" />}
          materials={cat1Materials}
          emptyMessage="Verified CAT 1 important question sets and unit notes for this subject will appear here once reviewed and published."
        />

        {/* CAT 2 Important Questions */}
        <MaterialGroupSection
          id="cat-2"
          eyebrow="Second Internal"
          title="CAT 2 Important Questions"
          subtitle="Preparation materials aligned to the second half of Unit 3, Unit 4, and Unit 5."
          icon={<path d="M9 12l2 2 4-4M12 3l8 3v6c0 4.5-3.2 7.9-8 9-4.8-1.1-8-4.5-8-9V6l8-3Z" />}
          materials={cat2Materials}
          emptyMessage="Verified CAT 2 important question sets and unit notes for this subject will appear here once reviewed and published."
        />

        {/* Semester Examination */}
        <MaterialGroupSection
          id="semester-exam"
          eyebrow="Full Syllabus"
          title="Semester Examination"
          subtitle="Comprehensive revision packs and full-syllabus preparation resources covering Units 1–5."
          icon={<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5V5a2 2 0 0 1 2-2h14v18H6.5A2.5 2.5 0 0 1 4 19.5Z" />}
          materials={semesterMaterials}
          emptyMessage="Consolidated semester examination reference packs and practice topics will appear here once published."
        />

        {/* Unit-wise Materials */}
        <section
          id="unit-wise"
          aria-labelledby="unit-wise-heading"
          className="scroll-mt-32"
        >
          <SectionHeading
            id="unit-wise"
            eyebrow="Unit Breakdown"
            title="Unit-wise Materials"
            subtitle="Syllabus unit breakdown with key topics, diagram notes, and unit-level resources."
            icon={<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2V5Zm4 3h6M8 12h6" />}
          />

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
                  <Card key={unit.number} className="sm:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="inline-flex rounded-md bg-accent px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
                        Unit {unit.number}
                      </span>

                      {unit.isSample && (
                        <Badge variant="accent">Sample content</Badge>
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
                            Unit topic breakdown will appear here once added.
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
                            Unit {unit.number} will appear here when available.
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
                                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                                >
                                  Watch video <span aria-hidden="true">↗</span>
                                </a>
                              )}
                            </article>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-2 text-sm text-muted">
                          Unit-specific PDFs, notes, and video links for Unit{" "}
                          {unit.number} will appear here once published.
                        </p>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <EmptySectionState message="Unit outlines for this subject will appear here once published." />
          )}
        </section>

        {/* Preparation Notes */}
        <MaterialGroupSection
          id="preparation-notes"
          eyebrow="Quick Revision"
          title="Preparation Notes"
          subtitle="Formula sheets, quick-reference summaries, and faculty-reviewed study guides."
          icon={<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />}
          materials={preparationMaterials}
          emptyMessage="Quick-revision sheets, formula references, and exam preparation guides for this subject will appear here once published."
        />

        {/* Recommended YouTube Resources */}
        <section
          id="youtube-resources"
          aria-labelledby="youtube-resources-heading"
          className="scroll-mt-32"
        >
          <SectionHeading
            id="youtube-resources"
            eyebrow="Video Walkthroughs"
            title="Recommended YouTube Resources"
            subtitle="Curated video lectures and topic playlists mapped to the syllabus."
            icon={<path d="M22 12s0-4.5-.6-6.4a2.5 2.5 0 0 0-1.8-1.8C17.7 3.2 12 3.2 12 3.2s-5.7 0-7.6.6a2.5 2.5 0 0 0-1.8 1.8C2 7.5 2 12 2 12s0 4.5.6 6.4a2.5 2.5 0 0 0 1.8 1.8c1.9.6 7.6.6 7.6.6s5.7 0 7.6-.6a2.5 2.5 0 0 0 1.8-1.8C22 16.5 22 12 22 12ZM10 15V9l5 3-5 3Z" />}
          />

          {subject.youtubeResources.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {subject.youtubeResources.map((resource) => (
                <Card
                  key={resource.id}
                  interactive
                  className="flex flex-col justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="accent">YouTube</Badge>
                      {resource.unitNumber && (
                        <Badge variant="neutral">
                          Unit {resource.unitNumber}
                        </Badge>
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
                </Card>
              ))}
            </div>
          ) : (
            <EmptySectionState message="Vetted YouTube lecture playlists and topic walkthroughs for this subject will appear here once published." />
          )}
        </section>
      </Container>
    </div>
  );
}
