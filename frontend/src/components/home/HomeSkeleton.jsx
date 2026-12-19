// HOME SKELETON

export function HomeSkeleton() {
  return (
    <div className="shell animate-pulse py-10">
      {/* Featured skeleton */}

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="aspect-[16/9] w-full bg-surface-2" />

          <div className="mt-5 h-4 w-24 bg-surface-2" />

          <div className="mt-4 h-9 w-4/5 bg-surface-2" />

          <div className="mt-3 h-9 w-3/5 bg-surface-2" />

          <div className="mt-5 h-4 w-full bg-surface-2" />

          <div className="mt-2 h-4 w-2/3 bg-surface-2" />
        </div>

        <div className="space-y-5 lg:col-span-4">
          <div className="aspect-[4/3] w-full bg-surface-2" />

          <div className="h-4 w-full bg-surface-2" />

          <div className="h-4 w-5/6 bg-surface-2" />
        </div>
      </div>

      {/* Stream skeleton */}

      <div className="mt-14 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {[0, 1, 2, 3].map((row) => (
            <div
              key={row}
              className="flex gap-5 border-b border-line pb-6"
            >
              <div className="aspect-[4/3] w-32 shrink-0 bg-surface-2 sm:w-48" />

              <div className="flex-1 space-y-3 py-1">
                <div className="h-3 w-20 bg-surface-2" />

                <div className="h-5 w-11/12 bg-surface-2" />

                <div className="h-5 w-3/4 bg-surface-2" />
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-5 lg:col-span-4">
          <div className="h-5 w-40 bg-surface-2" />

          {[0, 1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="h-4 w-full bg-surface-2"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
