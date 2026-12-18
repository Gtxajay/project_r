import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Container } from "@/components/ui/Container";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <Container>
        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo variant="dark" size="sm" href="/" />
            <p className="mt-2.5 max-w-sm text-sm leading-6 text-muted">
              Academic study materials for CSE students — organized by subject,
              unit, and examination track.
            </p>
            <p className="mt-4 max-w-sm text-xs leading-5 text-muted">
              Important questions are preparation resources, not predictions of
              the examination paper.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Navigation
            </p>
            <ul className="mt-3 space-y-2.5 text-sm text-muted">
              <li>
                <Link
                  href="/#subjects"
                  className="rounded-sm transition hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  Browse Subjects
                </Link>
              </li>
              <li>
                <Link
                  href="/#exam-tracks"
                  className="rounded-sm transition hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  Exam Preparation Tracks
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="rounded-sm transition hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  About &amp; Team
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Exam Coverage
            </p>
            <ul className="mt-3 space-y-2.5 text-sm text-muted">
              <li>CAT 1 · Units 1, 2 &amp; half of Unit 3</li>
              <li>CAT 2 · Half of Unit 3, Units 4 &amp; 5</li>
              <li>Semester Exam · Units 1–5</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border py-5 text-xs text-muted">
          Project_R · CSE Department Study Resource Hub
        </div>
      </Container>
    </footer>
  );
}
