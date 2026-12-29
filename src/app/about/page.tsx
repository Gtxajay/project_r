import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Badge, Card, Container, buttonClasses } from "@/components/ui";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { FEATURED_LEAD, TEAM_MEMBERS } from "@/data/team";
import { IMPORTANT_QUESTIONS_DISCLAIMER } from "@/lib/constants/disclaimer";

const NUMBER_WORDS: readonly string[] = [
  "Zero",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
];

function formatTeamCount(count: number): string {
  return NUMBER_WORDS[count] ?? String(count);
}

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
          <div className="grid items-center gap-10 md:grid-cols-[340px_1fr] lg:grid-cols-[380px_1fr] lg:gap-14">
            <div className="relative mx-auto w-full max-w-[280px] pb-3 pr-3 md:mx-0 md:max-w-none">
              <div
                aria-hidden="true"
                className="absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-2xl border border-accent-border bg-accent/80"
              />
              <div className="relative overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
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
                <figure className="mt-6 border-l-2 border-primary/70 pl-5">
                  <svg
                    viewBox="0 0 32 24"
                    fill="currentColor"
                    aria-hidden="true"
                    className="mb-2 h-6 w-8 text-primary/20"
                  >
                    <path d="M11.6 0C5.4 2.8 1.4 8.2 1.4 14.8 1.4 19.8 4.6 23.2 8.8 23.2c3.4 0 6-2.5 6-5.8 0-3.2-2.4-5.6-5.6-5.6-.7 0-1.4.1-2 .3.7-3.4 2.8-6.4 6.2-8.4L11.6 0Zm16.6 0C22 2.8 18 8.2 18 14.8c0 5 3.2 8.4 7.4 8.4 3.4 0 6-2.5 6-5.8 0-3.2-2.4-5.6-5.6-5.6-.7 0-1.4.1-2 .3.7-3.4 2.8-6.4 6.2-8.4L28.2 0Z" />
                  </svg>
                  <blockquote className="max-w-2xl text-xl font-medium italic leading-snug tracking-tight text-foreground sm:text-2xl">
                    {FEATURED_LEAD.quoteIsOwnWords
                      ? `“${FEATURED_LEAD.description}”`
                      : FEATURED_LEAD.description}
                  </blockquote>
                  {FEATURED_LEAD.quoteIsOwnWords && (
                    <figcaption className="mt-3 text-xs font-semibold uppercase tracking-wider text-muted">
                      — {FEATURED_LEAD.name}, {FEATURED_LEAD.role}
                    </figcaption>
                  )}
                </figure>
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* 3. About Raghul */}
      <section
        id="about-raghul"
        aria-labelledby="about-raghul-heading"
        className="scroll-mt-20 py-16 sm:py-20"
      >
        <Container>
          <ScrollReveal>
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
                Raghul is the mastermind behind many clever ideas,
                always finding creative ways to get things done. His confidence and problem-solving skills are always running at full capacity. He also has a unique talent for predicting the future,
                with an impressive success rate.
              </p>
              <p className="text-base leading-7 text-muted">
                His work centers on curating important questions aligned to CAT 1,
                CAT 2, and semester exam portions, sharing useful study
                resources, and helping students prepare effectively through
                structured academic guidance.
              </p>
            </div>
          </ScrollReveal>
        </Container>
      </section>

      {/* 4. Our Team */}
      <section
        id="team"
        aria-labelledby="our-team-heading"
        className="scroll-mt-20 border-y border-border bg-surface-subtle/40 py-16 sm:py-20"
      >
        <Container>
          <ScrollReveal>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Contributors
              </p>
              <h2
                id="our-team-heading"
                className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
              >
                Meet the team
              </h2>
              <p className="mt-2 text-sm text-muted sm:text-base">
                {formatTeamCount(TEAM_MEMBERS.length)} students building
                Project_R.
              </p>
            </div>
          </ScrollReveal>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM_MEMBERS.map((member, index) => {
              const isPlaceholder = member.imageSrc.endsWith("-placeholder.svg");
              const initial = member.name.trim().slice(0, 1).toUpperCase();

              return (
                <ScrollReveal key={member.id} delayMs={index * 70}>
                  <article className="group flex h-full flex-col rounded-2xl border border-border bg-surface p-6 shadow-xs transition-[transform,box-shadow,border-color] duration-[250ms] ease-out motion-reduce:transition-none [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:border-border-hover [@media(hover:hover)]:hover:shadow-md motion-reduce:[@media(hover:hover)]:hover:translate-y-0">
                    <div className="overflow-hidden rounded-xl border border-border bg-background">
                      {isPlaceholder ? (
                        <div
                          role="img"
                          aria-label={member.imageAlt}
                          className="flex aspect-square w-full items-center justify-center bg-primary text-4xl font-bold tracking-tight text-white transition-transform duration-[250ms] ease-out motion-reduce:transition-none [@media(hover:hover)]:group-hover:scale-[1.03] motion-reduce:[@media(hover:hover)]:group-hover:scale-100"
                        >
                          <span aria-hidden="true">{initial}</span>
                        </div>
                      ) : (
                        <Image
                          src={member.imageSrc}
                          alt={member.imageAlt}
                          width={512}
                          height={512}
                          sizes="(min-width: 1024px) 260px, (min-width: 640px) 45vw, 90vw"
                          loading="lazy"
                          decoding="async"
                          unoptimized
                          style={
                            member.objectPosition
                              ? { objectPosition: member.objectPosition }
                              : undefined
                          }
                          className="aspect-square w-full object-cover transition-transform duration-[250ms] ease-out motion-reduce:transition-none [@media(hover:hover)]:group-hover:scale-[1.03] motion-reduce:[@media(hover:hover)]:group-hover:scale-100"
                        />
                      )}
                    </div>

                    <h3 className="mt-5 text-lg font-semibold tracking-tight text-foreground">
                      {member.name}
                    </h3>

                    <span className="mt-2 inline-flex w-fit items-center rounded-full border border-accent-border bg-accent px-3 py-1 text-xs font-medium leading-snug text-accent-foreground">
                      {member.role}
                    </span>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        </Container>
      </section>

      {/* 5. Purpose Note */}
      <section
        id="purpose"
        aria-labelledby="purpose-note-heading"
        className="scroll-mt-20 py-16 sm:py-20"
      >
        <Container>
          <ScrollReveal>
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
          </ScrollReveal>
        </Container>
      </section>
    </div>
  );
}
