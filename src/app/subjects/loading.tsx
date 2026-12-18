import { Container } from "@/components/ui";

export default function SubjectsLoading() {
  return (
    <div aria-busy="true" aria-label="Loading subjects">
      <section className="border-b border-border bg-surface py-12 sm:py-16">
        <Container>
          <div className="max-w-3xl space-y-4">
            <div className="h-6 w-28 animate-pulse rounded-full bg-border" />
            <div className="h-10 w-80 max-w-full animate-pulse rounded bg-border" />
            <div className="h-5 w-full max-w-xl animate-pulse rounded bg-surface-subtle" />
          </div>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container>
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="h-11 w-full max-w-md animate-pulse rounded-lg bg-surface border border-border" />
            <div className="flex gap-2">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-8 w-20 animate-pulse rounded-full bg-surface border border-border"
                />
              ))}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <div
                key={idx}
                className="h-44 animate-pulse rounded-xl border border-border bg-surface p-6"
              />
            ))}
          </div>
        </Container>
      </section>
    </div>
  );
}
