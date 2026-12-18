import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MaterialCard } from "@/components/materials/MaterialCard";
import { PrintRevisionButton } from "@/components/subjects/PrintRevisionButton";
import { YoutubeCard } from "@/components/subjects/YoutubeCard";
import { Badge, Card, Container, EmptyState } from "@/components/ui";
import { getExamCoverage, getExamUnits } from "@/data/subjects";
import { IMPORTANT_QUESTIONS_DISCLAIMER } from "@/lib/constants/disclaimer";
import { getPublishedSubjectBySlug } from "@/lib/subjects/queries";
import type { ExamType, UnitPortion } from "@/types/subject";

export const revalidate = 300;

interface RevisePageProps {
  params: Promise<{ subject: string }>;
  searchParams: Promise<{ exam?: string }>;
}

const VALID_EXAMS: readonly ExamType[] = ["cat1", "cat2", "semester"];

const PORTION_LABELS: Record<UnitPortion, string> = {
  full: "Full unit",
  "first-half": "First half",
  "second-half": "Second half",
};

function parseExamParam(raw?: string): ExamType {
  if (raw && (VALID_EXAMS as readonly string[]).includes(raw)) {
    return raw as ExamType;
  }
  return "cat1";
}

export async function generateMetadata({
  params,
  searchParams,
}: RevisePageProps): Promise<Metadata> {
  const { subject: slug } = await params;
  const { exam: rawExam } = await searchParams;
  const subject = await getPublishedSubjectBySlug(slug);

  if (!subject) {
    return { title: "Revision Mode Not Found" };
  }

  const exam = parseExamParam(rawExam);
  const coverage = getExamCoverage(exam);

  return {
    title: `${subject.name} — ${coverage.label} Revision`,
    description: `Focused ${coverage.label} revision sheet for ${subject.name} (${coverage.summary}).`,
  };
}

export default async function SubjectRevisePage({
  params,
  searchParams,
}: RevisePageProps) {
  const { subject: slug } = await params;
  const { exam: rawExam } = await searchParams;
  const subject = await getPublishedSubjectBySlug(slug);

  if (!subject) {
    notFound();
  }

  const exam = parseExamParam(rawExam);
  const coverage = getExamCoverage(exam);
  const examUnits = getExamUnits(subject, exam);
  const coveredUnitNumbers = new Set(
    coverage.units.map((item) => item.unitNumber),
  );

  const relevantMaterials = subject.materials.filter((material) => {
    if (material.examCategory === exam) return true;
    if (
      material.unitNumber !== undefined &&
      coveredUnitNumbers.has(material.unitNumber) &&
      (material.examCategory === "unit" ||
        material.examCategory === "preparation")
    ) {
      return true;
    }
    return false;
  });

  const relevantVideos = subject.youtubeResources.filter((resource) => {
    if (resource.examCategory === exam) return true;
    if (
      resource.unitNumber !== undefined &&
      coveredUnitNumbers.has(resource.unitNumber)
    ) {
      return true;
    }
    return false;
  });

  const hasAnyContent =
    examUnits.length > 0 ||
    relevantMaterials.length > 0 ||
    relevantVideos.length > 0;

  return (
    <div className="min-h-screen bg-background pb-16">
      {/* Slim Distraction-Free Header */}
      <div className="no-print sticky top-0 z-20 border-b border-border bg-surface/95 backdrop-blur-xs">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-3 py-3.5">
            <div className="flex min-w-0 items-center gap-3">
              <Link
                href={`/subjects/${subject.slug}`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground transition hover:border-border-hover hover:bg-accent hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span aria-hidden="true">←</span>
                <span>Back to subject</span>
              </Link>

              <p className="truncate text-sm font-semibold text-foreground">
                {subject.name}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <nav aria-label="Switch exam track" className="flex items-center gap-1.5">
                {VALID_EXAMS.map((tab) => {
                  const tabCoverage = getExamCoverage(tab);
                  const active = tab === exam;
                  return (
                    <Link
                      key={tab}
                      href={`/subjects/${subject.slug}/revise?exam=${tab}`}
                      aria-current={active ? "page" : undefined}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                        active
                          ? "border-primary bg-primary text-white"
                          : "border-border bg-background text-foreground hover:border-border-hover hover:bg-accent hover:text-primary"
                      }`}
                    >
                      {tabCoverage.label}
                    </Link>
                  );
                })}
              </nav>

              <PrintRevisionButton />
            </div>
          </div>
        </Container>
      </div>

      {/* Revision Content */}
      <Container className="mt-8 space-y-10">
        <div className="border-b border-border pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">Revision Mode</Badge>
            <Badge variant="neutral">{coverage.label}</Badge>
            <Badge variant="neutral">Semester {subject.semester}</Badge>
            <Badge variant="neutral">{subject.academicYear}</Badge>
          </div>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {subject.name} — {coverage.label}
          </h1>
          <p className="mt-2 text-sm font-medium text-muted">
            Syllabus scope: {coverage.summary}
          </p>
        </div>

        {!hasAnyContent ? (
          <EmptyState
            title={`No ${coverage.label} revision content published yet.`}
            description="Units, study materials, and YouTube resources for this exam track will appear here once they are published."
          />
        ) : (
          <>
            {examUnits.length > 0 && (
              <section aria-labelledby="revise-units-heading" className="space-y-4">
                <h2
                  id="revise-units-heading"
                  className="text-xl font-bold tracking-tight text-foreground"
                >
                  Units in Scope
                </h2>

                <div className="space-y-4">
                  {examUnits.map(({ unit, portion }) => (
                    <Card key={unit.number} className="print-avoid-break space-y-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="accent">Unit {unit.number}</Badge>
                        <Badge variant="neutral">{PORTION_LABELS[portion]}</Badge>
                      </div>

                      <div>
                        <h3 className="text-lg font-bold text-foreground">
                          {unit.title}
                        </h3>
                        {unit.summary && (
                          <p className="mt-1.5 text-sm leading-6 text-muted">
                            {unit.summary}
                          </p>
                        )}
                      </div>

                      {unit.importantTopics.length > 0 && (
                        <div className="border-t border-border pt-4">
                          <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
                            Important Topics
                          </p>
                          <div className="mt-2.5 flex flex-wrap gap-2">
                            {unit.importantTopics.map((topic) => (
                              <span
                                key={topic}
                                className="rounded-lg border border-border bg-background px-3 py-1 text-xs font-medium text-foreground"
                              >
                                {topic}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {unit.diagramNotes.length > 0 && (
                        <div className="border-t border-border pt-4">
                          <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
                            Diagram &amp; Flow Notes
                          </p>
                          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
                            {unit.diagramNotes.map((note) => (
                              <li key={note}>{note}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </Card>
                  ))}
                </div>
              </section>
            )}

            {relevantMaterials.length > 0 && (
              <section
                aria-labelledby="revise-materials-heading"
                className="space-y-4"
              >
                <h2
                  id="revise-materials-heading"
                  className="text-xl font-bold tracking-tight text-foreground"
                >
                  Published Study Materials
                </h2>
                <div className="grid gap-5 sm:grid-cols-2">
                  {relevantMaterials.map((material) => (
                    <MaterialCard key={material.id} material={material} />
                  ))}
                </div>
              </section>
            )}

            {relevantVideos.length > 0 && (
              <section
                aria-labelledby="revise-youtube-heading"
                className="no-print space-y-4"
              >
                <h2
                  id="revise-youtube-heading"
                  className="text-xl font-bold tracking-tight text-foreground"
                >
                  Related YouTube Resources
                </h2>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {relevantVideos.map((resource) => (
                    <YoutubeCard key={resource.id} resource={resource} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        <Card className="border-accent-border bg-accent/50 shadow-none">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Academic Disclaimer
          </p>
          <p className="mt-1.5 text-xs font-medium leading-5 text-foreground">
            {IMPORTANT_QUESTIONS_DISCLAIMER}
          </p>
        </Card>
      </Container>
    </div>
  );
}
