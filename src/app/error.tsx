"use client";

import Link from "next/link";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="mx-auto flex max-w-3xl flex-col items-center px-6 py-24 text-center lg:px-8">
      <span className="inline-flex rounded-full border border-accent-border bg-accent px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
        Unable to Load Resource
      </span>

      <h1 className="mt-6 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Something went wrong
      </h1>

      <p className="mt-4 max-w-xl text-base leading-7 text-muted">
        We could not load the requested study materials right now. Please try
        again in a moment.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Try again
        </button>

        <Link
          href="/"
          className="inline-flex items-center rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-medium text-primary transition hover:border-border-hover hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Back to Home
        </Link>
      </div>
    </section>
  );
}
