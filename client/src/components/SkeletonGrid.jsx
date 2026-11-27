export default function SkeletonGrid({ count = 6 }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-xl border border-border bg-card p-5 space-y-3">
          <div className="flex items-start gap-3">
            <div className="h-11 w-11 rounded-lg bg-surface shrink-0" />
            <div className="flex-1 space-y-2 pt-1">
              <div className="h-3.5 w-3/4 rounded-sm bg-surface" />
              <div className="h-2.5 w-1/2 rounded-sm bg-surface" />
              <div className="flex gap-2">
                <div className="h-2.5 w-12 rounded-sm bg-surface" />
                <div className="h-2.5 w-16 rounded-sm bg-surface" />
              </div>
            </div>
          </div>
          <div className="h-2.5 w-full rounded-sm bg-surface" />
          <div className="h-2.5 w-4/5 rounded-sm bg-surface" />
          <div className="flex justify-between items-center pt-1">
            <div className="h-3.5 w-20 rounded-sm bg-surface" />
            <div className="h-8 w-24 rounded-lg bg-surface" />
          </div>
        </div>
      ))}
    </div>
  );
}
