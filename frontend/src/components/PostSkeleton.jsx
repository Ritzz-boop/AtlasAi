export default function PostSkeleton() {
  return (
    <div className="masonry-item">
      <div className="card overflow-hidden">
        <div className="skeleton aspect-[4/3] w-full" />
        <div className="p-4 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="skeleton w-7 h-7 rounded-full" />
            <div className="space-y-1.5 flex-1">
              <div className="skeleton h-3 w-24 rounded" />
              <div className="skeleton h-2.5 w-16 rounded" />
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="skeleton h-3 w-full rounded" />
            <div className="skeleton h-3 w-4/5 rounded" />
          </div>
          <div className="divider" />
          <div className="flex gap-4">
            <div className="skeleton h-3 w-10 rounded" />
            <div className="skeleton h-3 w-10 rounded" />
          </div>
        </div>
      </div>
    </div>
  )
}
