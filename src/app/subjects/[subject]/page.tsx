import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { MaterialCard } from "@/components/materials/MaterialCard";
import { ShareSubjectButtons } from "@/components/subjects/ShareSubjectButtons";
import { SubjectExamNav } from "@/components/subjects/SubjectExamNav";
import { UnitProgressChecklist } from "@/components/subjects/UnitProgressChecklist";
import { UnitTopicsAccordion } from "@/components/subjects/UnitTopicsAccordion";
import { YoutubeCard } from "@/components/subjects/YoutubeCard";
import { Badge, Card, Container } from "@/components/ui";
import { EXAM_COVERAGE, getExamCoverage, getExamUnits } from "@/data/subjects";
import { IMPORTANT_QUESTIONS_DISCLAIMER } from "@/lib/constants/disclaimer";
import { getPublishedSubjectBySlug } from "@/lib/subjects/queries";
import type {
  ExamType,
  Material,
  UnitNumber,
  UnitPortion,
} from "@/types/subject";

export const revalidate = 300;

interface SubjectPageProps {
  params: Promise<{ subject: string }>;
}

const ALL_UNIT_NUMBERS: readonly UnitNumber[] = [1, 2, 3, 4, 5];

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
  revisionHref,
}: {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  icon: ReactNode;
  materials: Material[];
  emptyMessage: string;
  revisionHref?: string;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-36">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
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

        {revisionHref && (
          <Link
            href={revisionHref}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-primary shadow-xs transition hover:border-border-hover hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span>Revision mode</span>
            <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>

      {materials.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2">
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

function UnitCategoryHeading({
  title,
  icon,
}: {
  title: string;
  icon: ReactNode;
}) {
  return (
    <h4 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-foreground">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4 text-primary"
        aria-hidden="true"
      >
        {icon}
      </svg>
      <span>{title}</span>
    </h4>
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

  const unitsByNumber = new Map(
    subject.units.map((unit) => [unit.number, unit] as const),
  );
  const initials = subject.name.slice(0, 2).toUpperCase();

  return (
    <div className="pb-20">
      {/* Hero Band */}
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

          <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-start">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary text-lg font-bold tracking-tight text-white shadow-sm ring-4 ring-accent">
              {initials}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <Badge variant="accent" className="uppercase tracking-wider">
                  {subject.category}
                </Badge>
                <Badge variant="neutral">Semester {subject.semester}</Badge>
                <Badge variant="neutral">
                  Academic Year {subject.academicYear}
                </Badge>
              </div>

              <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                {subject.name}
              </h1>

              {subject.description && (
                <p className="mt-3 max-w-3xl text-base leading-7 text-muted sm:text-lg">
                  {subject.description}
                </p>
              )}

              <dl className="mt-6 flex flex-wrap gap-6 border-t border-border pt-5 text-sm">
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wider text-muted">
                    Units Available
                  </dt>
                  <dd className="mt-0.5 font-bold text-foreground">
                    {subject.units.length} of 5
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wider text-muted">
                    Published Materials
                  </dt>
                  <dd className="mt-0.5 font-bold text-foreground">
                    {subject.materials.length}
                  </dd>
                </div>
              </dl>

              <ShareSubjectButtons
                subjectName={subject.name}
                subjectSlug={subject.slug}
              />
            </div>
          </div>
        </Container>
      </section>

      {/* Sticky Exam Navigation with Scroll-Spy */}
      <SubjectExamNav
        items={[
          ...examTypes.map((exam) => {
            const coverage = getExamCoverage(exam);
            return {
              id:
                exam === "cat1"
                  ? "cat-1"
                  : exam === "cat2"
                    ? "cat-2"
                    : "semester-exam",
              label: coverage.label,
              summary: coverage.summary,
            };
          }),
          { id: "syllabus-coverage", label: "Syllabus" },
          { id: "unit-wise", label: "Units" },
          { id: "preparation-notes", label: "Notes" },
          { id: "youtube-resources", label: "YouTube" },
        ]}
      />

      {/* Main Content + Sticky Sidebar */}
      <Container className="mt-10">
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-14">
            {/* Syllabus Coverage (5 units) */}
            <section
              id="syllabus-coverage"
              aria-labelledby="syllabus-coverage-heading"
              className="scroll-mt-36"
            >
              <SectionHeading
                id="syllabus-coverage"
                eyebrow="Syllabus Overview"
                title="5-Unit Syllabus &amp; Exam Coverage"
                subtitle="Unit titles, exam track alignment, and available study resources."
                icon={
                  <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2" />
                }
              />

              <div className="space-y-3">
                {ALL_UNIT_NUMBERS.map((unitNumber) => {
                  const unit = unitsByNumber.get(unitNumber);
                  const unitMaterialCount = subject.materials.filter(
                    (m) => m.unitNumber === unitNumber,
                  ).length;
                  const unitYoutubeCount = subject.youtubeResources.filter(
                    (y) => y.unitNumber === unitNumber,
                  ).length;

                  const examBadges = examTypes
                    .map((exam) => {
                      const match = EXAM_COVERAGE[exam].units.find(
                        (u) => u.unitNumber === unitNumber,
                      );
                      if (!match) return null;
                      const label = EXAM_COVERAGE[exam].label;
                      return {
                        exam,
                        text:
                          match.portion === "full"
                            ? label
                            : `${label} (${PORTION_LABELS[match.portion]})`,
                      };
                    })
                    .filter((item): item is NonNullable<typeof item> =>
                      Boolean(item),
                    );

                  return (
                    <Card
                      key={unitNumber}
                      className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex rounded-md bg-accent px-2.5 py-0.5 text-xs font-bold text-primary">
                            Unit {unitNumber}
                          </span>
                          {examBadges.map((badge) => (
                            <Badge key={badge.exam} variant="neutral">
                              {badge.text}
                            </Badge>
                          ))}
                        </div>

                        {unit ? (
                          <h3 className="mt-2 text-base font-semibold text-foreground">
                            {unit.title}
                          </h3>
                        ) : (
                          <p className="mt-2 text-sm text-muted">
                            Unit {unitNumber} outline has not been published
                            yet.
                          </p>
                        )}
                      </div>

                      {unit && (
                        <div className="flex shrink-0 flex-wrap items-center gap-3 text-xs font-medium text-muted">
                          <span>
                            {unitMaterialCount}{" "}
                            {unitMaterialCount === 1 ? "material" : "materials"}
                          </span>
                          <span>·</span>
                          <span>
                            {unitYoutubeCount}{" "}
                            {unitYoutubeCount === 1 ? "video" : "videos"}
                          </span>
                        </div>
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
              subtitle={`Aligned to ${getExamCoverage("cat1").summary}.`}
              icon={
                <path d="M12 3l8 3v6c0 4.5-3.2 7.9-8 9-4.8-1.1-8-4.5-8-9V6l8-3Z" />
              }
              materials={cat1Materials}
              emptyMessage="Verified CAT 1 important question sets and unit notes for this subject will appear here once reviewed and published."
              revisionHref={`/subjects/${subject.slug}/revise?exam=cat1`}
            />

            {/* CAT 2 Important Questions */}
            <MaterialGroupSection
              id="cat-2"
              eyebrow="Second Internal"
              title="CAT 2 Important Questions"
              subtitle={`Aligned to ${getExamCoverage("cat2").summary}.`}
              icon={
                <path d="M9 12l2 2 4-4M12 3l8 3v6c0 4.5-3.2 7.9-8 9-4.8-1.1-8-4.5-8-9V6l8-3Z" />
              }
              materials={cat2Materials}
              emptyMessage="Verified CAT 2 important question sets and unit notes for this subject will appear here once reviewed and published."
              revisionHref={`/subjects/${subject.slug}/revise?exam=cat2`}
            />

            {/* Semester Examination */}
            <MaterialGroupSection
              id="semester-exam"
              eyebrow="Full Syllabus"
              title="Semester Examination"
              subtitle={`Comprehensive revision packs covering ${getExamCoverage("semester").summary}.`}
              icon={
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5V5a2 2 0 0 1 2-2h14v18H6.5A2.5 2.5 0 0 1 4 19.5Z" />
              }
              materials={semesterMaterials}
              emptyMessage="Consolidated semester examination reference packs and practice topics will appear here once published."
              revisionHref={`/subjects/${subject.slug}/revise?exam=semester`}
            />

            {/* Unit-wise Experience */}
            <section
              id="unit-wise"
              aria-labelledby="unit-wise-heading"
              className="scroll-mt-36"
            >
              <SectionHeading
                id="unit-wise"
                eyebrow="Detailed Breakdown"
                title="Unit-wise Study Materials"
                subtitle="Summaries, key topics, diagram notes, and unit-linked resources."
                icon={
                  <path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2V5Zm4 3h6M8 12h6" />
                }
              />

              {subject.units.length > 0 ? (
                <div className="space-y-6">
                  {subject.units.map((unit) => {
                    const unitMaterials = subject.materials.filter(
                      (material) => material.unitNumber === unit.number,
                    );
                    const unitPdfAndDocMaterials = unitMaterials.filter(
                      (m) => m.examCategory !== "preparation",
                    );
                    const unitPrepNotes = unitMaterials.filter(
                      (m) => m.examCategory === "preparation",
                    );
                    const unitVideos = subject.youtubeResources.filter(
                      (resource) => resource.unitNumber === unit.number,
                    );

                    return (
                      <Card key={unit.number} className="space-y-6 sm:p-7">
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex rounded-md bg-accent px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
                              Unit {unit.number}
                            </span>
                            {unit.isSample && (
                              <Badge variant="accent">Sample content</Badge>
                            )}
                          </div>

                          <h3 className="mt-3 text-xl font-bold text-foreground">
                            {unit.title}
                          </h3>

                          {unit.summary && (
                            <p className="mt-2 text-sm leading-6 text-muted">
                              {unit.summary}
                            </p>
                          )}
                        </div>

                        {unit.importantTopics.length > 0 && (
                          <UnitTopicsAccordion
                            unitNumber={unit.number}
                            topics={unit.importantTopics}
                          />
                        )}

                        {unit.diagramNotes.length > 0 && (
                          <div className="border-t border-border pt-5">
                            <UnitCategoryHeading
                              title="Diagram &amp; Flow Notes"
                              icon={<path d="M3 3h7v7H3V3Zm11 0h7v7h-7V3ZM14 14h7v7h-7v-7ZM3 14h7v7H3v-7Z" />}
                            />
                            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted">
                              {unit.diagramNotes.map((note) => (
                                <li key={note}>{note}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {unitPdfAndDocMaterials.length > 0 && (
                          <div className="border-t border-border pt-5">
                            <UnitCategoryHeading
                              title="PDF Materials"
                              icon={<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z" />}
                            />
                            <div className="mt-3 grid gap-4 sm:grid-cols-2">
                              {unitPdfAndDocMaterials.map((material) => (
                                <MaterialCard
                                  key={material.id}
                                  material={material}
                                />
                              ))}
                            </div>
                          </div>
                        )}

                        {unitPrepNotes.length > 0 && (
                          <div className="border-t border-border pt-5">
                            <UnitCategoryHeading
                              title="Preparation Notes"
                              icon={<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />}
                            />
                            <div className="mt-3 grid gap-4 sm:grid-cols-2">
                              {unitPrepNotes.map((material) => (
                                <MaterialCard
                                  key={material.id}
                                  material={material}
                                />
                              ))}
                            </div>
                          </div>
                        )}

                        {unitVideos.length > 0 && (
                          <div className="border-t border-border pt-5">
                            <UnitCategoryHeading
                              title="Related YouTube Resources"
                              icon={<path d="M22 12s0-4.5-.6-6.4a2.5 2.5 0 0 0-1.8-1.8C17.7 3.2 12 3.2 12 3.2s-5.7 0-7.6.6a2.5 2.5 0 0 0-1.8 1.8C2 7.5 2 12 2 12s0 4.5.6 6.4a2.5 2.5 0 0 0 1.8 1.8c1.9.6 7.6.6 7.6.6s5.7 0 7.6-.6a2.5 2.5 0 0 0 1.8-1.8C22 16.5 22 12 22 12ZM10 15V9l5 3-5 3Z" />}
                            />
                            <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
                              {unitVideos.map((video) => (
                                <YoutubeCard key={video.id} resource={video} />
                              ))}
                            </div>
                          </div>
                        )}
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
              icon={
                <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
              }
              materials={preparationMaterials}
              emptyMessage="Quick-revision sheets, formula references, and exam preparation guides for this subject will appear here once published."
            />

            {/* Recommended YouTube Resources */}
            <section
              id="youtube-resources"
              aria-labelledby="youtube-resources-heading"
              className="scroll-mt-36"
            >
              <SectionHeading
                id="youtube-resources"
                eyebrow="Video Walkthroughs"
                title="Recommended YouTube Resources"
                subtitle="Curated video lectures and topic playlists mapped to the syllabus."
                icon={
                  <path d="M22 12s0-4.5-.6-6.4a2.5 2.5 0 0 0-1.8-1.8C17.7 3.2 12 3.2 12 3.2s-5.7 0-7.6.6a2.5 2.5 0 0 0-1.8 1.8C2 7.5 2 12 2 12s0 4.5.6 6.4a2.5 2.5 0 0 0 1.8 1.8c1.9.6 7.6.6 7.6.6s5.7 0 7.6-.6a2.5 2.5 0 0 0 1.8-1.8C22 16.5 22 12 22 12ZM10 15V9l5 3-5 3Z" />
                }
              />

              {subject.youtubeResources.length > 0 ? (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {subject.youtubeResources.map((resource) => (
                    <YoutubeCard key={resource.id} resource={resource} />
                  ))}
                </div>
              ) : (
                <EmptySectionState message="Vetted YouTube lecture playlists and topic walkthroughs for this subject will appear here once published." />
              )}
            </section>
          </div>

          {/* Sticky Sidebar (desktop) / Compact Block (mobile/tablet) */}
          <aside className="space-y-5 lg:sticky lg:top-36">
            <UnitProgressChecklist
              subjectSlug={subject.slug}
              units={subject.units.map((u) => ({
                unitNumber: u.number,
                title: u.title,
                topics: u.importantTopics,
              }))}
            />

            <Card>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Exam Coverage Summary
              </p>

              <div className="mt-4 space-y-3">
                {examTypes.map((exam) => {
                  const coverage = getExamCoverage(exam);
                  const coveredUnits = getExamUnits(subject, exam);
                  return (
                    <div
                      key={exam}
                      className="rounded-lg border border-border bg-background p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-primary">
                          {coverage.label}
                        </p>
                        <Link
                          href={`/subjects/${subject.slug}/revise?exam=${exam}`}
                          className="text-[11px] font-semibold text-primary underline underline-offset-4 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                        >
                          Revise →
                        </Link>
                      </div>
                      <p className="mt-1 text-xs font-medium text-foreground">
                        {coverage.summary}
                      </p>
                      {coveredUnits.length > 0 && (
                        <p className="mt-1 text-[11px] text-muted">
                          {coveredUnits.length}{" "}
                          {coveredUnits.length === 1
                            ? "unit published"
                            : "units published"}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                On This Page
              </p>
              <ul className="mt-3 space-y-2 text-sm">
                {[
                  { href: "#syllabus-coverage", label: "5-Unit Syllabus" },
                  { href: "#cat-1", label: "CAT 1 Important Questions" },
                  { href: "#cat-2", label: "CAT 2 Important Questions" },
                  { href: "#semester-exam", label: "Semester Examination" },
                  { href: "#unit-wise", label: "Unit-wise Materials" },
                  { href: "#preparation-notes", label: "Preparation Notes" },
                  { href: "#youtube-resources", label: "YouTube Resources" },
                ].map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="block rounded-md px-2 py-1 text-muted transition hover:bg-surface-subtle hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="border-accent-border bg-accent/50 shadow-none">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Academic Disclaimer
              </p>
              <p className="mt-2 text-xs font-medium leading-5 text-foreground">
                {IMPORTANT_QUESTIONS_DISCLAIMER}
              </p>
            </Card>
          </aside>
        </div>
      </Container>
    </div>
  );
}
