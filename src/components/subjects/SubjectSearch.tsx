"use client";

import { useRef, useState } from "react";
import type { Subject } from "@/types/subject";
import { SubjectCard } from "./SubjectCard";

interface SubjectSearchProps {
  subjects: Subject[];
}

export function SubjectSearch({ subjects }: SubjectSearchProps) {
  const [search, setSearch] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const normalizedQuery = search.trim().toLowerCase();

  const filteredSubjects = subjects.filter((subject) => {
    if (!normalizedQuery) return true;
    const searchable =
      `${subject.name} ${subject.category} sem ${subject.semester} semester ${subject.semester}`.toLowerCase();
    return searchable.includes(normalizedQuery);
  });

  function handleClear() {
    setSearch("");
    inputRef.current?.focus();
  }

  const resultsMessage = normalizedQuery
    ? `Showing ${filteredSubjects.length} of ${subjects.length} ${subjects.length === 1 ? "subject" : "subjects"} for "${search.trim()}"`
    : `Showing all ${subjects.length} ${subjects.length === 1 ? "subject" : "subjects"}`;

  return (
    <div>
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            Browse Resources
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground">
            Explore Subjects
          </h2>

          <p className="mt-3 text-muted">
            Find study materials organized by subject and semester.
          </p>
        </div>

        <div className="w-full sm:max-w-sm">
          <label
            htmlFor="subject-search"
            className="mb-2 block text-sm font-medium text-foreground"
          >
            Search subjects
          </label>

          <div className="flex items-center gap-3 rounded-lg border border-border bg-background px-4 py-3 transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
            <span aria-hidden="true" className="text-muted">
              ⌕
            </span>

            <input
              ref={inputRef}
              id="subject-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search Java, DBMS, Sem 3..."
              className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted"
            />
          </div>
        </div>
      </div>

      <p
        aria-live="polite"
        className="mt-6 text-sm font-medium text-muted"
      >
        {resultsMessage}
      </p>

      {filteredSubjects.length > 0 ? (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSubjects.map((subject) => (
            <SubjectCard key={subject.slug} subject={subject} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-xl border border-border bg-background px-6 py-12 text-center">
          <p className="text-base font-medium text-foreground">
            No matching subjects found for &ldquo;{search.trim()}&rdquo;.
          </p>
          <p className="mt-2 text-sm text-muted">
            Try searching by subject name, category, or semester (for example,
            &ldquo;Sem 3&rdquo;).
          </p>
          <button
            type="button"
            onClick={handleClear}
            className="mt-5 inline-flex items-center rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-primary transition hover:border-border-hover hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Clear search
          </button>
        </div>
      )}
    </div>
  );
}
