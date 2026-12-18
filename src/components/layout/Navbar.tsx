import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { MobileMenu } from "./MobileMenu";

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-xs">
      <Container>
        <nav
          aria-label="Primary"
          className="relative flex items-center justify-between py-4"
        >
          <Logo variant="dark" size="md" href="/" />

          <div className="hidden items-center gap-7 text-sm font-medium text-muted sm:flex">
            <Link
              href="/#subjects"
              className="rounded-md px-1.5 py-1 transition hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Subjects
            </Link>
            <Link
              href="/about"
              className="rounded-md px-1.5 py-1 transition hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              About
            </Link>
          </div>

          <div className="hidden sm:block">
            <Link
              href="/#subjects"
              className={buttonClasses({ variant: "primary", size: "md" })}
            >
              Explore Materials
            </Link>
          </div>

          <MobileMenu />
        </nav>
      </Container>
    </header>
  );
}
