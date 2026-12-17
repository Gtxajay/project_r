import { SubjectSearch } from "@/components/subjects/SubjectSearch";
import { getPublishedSubjects } from "@/lib/subjects/queries";

export const dynamic = "force-dynamic";

const features = [
  {
    title: "Unit-wise Notes",
    description:
      "Every subject is broken down unit by unit, so you always know exactly what to study next.",
    icon: (
      <path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2V5Zm4 3h6M8 12h6" />
    ),
  },
  {
    title: "CAT 1 & CAT 2 Prep",
    description:
      "Focused preparation topics for each continuous assessment test, arranged by priority.",
    icon: <path d="M9 12l2 2 4-4M12 3l8 3v6c0 4.5-3.2 7.9-8 9-4.8-1.1-8-4.5-8-9V6l8-3Z" />,
  },
  {
    title: "One Organized Place",
    description:
      "Syllabus topics and subject resources together, so you spend less time searching.",
    icon: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />,
  },
];

export default async function Home() {
  const subjects = await getPublishedSubjects();

  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Decorative background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <div className="absolute -top-24 left-1/2 h-112 w-4xl -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -right-24 top-40 h-72 w-72 rounded-full bg-accent blur-3xl" />
          <div
            className="absolute inset-0 opacity-[0.35]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
              backgroundSize: "28px 28px",
              color: "var(--color-border, #e5e7eb)",
              maskImage:
                "radial-gradient(ellipse at top, black 30%, transparent 75%)",
              WebkitMaskImage:
                "radial-gradient(ellipse at top, black 30%, transparent 75%)",
            }}
          />
        </div>

        <div className="mx-auto max-w-7xl px-6 pb-20 pt-16 sm:pt-24 lg:px-8 lg:pb-28 lg:pt-32">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent-border bg-accent px-4 py-1.5 text-sm font-medium text-primary shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
              </span>
              CSE Academic Resource Hub
            </span>

            <h1 className="mt-8 text-4xl font-bold leading-[1.1] tracking-tight text-foreground sm:text-5xl lg:text-7xl">
              Everything you need
              <br />
              to prepare <span className="text-primary">better.</span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-muted sm:text-lg">
              Organize your semester with unit-wise study notes, CAT 1 and
              CAT 2 preparation topics, and subject resources in one
              structured place.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <a
                href="#subjects"
                className="group inline-flex items-center gap-2 rounded-xl bg-primary px-7 py-3.5 font-semibold text-white shadow-lg shadow-primary/25 transition hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                Explore Subjects
                <span
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-1"
                >
                  →
                </span>
              </a>

              <a
                href="#about"
                className="inline-flex items-center rounded-xl border border-border bg-white px-7 py-3.5 font-semibold text-foreground transition hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                Learn More
              </a>
            </div>

            {/* Stats */}
            <dl className="mx-auto mt-16 grid max-w-xl grid-cols-3 gap-6 border-t border-border pt-8">
              <div>
                <dt className="text-sm text-muted">Subjects</dt>
                <dd className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">
                  {subjects.length}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Exam Tracks</dt>
                <dd className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">
                  CAT 1 &amp; 2
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Format</dt>
                <dd className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">
                  Unit-wise
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="mx-auto max-w-7xl px-6 pb-20 lg:px-8 lg:pb-28">
        <div className="grid gap-6 md:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group rounded-2xl border border-border bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-accent-border hover:shadow-lg"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-primary transition group-hover:bg-primary group-hover:text-white">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-6 w-6"
                  aria-hidden="true"
                >
                  {feature.icon}
                </svg>
              </div>
              <h3 className="mt-5 text-lg font-semibold text-foreground">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-7 text-muted">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Subjects Section */}
      <section
        id="subjects"
        className="scroll-mt-20 border-y border-border bg-surface py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">
              Subjects
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Find your subject, start preparing.
            </h2>
            <p className="mt-3 leading-7 text-muted">
              Search by subject name to jump straight to notes and
              exam topics.
            </p>
          </div>

          {subjects.length > 0 ? (
            <SubjectSearch subjects={subjects} />
          ) : (
            <div className="rounded-xl border border-border bg-background px-6 py-12 text-center">
              <p className="text-base font-medium text-foreground">
                No published subjects are available right now.
              </p>
              <p className="mt-2 text-sm text-muted">
                Subjects and study materials will appear here once they are
                reviewed and published for the semester.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="scroll-mt-20 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-primary px-8 py-12 text-white shadow-xl sm:px-14 sm:py-16">
            {/* Decorative circles */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 right-24 h-56 w-56 rounded-full bg-white/5"
            />

            <div className="relative">
              <p className="text-sm font-semibold uppercase tracking-wider text-accent">
                About Project_R
              </p>

              <h2 className="mt-4 max-w-2xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                Making academic resources easier to find.
              </h2>

              <p className="mt-5 max-w-2xl leading-8 text-white/85">
                Project_R brings unit-wise notes, syllabus topics, and exam
                preparation materials together for CSE students in an
                organized space, helping you spend less time searching and
                more time studying.
              </p>

              <p className="mt-8 max-w-2xl border-t border-white/20 pt-5 text-sm leading-6 text-white/75">
                <span className="font-semibold text-white">Note:</span>{" "}
                Important questions are carefully selected
                preparation resources based on previous exam patterns and
                subject insights. They are intended to
                guide your preparation, not guarantee examination questions.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}