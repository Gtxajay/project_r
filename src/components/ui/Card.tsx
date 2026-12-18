import type { HTMLAttributes, ReactNode } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  children: ReactNode;
}

export function Card({
  interactive = false,
  className = "",
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-xl border border-border bg-surface p-6 shadow-xs ${
        interactive
          ? "transition duration-200 hover:-translate-y-0.5 hover:border-border-hover hover:shadow-md"
          : ""
      } ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}
