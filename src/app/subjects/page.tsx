import type { Metadata } from "next";
import Link from "next/link";
import { SubjectSearch } from "@/components/subjects/SubjectSearch";
import { Badge, Container, EmptyState, buttonClasses } from "@/components/ui";
import { getPublishedSubjects } from "@/lib/subjects/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Subjects",
  description:
    "Browse published CSE subjects, filter by semester, and open unit-wise study materials and exam preparation resources.",
};

export default async function SubjectsPage() {
  const subjects = await getPublishedSubjects();

  return (
    <div>
      <section className="border-b border-border bg-surface py-12 sm:py-16">
        <Container>
          <div className="max-w-3xl">
            <Badge variant="accent">Subject Catalog</Badge>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Explore academic subjects
            </h1>

            <p className="mt-4 text-base leading-7 text-muted sm:text-lg">
              Filter by semester or search by subject name to access unit-wise
              notes, CAT 1 and CAT 2 preparation resources, and verified PDFs.
            </p>
          </div>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container>
          {subjects.length > 0 ? (
            <SubjectSearch subjects={subjects} />
          ) : (
            <EmptyState
              title="No subjects have been published yet."
              description="Subjects and study materials will appear here once they are reviewed and published for the semester."
              action={
                <Link
                  href="/"
                  className={buttonClasses({ variant: "secondary", size: "sm" })}
                >
                  Back to Home
                </Link>
              }
            />
          )}
        </Container>
      </section>
    </div>
  );
}
