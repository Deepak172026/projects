export const Spinner = ({ label = 'Loading', small = false }) => (
  <span className="inline-flex items-center justify-center gap-2" role="status">
    <span className={`loading-spinner ${small ? 'loading-spinner--small' : ''}`} aria-hidden="true" />
    <span>{label}</span>
  </span>
)

export const ProductSkeleton = () => (
  <article className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm" aria-label="Loading product" role="status">
    <div className="skeleton-shimmer h-56" />
    <div className="space-y-4 p-5">
      <div className="skeleton-shimmer h-6 w-3/4 rounded" />
      <div className="skeleton-shimmer h-4 rounded" />
      <div className="skeleton-shimmer h-4 w-5/6 rounded" />
      <div className="skeleton-shimmer h-8 w-1/3 rounded" />
      <div className="skeleton-shimmer h-10 rounded-xl" />
    </div>
    <span className="sr-only">Loading product details</span>
  </article>
)

export const ProductDetailsSkeleton = () => (
  <main className="min-h-screen bg-orange-50/60 px-4 py-8 sm:px-6" aria-label="Loading product details" role="status">
    <div className="mx-auto max-w-6xl">
      <div className="skeleton-shimmer mb-5 h-5 w-56 rounded" />
      <div className="grid gap-10 rounded-3xl border border-orange-100 bg-white p-5 shadow-lg md:grid-cols-2 md:p-8">
        <div className="skeleton-shimmer min-h-[22rem] rounded-2xl md:min-h-[28rem]" />
        <div className="space-y-5 py-6">
          <div className="skeleton-shimmer h-4 w-1/3 rounded" />
          <div className="skeleton-shimmer h-10 w-4/5 rounded" />
          <div className="skeleton-shimmer h-5 w-1/2 rounded" />
          <div className="skeleton-shimmer h-24 rounded" />
          <div className="skeleton-shimmer h-10 w-1/3 rounded" />
          <div className="skeleton-shimmer h-12 rounded-xl" />
        </div>
      </div>
    </div>
    <span className="sr-only">Loading product details</span>
  </main>
)
