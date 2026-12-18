"use client";

import Link from "next/link";
import { Badge, Button, Card, Container, buttonClasses } from "@/components/ui";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="py-20 sm:py-28">
      <Container className="max-w-xl text-center">
        <Card className="p-8 shadow-sm sm:p-10">
          <Badge variant="accent">Unable to Load Resource</Badge>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Something went wrong
          </h1>

          <p className="mt-4 text-base leading-7 text-muted">
            We could not load the requested study materials right now. Please
            try again in a moment.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button variant="primary" size="md" onClick={reset}>
              Try again
            </Button>

            <Link
              href="/"
              className={buttonClasses({ variant: "secondary", size: "md" })}
            >
              Back to Home
            </Link>
          </div>
        </Card>
      </Container>
    </section>
  );
}
