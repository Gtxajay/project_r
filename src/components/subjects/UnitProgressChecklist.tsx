"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { Card } from "@/components/ui";

export interface ChecklistUnit {
  unitNumber: number;
  title: string;
  topics: string[];
}

interface UnitProgressChecklistProps {
  subjectSlug: string;
  units: ChecklistUnit[];
}

const STORAGE_PREFIX = "project_r_progress_";
const STORAGE_CHANGE_EVENT = "project_r_progress_change";

function makeTopicKey(unitNumber: number, topic: string): string {
  return `${unitNumber}::${topic}`;
}

export function UnitProgressChecklist({
  subjectSlug,
  units,
}: UnitProgressChecklistProps) {
  const storageKey = `${STORAGE_PREFIX}${subjectSlug}`;
  const [expanded, setExpanded] = useState(false);

  const allKeys = useMemo(
    () =>
      units.flatMap((unit) =>
        unit.topics.map((topic) => makeTopicKey(unit.unitNumber, topic)),
      ),
    [units],
  );

  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      const handleStorage = (event: StorageEvent) => {
        if (event.key === null || event.key === storageKey) {
          onStoreChange();
        }
      };
      const handleLocalChange = () => onStoreChange();

      window.addEventListener("storage", handleStorage);
      window.addEventListener(STORAGE_CHANGE_EVENT, handleLocalChange);
      return () => {
        window.removeEventListener("storage", handleStorage);
        window.removeEventListener(STORAGE_CHANGE_EVENT, handleLocalChange);
      };
    },
    [storageKey],
  );

  const getSnapshot = useCallback(() => {
    try {
      return window.localStorage.getItem(storageKey) ?? "[]";
    } catch {
      return "[]";
    }
  }, [storageKey]);

  const rawStored = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => "[]",
  );

  const checkedKeys = useMemo(() => {
    try {
      const parsed: unknown = JSON.parse(rawStored);
      if (!Array.isArray(parsed)) return [];
      const validSet = new Set(allKeys);
      return parsed.filter(
        (item): item is string =>
          typeof item === "string" && validSet.has(item),
      );
    } catch {
      return [];
    }
  }, [rawStored, allKeys]);

  function persist(nextKeys: string[]) {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(nextKeys));
      window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
    } catch {
      // Ignore storage quota/privacy mode failures
    }
  }

  function toggleKey(key: string) {
    const exists = checkedKeys.includes(key);
    const next = exists
      ? checkedKeys.filter((item) => item !== key)
      : [...checkedKeys, key];
    persist(next);
  }

  const totalCount = allKeys.length;
  if (totalCount === 0) return null;

  const doneCount = checkedKeys.length;
  const percent = Math.round((doneCount / totalCount) * 100);
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (percent / 100) * circumference;

  return (
    <Card>
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="relative h-14 w-14 shrink-0">
            <svg
              viewBox="0 0 56 56"
              className="h-14 w-14 -rotate-90"
              aria-hidden="true"
            >
              <circle
                cx="28"
                cy="28"
                r={radius}
                fill="none"
                stroke="var(--color-border)"
                strokeWidth="5"
              />
              <circle
                cx="28"
                cy="28"
                r={radius}
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-[stroke-dashoffset] duration-300 ease-out motion-reduce:transition-none"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-foreground tabular-nums">
              {percent}%
            </span>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Topic Progress
            </p>
            <p className="mt-0.5 text-sm font-semibold text-foreground tabular-nums">
              {doneCount} of {totalCount} topics
            </p>
            <p className="text-[11px] text-muted">Saved on this device</p>
          </div>
        </div>

        <button
          type="button"
          aria-expanded={expanded}
          aria-controls="subject-topic-checklist"
          onClick={() => setExpanded((prev) => !prev)}
          className="rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-semibold text-primary transition hover:border-border-hover hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {expanded ? "Hide" : "Checklist"}
        </button>
      </div>

      {expanded && (
        <div
          id="subject-topic-checklist"
          className="mt-4 max-h-72 space-y-4 overflow-y-auto border-t border-border pt-4"
        >
          {units.map((unit) => {
            if (unit.topics.length === 0) return null;
            return (
              <div key={unit.unitNumber}>
                <p className="text-xs font-semibold text-foreground">
                  Unit {unit.unitNumber}: {unit.title}
                </p>
                <ul className="mt-2 space-y-1.5">
                  {unit.topics.map((topic) => {
                    const key = makeTopicKey(unit.unitNumber, topic);
                    const checked = checkedKeys.includes(key);
                    return (
                      <li key={key}>
                        <label className="flex cursor-pointer items-start gap-2 rounded-md px-1.5 py-1 text-xs text-foreground transition hover:bg-surface-subtle">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleKey(key)}
                            className="mt-0.5 h-3.5 w-3.5 rounded border-border accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                          />
                          <span
                            className={
                              checked ? "text-muted line-through" : ""
                            }
                          >
                            {topic}
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}

          {doneCount > 0 && (
            <button
              type="button"
              onClick={() => persist([])}
              className="text-xs font-semibold text-muted underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Reset progress
            </button>
          )}
        </div>
      )}
    </Card>
  );
}
