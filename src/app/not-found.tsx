import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Badge, Card, Container, buttonClasses } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="py-20 sm:py-28">
      <Container className="max-w-xl text-center">
        <Card className="p-8 shadow-sm sm:p-10">
          <div className="mb-5 flex justify-center">
            <Logo variant="dark" size="sm" showWordmark={false} href="/" />
          </div>

          <Badge variant="accent">404 · Page Not Found</Badge>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Subject or page not found
          </h1>

          <p className="mt-4 text-base leading-7 text-muted">
            The academic resource you requested does not exist or has not been
            published for this semester yet.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className={buttonClasses({ variant: "primary", size: "md" })}
            >
              <span aria-hidden="true">←</span>
              <span>Back to Home</span>
            </Link>

            <Link
              href="/subjects"
              className={buttonClasses({ variant: "secondary", size: "md" })}
            >
              Browse Subjects
            </Link>

            <Link
              href="/about"
              className={buttonClasses({ variant: "ghost", size: "md" })}
            >
              About Project_R
            </Link>
          </div>
        </Card>
      </Container>
    </section>
  );
}
