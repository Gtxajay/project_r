import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import type { Subject } from "@/types/subject";

interface SubjectCardProps {
  subject: Subject;
}

export function SubjectCard({ subject }: SubjectCardProps) {
  const badgeCode = subject.name.slice(0, 2).toUpperCase();

  return (
    <Link
      href={`/subjects/${subject.slug}`}
      className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-border bg-surface p-6 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-border-hover hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[3px] bg-primary/80 transition-colors group-hover:bg-primary"
      />

      <div>
        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent text-sm font-bold text-primary transition-colors group-hover:bg-primary group-hover:text-white">
            {badgeCode}
          </div>

          <Badge variant="neutral">Semester {subject.semester}</Badge>
        </div>

        <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-primary">
          {subject.category}
        </p>

        <h3 className="mt-1.5 text-xl font-bold tracking-tight text-foreground">
          {subject.name}
        </h3>

        <p className="mt-2.5 text-sm leading-6 text-muted">
          {subject.description}
        </p>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-sm font-semibold text-primary">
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
