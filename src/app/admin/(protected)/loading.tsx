export default function AdminLoading() {
  return (
    <div aria-busy="true" aria-label="Loading admin workspace" className="space-y-8">
      <div className="space-y-2">
        <div className="h-4 w-32 animate-pulse rounded bg-border" />
        <div className="h-9 w-64 animate-pulse rounded bg-border" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded bg-surface-subtle" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="h-28 animate-pulse rounded-xl border border-border bg-surface p-5"
          />
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="border-b border-border bg-surface-subtle/60 px-6 py-4">
          <div className="h-4 w-48 animate-pulse rounded bg-border" />
        </div>
        <div className="divide-y divide-border">
          {[0, 1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="grid grid-cols-4 items-center gap-4 px-6 py-4"
            >
              <div className="col-span-2 h-4 w-3/4 animate-pulse rounded bg-border" />
              <div className="h-5 w-20 animate-pulse rounded-full bg-surface-subtle" />
              <div className="ml-auto h-7 w-24 animate-pulse rounded-lg bg-surface-subtle" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
