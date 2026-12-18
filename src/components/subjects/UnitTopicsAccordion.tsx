"use client";

import { useState } from "react";

interface UnitTopicsAccordionProps {
  unitNumber: number;
  topics: string[];
}

export function UnitTopicsAccordion({
  unitNumber,
  topics,
}: UnitTopicsAccordionProps) {
  const [expanded, setExpanded] = useState(true);
  const panelId = `unit-${unitNumber}-topics-panel`;

  return (
    <div className="border-t border-border pt-5">
      <div className="flex items-center justify-between gap-3">
        <h4 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-foreground">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4 text-primary"
            aria-hidden="true"
          >
            <path d="M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
          </svg>
          <span>Important Topics ({topics.length})</span>
        </h4>

        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1 text-xs font-semibold text-primary transition hover:border-border-hover hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span>{expanded ? "Collapse" : "Expand"}</span>
          <span aria-hidden="true">{expanded ? "−" : "+"}</span>
        </button>
      </div>

      {expanded && (
        <div id={panelId} className="mt-3 flex flex-wrap gap-2">
          {topics.map((topic) => (
            <span
              key={topic}
              className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground"
            >
              {topic}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
