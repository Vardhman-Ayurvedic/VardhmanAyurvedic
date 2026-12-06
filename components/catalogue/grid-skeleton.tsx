export function GridSkeleton() {
  return (
    <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:gap-6" aria-hidden>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="card h-80 animate-pulse bg-ivory/60" />
      ))}
    </div>
  );
}
