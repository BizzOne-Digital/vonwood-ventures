export function LoadingSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="animate-pulse space-y-4" aria-busy="true" aria-label="Loading">
      <div className="h-8 w-64 rounded-lg bg-line" />
      <div className="h-4 w-96 max-w-full rounded bg-line/70" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-24 rounded-2xl bg-white" />
      ))}
    </div>
  );
}

export function AdminPageHeader({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-3xl">{title}</h1>
      {description && <p className="mt-1 text-muted">{description}</p>}
      <span className="mt-4 block h-px w-14 bg-gold" aria-hidden="true" />
    </div>
  );
}
