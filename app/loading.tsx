export default function Loading() {
  return (
    <main className="min-h-screen bg-[#F8FAFC] px-4 py-12">
      <div className="mx-auto max-w-7xl animate-pulse">
        {/* Page Heading */}
        <div className="mb-8 space-y-3">
          <div className="h-8 w-64 rounded-lg bg-gray-200" />
          <div className="h-4 w-96 max-w-full rounded bg-gray-200" />
        </div>

        {/* Stats Skeleton */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map(item => (
            <div
              key={item}
              className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm"
            >
              <div className="mb-4 h-4 w-28 rounded bg-gray-200" />
              <div className="h-8 w-20 rounded bg-gray-200" />
            </div>
          ))}
        </div>

        {/* Content Skeleton */}
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6 h-6 w-48 rounded bg-gray-200" />

          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map(item => (
              <div key={item} className="flex items-center gap-4">
                <div className="h-12 w-12 shrink-0 rounded-lg bg-gray-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-1/3 rounded bg-gray-200" />
                  <div className="h-3 w-2/3 rounded bg-gray-100" />
                </div>
                <div className="h-8 w-20 rounded-lg bg-gray-200" />
              </div>
            ))}
          </div>
        </div>

        <p className="mt-6 text-center text-sm font-medium text-gray-500">
          Loading MentorLagbe...
        </p>
      </div>
    </main>
  );
}
