import Link from "next/link";
import { MobileMenu } from "./MobileMenu";

export function Navbar() {
  return (
    <header className="relative border-b border-border bg-surface">
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-8"
      >
        <Link
          href="/"
          className="rounded-md text-2xl font-bold tracking-tight text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          Project_R<span className="text-accent-indicator">.</span>
        </Link>

        <div className="hidden items-center gap-8 text-sm font-medium text-muted sm:flex">
          <Link
            href="/#subjects"
            className="rounded-md px-1 py-1 transition hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Subjects
          </Link>
          <Link
            href="/#about"
            className="rounded-md px-1 py-1 transition hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            About
          </Link>
        </div>

        <div className="hidden sm:block">
          <Link
            href="/#subjects"
            className="inline-flex items-center rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Explore Materials
          </Link>
        </div>

        <MobileMenu />
      </nav>
    </header>
  );
}
