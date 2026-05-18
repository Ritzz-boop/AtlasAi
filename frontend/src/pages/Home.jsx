import { useState, useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, AlertCircle } from 'lucide-react'
import { useAuthStore } from '../store/useAuthStore'
import TravelCard from '../components/TravelCard'
import TrendingPanel from '../components/TrendingPanel'
import PageTransition from '../components/PageTransition'
import PostSkeleton from '../components/PostSkeleton'
import { useInfiniteScroll } from '../hooks/useInfiniteScroll'
import { postsApi } from '../lib/api'

const PAGE_SIZE = 6

export default function Home() {
  const user = useAuthStore((s) => s.user)
  const token = useAuthStore((s) => s.token)
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [posts, setPosts] = useState([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery), 400)
    return () => clearTimeout(t)
  }, [searchQuery])

  const fetchPosts = useCallback(
    async (pageNum, reset = false) => {
      try {
        if (reset) {
          setLoading(true)
          setError(null)
        } else {
          setLoadingMore(true)
        }

        const { data } = await postsApi.list({
          page: pageNum,
          limit: PAGE_SIZE,
          search: debouncedSearch || undefined,
        })

        setPosts((prev) => (reset ? data.posts : [...prev, ...data.posts]))
        setHasMore(data.pagination.hasMore)
        setPage(pageNum)
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load posts')
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [debouncedSearch]
  )

  useEffect(() => {
    fetchPosts(1, true)
  }, [fetchPosts])

  const loadMore = useCallback(() => {
    if (!loadingMore && hasMore) fetchPosts(page + 1, false)
  }, [fetchPosts, page, loadingMore, hasMore])

  const sentinelRef = useInfiniteScroll({ onLoadMore: loadMore, hasMore, loading: loading || loadingMore })

  const displayName = user?.name?.split(' ')[0] || user?.username || 'Traveler'

  const greeting = (() => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  })()

  return (
    <PageTransition>
      <div className="flex gap-8 min-h-screen">
        <div className="flex-1 min-w-0">

          {/* Header */}
          <div className="sticky top-0 z-30 pt-2 pb-4 bg-white/95 dark:bg-neutral-950/95 backdrop-blur-sm border-b border-neutral-100 dark:border-neutral-800 mb-6 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <p className="section-label">{token ? 'Your Feed' : 'Discover'}</p>
                <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100 tracking-tight">
                  {token ? `${greeting}, ${displayName}` : 'Travel stories from around the world'}
                </h1>
              </div>
            </div>

            {/* Search */}
            <div className="relative">
              <Search size={15} strokeWidth={2} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search destinations, stories..."
                className="input-field pl-10"
              />
            </div>
          </div>

          {/* Section heading */}
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
              {debouncedSearch ? `Results for "${debouncedSearch}"` : 'Recent posts'}
            </h2>
            {!loading && posts.length > 0 && (
              <span className="text-xs text-neutral-400">{posts.length} posts</span>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 p-4 mb-5 rounded-xl bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 text-sm border border-red-100 dark:border-red-500/20">
              <AlertCircle size={15} />
              {error}
            </div>
          )}

          {/* Posts */}
          {loading ? (
            <div className="masonry-grid">
              {Array.from({ length: 6 }).map((_, i) => <PostSkeleton key={i} />)}
            </div>
          ) : posts.length > 0 ? (
            <>
              <div className="masonry-grid">
                {posts.map((post, i) => <TravelCard key={post.id} post={post} index={i} />)}
              </div>
              {loadingMore && (
                <div className="masonry-grid mt-4">
                  {Array.from({ length: 3 }).map((_, i) => <PostSkeleton key={`more-${i}`} />)}
                </div>
              )}
              <div ref={sentinelRef} className="h-4" />
              {!hasMore && posts.length > 0 && (
                <p className="text-center text-sm text-neutral-400 py-10">You're all caught up ✓</p>
              )}
            </>
          ) : (
            <div className="text-center py-24 border border-dashed border-neutral-200 dark:border-neutral-700 rounded-2xl">
              <p className="text-3xl mb-3">🗺️</p>
              <p className="font-medium text-neutral-700 dark:text-neutral-300 mb-1">No posts yet</p>
              <p className="text-sm text-neutral-400">Be the first to share an adventure</p>
            </div>
          )}
        </div>

        <TrendingPanel />
      </div>
    </PageTransition>
  )
}
