/** Skeleton that mirrors the Reddit-style post card exactly, so nothing jumps. */
const One = () => (
  <div className="border-b border-default-200 lg:border lg:rounded-2xl px-4 py-3 lg:mb-4 animate-pulse" aria-hidden>
    <div className="flex items-center gap-2.5">
      <div className="w-9 h-9 rounded-full bg-default-200 shrink-0" />
      <div className="space-y-1.5">
        <div className="h-3 w-36 rounded bg-default-200" />
        <div className="h-2.5 w-24 rounded bg-default-200" />
      </div>
      <div className="ml-auto h-5 w-5 rounded-full bg-default-200" />
    </div>
    <div className="mt-3 space-y-2">
      <div className="h-4 w-3/4 rounded bg-default-200" />
      <div className="h-3 w-full rounded bg-default-200" />
      <div className="h-3 w-2/3 rounded bg-default-200" />
    </div>
    <div className="mt-3 w-full aspect-video rounded-xl bg-default-200" />
    <div className="flex gap-2 mt-3">
      <div className="h-6 w-20 rounded-full bg-default-200" />
      <div className="h-6 w-20 rounded-full bg-default-200" />
      <div className="h-6 w-16 rounded-full bg-default-200" />
    </div>
    <div className="flex items-center gap-2 mt-3 pt-2 border-t border-default-100">
      <div className="h-8 w-24 rounded-full bg-default-200" />
      <div className="h-8 w-20 rounded-full bg-default-200" />
      <div className="h-8 w-16 rounded-full bg-default-200" />
      <div className="h-8 w-16 rounded-full bg-default-200" />
    </div>
    <div className="flex items-center gap-2.5 mt-3">
      <div className="w-8 h-8 rounded-full bg-default-200 shrink-0" />
      <div className="h-3.5 w-40 rounded bg-default-200" />
    </div>
  </div>
);

const CardSkeleton = ({ count = 3 }: { count?: number }) => (
  <div role="status" aria-label="Loading posts">
    {Array.from({ length: count }).map((_, i) => (
      <One key={i} />
    ))}
  </div>
);

export default CardSkeleton;
