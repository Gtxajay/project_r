import Link from "next/link";

interface LogoProps {
  variant?: "light" | "dark";
  showWordmark?: boolean;
  size?: "sm" | "md";
  href?: string;
  onClick?: () => void;
}

export function Logo({
  variant = "dark",
  showWordmark = true,
  size = "md",
  href = "/",
  onClick,
}: LogoProps) {
  const isLight = variant === "light";
  const boxSize = size === "sm" ? "h-7 w-7" : "h-8 w-8";
  const textSize = size === "sm" ? "text-base" : "text-lg sm:text-xl";

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label="Project_R home"
      className={`inline-flex items-center gap-2.5 rounded-lg transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 ${
        isLight ? "focus-visible:outline-white" : "focus-visible:outline-primary"
      }`}
    >
      <span
        className={`relative inline-flex ${boxSize} shrink-0 items-center justify-center rounded-lg shadow-xs ring-1 ring-inset ${
          isLight
            ? "bg-navy-subtle ring-white/25"
            : "bg-primary ring-white/15"
        }`}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="h-5 w-5"
        >
          <path
            d="M9 24V8h7.2c3.2 0 5.3 1.7 5.3 4.5 0 2.1-1.2 3.6-3.2 4.2L22.2 24h-3.6l-3.4-6.7H12.3V24H9Zm3.3-9.5h3.7c1.4 0 2.2-.7 2.2-1.9s-.8-1.9-2.2-1.9h-3.7v3.8Z"
            fill="#FFFFFF"
          />
          <circle cx="24.5" cy="8.5" r="2.2" fill="#60A5FA" />
        </svg>
      </span>

      {showWordmark && (
        <span
          className={`${textSize} font-semibold tracking-tight ${
            isLight ? "text-white" : "text-primary"
          }`}
        >
          Project
          <span className={isLight ? "text-blue-200" : "text-blue-700"}>
            _R
          </span>
        </span>
      )}
    </Link>
  );
}
