"use client";

import { useRef, useState } from "react";
import { Button, EmptyState, Input, Label } from "@/components/ui";
import type { Subject } from "@/types/subject";
import { SubjectCard } from "./SubjectCard";

interface SubjectSearchProps {
  subjects: Subject[];
}

export function SubjectSearch({ subjects }: SubjectSearchProps) {
  const [search, setSearch] = useState("");
  const [selectedSemester, setSelectedSemester] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const availableSemesters = Array.from(
    new Set(subjects.map((subject) => subject.semester)),
  ).sort((a, b) => a - b);

  const normalizedQuery = search.trim().toLowerCase();

  const filteredSubjects = subjects.filter((subject) => {
    if (selectedSemester !== null && subject.semester !== selectedSemester) {
      return false;
    }
    if (!normalizedQuery) return true;
    const searchable =
      `${subject.name} ${subject.category} sem ${subject.semester} semester ${subject.semester}`.toLowerCase();
    return searchable.includes(normalizedQuery);
  });

  function handleClear() {
    setSearch("");
    setSelectedSemester(null);
    inputRef.current?.focus();
  }

  const hasActiveFilters = Boolean(normalizedQuery) || selectedSemester !== null;

  const resultsMessage = hasActiveFilters
    ? `Showing ${filteredSubjects.length} of ${subjects.length} ${subjects.length === 1 ? "subject" : "subjects"}`
    : `Showing all ${subjects.length} ${subjects.length === 1 ? "subject" : "subjects"}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="w-full sm:max-w-sm">
          <Label htmlFor="subject-search">Search subjects</Label>
          <Input
            ref={inputRef}
            id="subject-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search Java, DBMS, Sem 3..."
          />
        </div>

        <p aria-live="polite" className="text-sm font-medium text-muted">
          {resultsMessage}
        </p>
      </div>

      {availableSemesters.length > 0 && (
        <div
          role="group"
          aria-label="Filter by semester"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            aria-pressed={selectedSemester === null}
            onClick={() => setSelectedSemester(null)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              selectedSemester === null
                ? "border-primary bg-primary text-white"
                : "border-border bg-surface text-foreground hover:border-border-hover hover:bg-accent hover:text-primary"
            }`}
          >
            All semesters
          </button>

          {availableSemesters.map((semester) => {
            const active = selectedSemester === semester;
            return (
              <button
                key={semester}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  setSelectedSemester(active ? null : semester)
                }
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  active
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-surface text-foreground hover:border-border-hover hover:bg-accent hover:text-primary"
                }`}
              >
                Semester {semester}
              </button>
            );
          })}
        </div>
      )}

      {filteredSubjects.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSubjects.map((subject, index) => (
            <SubjectCard key={subject.slug} subject={subject} index={index} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No matching subjects found."
          description='Try adjusting your search or semester filter (for example, "Sem 3").'
          action={
            <Button variant="secondary" size="sm" onClick={handleClear}>
              Clear filters
            </Button>
          }
        />
      )}
    </div>
  );
}
