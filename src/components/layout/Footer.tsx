import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Container } from "@/components/ui/Container";
import { getExamCoverage } from "@/data/subjects";
import { IMPORTANT_QUESTIONS_DISCLAIMER } from "@/lib/constants/disclaimer";
import type { ExamType } from "@/types/subject";

export function Footer() {
  const examTracks: ExamType[] = ["cat1", "cat2", "semester"];

  return (
    <footer className="border-t border-border bg-surface text-foreground">
      <Container>
        <div className="py-6 lg:py-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12">
            {/* Brand */}
            <div className="lg:col-span-5">
              <Logo variant="dark" size="sm" href="/" />
              <p className="mt-2 max-w-sm text-sm leading-5 text-muted">
                Academic study resources for CSE students, organized by subject,
                unit, and examination track.
              </p>
            </div>

            {/* Navigation */}
            <nav aria-label="Footer" className="lg:col-span-3">
              <ul className="space-y-1.5 text-sm text-muted">
                <li>
                  <Link
                    href="/subjects"
                    className="rounded-sm transition duration-150 hover:text-primary hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    Browse Subjects
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#exam-tracks"
                    className="rounded-sm transition duration-150 hover:text-primary hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    Exam Preparation Tracks
                  </Link>
                </li>
                <li>
                  <Link
                    href="/about"
                    className="rounded-sm transition duration-150 hover:text-primary hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    About &amp; Team
                  </Link>
                </li>
              </ul>
            </nav>

            {/* Exam Coverage */}
            <div className="lg:col-span-4">
              <ul className="space-y-1.5 text-sm text-muted">
                {examTracks.map((exam) => {
                  const coverage = getExamCoverage(exam);
                  return (
                    <li key={exam} className="leading-5">
                      <span className="font-semibold text-foreground">
                        {coverage.label}:
                      </span>{" "}
                      <span>{coverage.summary}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Disclaimer */}
          <p className="mt-5 flex items-start gap-2 border-t border-border pt-4 text-xs leading-5 text-muted">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4M12 8h.01" />
            </svg>
            <span>{IMPORTANT_QUESTIONS_DISCLAIMER}</span>
          </p>

          {/* Bottom Row */}
          <div className="mt-3 flex flex-col justify-between gap-2 text-xs text-muted sm:flex-row sm:items-center">
            <p>Project_R · CSE Department Study Resource Hub</p>
            <a
              href="#"
              aria-label="Back to top of page"
              className="inline-flex items-center gap-1 self-start rounded-sm font-medium text-muted transition duration-150 hover:text-primary hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:self-auto"
            >
              <span>Back to top</span>
              <span aria-hidden="true">↑</span>
            </a>
          </div>
        </div>
      </Container>
    </footer>
  );
}
