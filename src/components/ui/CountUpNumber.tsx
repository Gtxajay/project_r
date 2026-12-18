"use client";

import { useEffect, useRef, useState } from "react";

interface CountUpNumberProps {
  value: number;
  durationMs?: number;
}

export function CountUpNumber({
  value,
  durationMs = 600,
}: CountUpNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [displayValue, setDisplayValue] = useState(value);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || value <= 0 || hasAnimatedRef.current) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      return;
    }

    let frameId = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        hasAnimatedRef.current = true;

        const start = performance.now();
        const step = (now: number) => {
          const progress = Math.min((now - start) / durationMs, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          setDisplayValue(Math.round(eased * value));
          if (progress < 1) {
            frameId = requestAnimationFrame(step);
          }
        };

        frameId = requestAnimationFrame(step);
      },
      { threshold: 0.2 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [value, durationMs]);

  return (
    <span ref={ref} className="tabular-nums">
      {displayValue}
    </span>
  );
}
