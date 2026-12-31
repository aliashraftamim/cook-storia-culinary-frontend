const StorySkeleton = () => (
  <div className="flex gap-4 px-4 py-3 border-b border-default-200 overflow-hidden animate-pulse" aria-label="Loading stories">
    {Array.from({ length: 6 }).map((_, i) => (
      <div key={i} className="flex flex-col items-center gap-1.5 shrink-0">
        <div className="w-16 h-16 rounded-full bg-default-200" />
        <div className="h-2.5 w-12 rounded bg-default-200" />
      </div>
    ))}
  </div>
);

export default StorySkeleton;
