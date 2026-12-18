"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type {
  CommandPaletteMaterial,
  CommandPaletteSubject,
} from "@/lib/subjects/queries";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  subjects: CommandPaletteSubject[];
  materials: CommandPaletteMaterial[];
}

interface PaletteResultItem {
  key: string;
  kind: "subject" | "material";
  title: string;
  subtitle: string;
  href: string;
}

const MATERIAL_TYPE_LABELS: Record<CommandPaletteMaterial["type"], string> = {
  pdf: "PDF",
  notes: "Notes",
  questions: "Questions",
  video: "Video",
  other: "Resource",
};

export function CommandPalette({
  open,
  onClose,
  subjects,
  materials,
}: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const results = useMemo<PaletteResultItem[]>(() => {
    const q = query.trim().toLowerCase();

    const matchedSubjects = subjects
      .filter((subject) => {
        if (!q) return true;
        return `${subject.name} ${subject.category} sem ${subject.semester} semester ${subject.semester}`
          .toLowerCase()
          .includes(q);
      })
      .slice(0, q ? 8 : 5)
      .map((subject) => ({
        key: `subject-${subject.slug}`,
        kind: "subject" as const,
        title: subject.name,
        subtitle: `${subject.category} · Semester ${subject.semester}`,
        href: `/subjects/${subject.slug}`,
      }));

    const matchedMaterials = materials
      .filter((material) => {
        if (!q) return false;
        return `${material.title} ${material.subjectName} ${material.type}`
          .toLowerCase()
          .includes(q);
      })
      .slice(0, 8)
      .map((material) => ({
        key: `material-${material.id}`,
        kind: "material" as const,
        title: material.title,
        subtitle: `${MATERIAL_TYPE_LABELS[material.type]} · ${material.subjectName}`,
        href: `/subjects/${material.subjectSlug}`,
      }));

    return [...matchedSubjects, ...matchedMaterials];
  }, [query, subjects, materials]);

  const clampedIndex =
    results.length > 0 ? Math.min(activeIndex, results.length - 1) : -1;

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 10);

    return () => {
      window.clearTimeout(timer);
      previousFocusRef.current?.focus();
    };
  }, [open]);

  function handleClose() {
    setQuery("");
    setActiveIndex(0);
    onClose();
  }

  function handleSelect(item: PaletteResultItem) {
    handleClose();
    router.push(item.href);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      handleClose();
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev + 1) % results.length);
      }
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
      }
      return;
    }

    if (event.key === "Enter" && clampedIndex >= 0 && results[clampedIndex]) {
      event.preventDefault();
      handleSelect(results[clampedIndex]);
      return;
    }

    if (event.key === "Tab" && dialogRef.current) {
      const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
        'input, button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-foreground/40 px-4 pt-16 backdrop-blur-xs sm:pt-24"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Search subjects and study materials"
        onKeyDown={handleKeyDown}
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-surface shadow-md animate-fade-up"
      >
        <div className="flex items-center gap-3 border-b border-border px-4 py-3.5">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4 shrink-0 text-muted"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>

          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-expanded="true"
            aria-controls="command-palette-listbox"
            aria-activedescendant={
              clampedIndex >= 0 && results[clampedIndex]
                ? `palette-option-${results[clampedIndex].key}`
                : undefined
            }
            aria-label="Search subjects and published materials"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            placeholder="Search subjects or published material titles..."
            className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted"
          />

          <button
            type="button"
            onClick={handleClose}
            className="rounded-md border border-border bg-surface-subtle px-2 py-0.5 text-[11px] font-semibold text-muted transition hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Esc
          </button>
        </div>

        <p aria-live="polite" className="sr-only">
          {results.length === 0
            ? "No matching subjects or materials found"
            : `${results.length} ${results.length === 1 ? "result" : "results"} available`}
        </p>

        <div className="max-h-80 overflow-y-auto p-2">
          {results.length > 0 ? (
            <ul id="command-palette-listbox" role="listbox" className="space-y-1">
              {results.map((item, idx) => {
                const isActive = idx === clampedIndex;
                return (
                  <li
                    key={item.key}
                    id={`palette-option-${item.key}`}
                    role="option"
                    aria-selected={isActive}
                  >
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleSelect(item)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition ${
                        isActive
                          ? "bg-accent text-primary"
                          : "text-foreground hover:bg-surface-subtle"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {item.title}
                        </p>
                        <p className="truncate text-xs text-muted">
                          {item.subtitle}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-muted">
                        {item.kind === "subject" ? "Subject" : "Material"}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="px-4 py-8 text-center text-sm text-muted">
              {query.trim()
                ? "No matching subjects or published materials."
                : "No published subjects available yet."}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border bg-surface-subtle/60 px-4 py-2 text-[11px] text-muted">
          <span>Use ↑ ↓ to navigate, Enter to open</span>
          <span>Ctrl/Cmd + K</span>
        </div>
      </div>
    </div>
  );
}
