import Link from "next/link";
import type { Subject } from "@/types/subject";

interface SubjectCardProps {
  subject: Subject;
}

export function SubjectCard({ subject }: SubjectCardProps) {
  const badgeCode = subject.name.slice(0, 2).toUpperCase();

  return (
    <Link
      href={`/subjects/${subject.slug}`}
      className="group flex flex-col justify-between rounded-xl border border-border bg-surface p-7 transition duration-200 hover:-translate-y-1 hover:border-border-hover hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <div>
        <div className="flex items-center justify-between">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent text-sm font-bold text-primary">
            {badgeCode}
          </div>

          <span className="rounded-full bg-background px-3 py-1 text-xs font-medium text-muted">
            Semester {subject.semester}
          </span>
        </div>

        <p className="mt-7 text-xs font-semibold uppercase tracking-wider text-primary">
          {subject.category}
        </p>

        <h3 className="mt-2 text-xl font-bold text-foreground">
          {subject.name}
        </h3>

        <p className="mt-3 text-sm leading-7 text-muted">
          {subject.description}
        </p>
      </div>

      <div className="mt-6 flex items-center gap-1.5 text-sm font-semibold text-primary">
        <span>View subject</span>
        <span
          aria-hidden="true"
          className="transition-transform duration-200 group-hover:translate-x-1"
        >
          →
        </span>
      </div>
    </Link>
  );
}
