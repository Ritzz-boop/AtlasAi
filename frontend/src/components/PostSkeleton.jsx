export default function PostSkeleton() {
  return (
    <div className="masonry-item animate-pulse">
      <div className="rounded-3xl glass border border-gray-200/70 dark:border-white/8 overflow-hidden">
        <div className="h-52 bg-gray-200 dark:bg-white/10" />
        <div className="p-4 space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-gray-200 dark:bg-white/10" />
            <div className="h-3 bg-gray-200 dark:bg-white/10 rounded w-24" />
          </div>
          <div className="h-3 bg-gray-200 dark:bg-white/10 rounded w-full" />
          <div className="h-3 bg-gray-200 dark:bg-white/10 rounded w-3/4" />
          <div className="flex gap-2">
            <div className="h-5 w-14 bg-gray-200 dark:bg-white/10 rounded-full" />
            <div className="h-5 w-14 bg-gray-200 dark:bg-white/10 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  )
}
