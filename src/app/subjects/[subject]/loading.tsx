import { Container } from "@/components/ui";

export default function SubjectDetailLoading() {
  return (
    <div aria-busy="true" aria-label="Loading subject details">
      <section className="border-b border-border bg-surface py-10 sm:py-14">
        <Container>
          <div className="space-y-4">
            <div className="h-4 w-48 animate-pulse rounded bg-border" />
            <div className="flex flex-wrap gap-2">
              <div className="h-6 w-24 animate-pulse rounded-full bg-border" />
              <div className="h-6 w-24 animate-pulse rounded-full bg-surface-subtle" />
              <div className="h-6 w-24 animate-pulse rounded-full bg-surface-subtle" />
            </div>
            <div className="h-10 w-96 max-w-full animate-pulse rounded bg-border" />
            <div className="h-5 w-full max-w-2xl animate-pulse rounded bg-surface-subtle" />
          </div>
        </Container>
      </section>

      <section className="py-10 sm:py-12">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
            <div className="space-y-8">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="h-48 animate-pulse rounded-xl border border-border bg-surface p-6"
                />
              ))}
            </div>
            <div className="h-72 animate-pulse rounded-xl border border-border bg-surface p-6" />
          </div>
        </Container>
      </section>
    </div>
  );
}
