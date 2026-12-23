export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12" role="status" aria-label="Loading">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="aspect-[3/4] animate-pulse bg-gold/15" />
        ))}
      </div>
    </div>
  );
}
