"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import type {
  CommandPaletteMaterial,
  CommandPaletteSubject,
} from "@/lib/subjects/queries";
import { CommandPalette } from "./CommandPalette";
import { MobileMenu } from "./MobileMenu";

interface NavbarShellProps {
  logo: ReactNode;
  subjects: CommandPaletteSubject[];
  materials: CommandPaletteMaterial[];
}

export function NavbarShell({ logo, subjects, materials }: NavbarShellProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 8);
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const isSubjectsActive =
    pathname === "/subjects" || pathname.startsWith("/subjects/");
  const isAboutActive = pathname === "/about";

  return (
    <>
      <header
        className={`sticky top-0 z-30 border-b transition-all duration-200 ${
          scrolled
            ? "border-border-hover/80 bg-surface/95 shadow-sm backdrop-blur-md"
            : "border-border bg-surface/90 backdrop-blur-xs"
        }`}
      >
        <Container>
          <nav
            aria-label="Primary"
            className="relative flex items-center justify-between py-3.5"
          >
            {logo}

            <div className="hidden items-center gap-6 text-sm font-medium text-muted sm:flex">
              <Link
                href="/subjects"
                aria-current={isSubjectsActive ? "page" : undefined}
                className={`relative rounded-md px-2 py-1 transition hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  isSubjectsActive ? "font-semibold text-primary" : ""
                }`}
              >
                Subjects
                {isSubjectsActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-2 -bottom-0.5 h-0.5 rounded-full bg-primary"
                  />
                )}
              </Link>
              <Link
                href="/about"
                aria-current={isAboutActive ? "page" : undefined}
                className={`relative rounded-md px-2 py-1 transition hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  isAboutActive ? "font-semibold text-primary" : ""
                }`}
              >
                About
                {isAboutActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-2 -bottom-0.5 h-0.5 rounded-full bg-primary"
                  />
                )}
              </Link>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                aria-label="Search subjects and materials (Ctrl+K)"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-muted shadow-xs transition hover:border-border-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-3.5 w-3.5"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <span className="hidden md:inline">Search</span>
                <kbd className="hidden rounded border border-border bg-surface-subtle px-1.5 py-0.5 font-mono text-[10px] text-muted sm:inline">
                  ⌘K
                </kbd>
              </button>

              <div className="hidden sm:block">
                <Link
                  href="/#subjects"
                  className={buttonClasses({ variant: "primary", size: "md" })}
                >
                  Explore Materials
                </Link>
              </div>

              <MobileMenu />
            </div>
          </nav>
        </Container>
      </header>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        subjects={subjects}
        materials={materials}
      />
    </>
  );
}
