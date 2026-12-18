import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Badge, Card, Container, buttonClasses } from "@/components/ui";
import { FEATURED_LEAD, TEAM_MEMBERS } from "@/data/team";
import { IMPORTANT_QUESTIONS_DISCLAIMER } from "@/lib/constants/disclaimer";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about Project_R, Knowledge Lead Raghul, and the contributors organizing CSE study materials and exam preparation resources.",
};

export default function AboutPage() {
  return (
    <div>
      {/* 1. Intro Band */}
      <section
        aria-labelledby="about-hero-heading"
        className="relative overflow-hidden py-14 sm:py-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <div className="absolute -top-24 right-0 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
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
          <div className="max-w-3xl">
            <span className="inline-flex items-center rounded-full border border-highlight-border bg-highlight px-3.5 py-1 text-xs font-semibold text-highlight-foreground">
              About Project_R
            </span>
            <h1
              id="about-hero-heading"
              className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl"
            >
              Structured academic resources, built for clarity.
            </h1>
            <p className="mt-4 text-base leading-7 text-muted sm:text-lg">
              A student-focused academic initiative organizing CSE unit-wise
              notes, exam preparation topics, and verified study materials in
              one place.
            </p>
          </div>
        </Container>
      </section>

      {/* 2. Featured: Raghul */}
      <section
        aria-labelledby="featured-lead-heading"
        className="border-y border-border bg-surface py-14 sm:py-20"
      >
        <Container>
          <div className="grid items-center gap-8 md:grid-cols-[340px_1fr] lg:grid-cols-[380px_1fr] lg:gap-12">
            <div className="mx-auto w-full max-w-[280px] md:mx-0 md:max-w-none">
              <div className="overflow-hidden rounded-2xl border border-border bg-background shadow-sm ring-4 ring-accent">
                <Image
                  src={FEATURED_LEAD.imageSrc}
                  alt={FEATURED_LEAD.imageAlt}
                  width={512}
                  height={512}
                  sizes="(min-width: 1024px) 380px, (min-width: 768px) 340px, 280px"
                  priority
                  unoptimized
                  className="aspect-square w-full object-cover"
                />
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Featured Lead
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <h2
                  id="featured-lead-heading"
                  className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
                >
                  {FEATURED_LEAD.name}
                </h2>
                <Badge variant="accent">{FEATURED_LEAD.role}</Badge>
              </div>

              {FEATURED_LEAD.description && (
                <p className="mt-4 max-w-2xl text-base leading-7 text-muted">
                  {FEATURED_LEAD.description}
                </p>
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* 3. About Raghul */}
      <section aria-labelledby="about-raghul-heading" className="py-14 sm:py-20">
        <Container>
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Academic Contribution
            </p>
            <h2
              id="about-raghul-heading"
              className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            >
              About {FEATURED_LEAD.name}
            </h2>
            <p className="text-base leading-7 text-muted">
              {FEATURED_LEAD.name} is the mastermind behind many clever ideas, always finding creative ways to get things done without getting caught.
              his confidence and problem-solving skills are always running at full capacity.

              He also has a unique talent for predicting the future, with an impressive success rate of approximately 10%!

            </p>
            <p className="text-base leading-7 text-muted">
              His work centers on curating important questions aligned to CAT 1,
              CAT 2, and semester exam portions, sharing useful study
              resources, and helping students prepare effectively through
              structured academic guidance.
            </p>
          </div>
        </Container>
      </section>

      {/* 4. Our Team */}
      <section
        aria-labelledby="our-team-heading"
        className="border-y border-border bg-surface py-14 sm:py-20"
      >
        <Container>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Contributors
            </p>
            <h2
              id="our-team-heading"
              className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            >
              Our Team
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM_MEMBERS.map((member) => (
              <Card
                key={member.id}
                interactive
                className="relative flex h-full flex-col overflow-hidden bg-background p-5 pt-6"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-0.75 bg-primary/80"
                />

                <div className="overflow-hidden rounded-lg border border-border bg-surface">
                  <Image
                    src={member.imageSrc}
                    alt={member.imageAlt}
                    width={512}
                    height={512}
                    sizes="(min-width: 1024px) 260px, (min-width: 640px) 45vw, 90vw"
                    loading="lazy"
                    unoptimized
                    className="aspect-square w-full object-cover"
                  />
                </div>

                <h3 className="mt-4 text-base font-semibold text-foreground">
                  {member.name}
                </h3>
                <p className="mt-1 text-sm leading-6 text-muted">
                  {member.role}
                </p>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* 5. Purpose Note */}
      <section aria-labelledby="purpose-note-heading" className="py-14 sm:py-20">
        <Container>
          <Card className="bg-surface-subtle/60 shadow-none">
            <h2
              id="purpose-note-heading"
              className="text-lg font-semibold text-foreground"
            >
              About Project_R
            </h2>

            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
              Project_R brings unit-wise notes, syllabus topics, and exam
              preparation materials together for CSE students in an organized
              space, helping you spend less time searching and more time
              studying.
            </p>

            <p className="mt-4 border-t border-border pt-4 text-sm font-medium text-foreground">
              {IMPORTANT_QUESTIONS_DISCLAIMER}
            </p>

            <div className="mt-5">
              <Link
                href="/#subjects"
                className={buttonClasses({ variant: "secondary", size: "sm" })}
              >
                <span>Explore Subjects</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </Card>
        </Container>
      </section>
    </div>
  );
}
