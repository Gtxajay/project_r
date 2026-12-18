"use client";

import { useEffect, useState } from "react";
import { Container } from "@/components/ui";

export interface ExamNavItem {
  id: string;
  label: string;
  summary?: string;
}

interface SubjectExamNavProps {
  items: ExamNavItem[];
}

export function SubjectExamNav({ items }: SubjectExamNavProps) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined" || items.length === 0) {
      return;
    }

    const elements = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top,
          );

        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-140px 0px -55% 0px", threshold: 0.01 },
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [items]);

  return (
    <nav
      aria-label="Exam and section navigation"
      className="sticky top-[65px] z-20 border-b border-border bg-background/95 backdrop-blur-xs sm:top-[73px]"
    >
      <Container>
        <div className="flex items-center gap-2 overflow-x-auto py-3">
          {items.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={isActive ? "location" : undefined}
                onClick={() => setActiveId(item.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  isActive
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-surface text-foreground hover:border-border-hover hover:bg-accent hover:text-primary"
                }`}
              >
                <span>{item.label}</span>
                {item.summary && (
                  <span
                    className={`hidden font-normal md:inline ${
                      isActive ? "text-navy-muted" : "text-muted"
                    }`}
                  >
                    · {item.summary}
                  </span>
                )}
              </a>
            );
          })}
        </div>
      </Container>
    </nav>
  );
}
