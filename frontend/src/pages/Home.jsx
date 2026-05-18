import { useState, useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, Bell, Sparkles, AlertCircle } from 'lucide-react'
import { useUser } from '@clerk/clerk-react'
import TravelCard from '../components/TravelCard'
import TrendingPanel from '../components/TrendingPanel'
import PageTransition from '../components/PageTransition'
import PostSkeleton from '../components/PostSkeleton'
import { useInfiniteScroll } from '../hooks/useInfiniteScroll'
import { postsApi } from '../lib/api'

const PAGE_SIZE = 6

export default function Home() {
  const { user, isSignedIn } = useUser()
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
    if (!loadingMore && hasMore) {
      fetchPosts(page + 1, false)
    }
  }, [fetchPosts, page, loadingMore, hasMore])

  const sentinelRef = useInfiniteScroll({
    onLoadMore: loadMore,
    hasMore,
    loading: loading || loadingMore,
  })

  const displayName = user?.firstName || user?.username || 'Traveler'

  return (
    <PageTransition>
      <div className="flex gap-6 min-h-screen">
        <div className="flex-1 min-w-0">
          <div className="sticky top-0 z-30 pt-2 pb-4 bg-gray-50/90 dark:bg-navy-950/90 backdrop-blur-xl">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <p className="section-label">Your Feed</p>
                <h1 className="font-display text-2xl font-semibold text-gray-900 dark:text-white">
                  Good morning,{' '}
                  <span className="gradient-text italic">{isSignedIn ? displayName : 'Explorer'}</span>{' '}
                  ✈️
                </h1>
              </div>
              <motion.button
                whileTap={{ scale: 0.93 }}
                className="relative w-10 h-10 rounded-2xl glass border border-gray-200/70 dark:border-white/10
                           flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-teal-500 transition-colors"
              >
                <Bell size={18} />
                <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full" />
              </motion.button>
            </div>

            <div className="relative">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search destinations, travelers..."
                className="input-field pl-11 text-sm"
              />
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-3xl mb-6 p-5"
            style={{
              backgroundImage:
                'url(https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200&h=300&fit=crop)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-navy-900/80 to-teal-900/60" />
            <div className="relative z-10 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles size={14} className="text-teal-300" />
                  <span className="text-xs font-mono text-teal-300 uppercase tracking-widest">
                    Featured Expedition
                  </span>
                </div>
                <h2 className="font-display text-xl text-white font-semibold mb-1">
                  Patagonia: End of the World
                </h2>
                <p className="text-sm text-white/70">12-day guided trek · W Circuit · April 2025</p>
              </div>
            </div>
          </motion.div>

          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-medium text-gray-900 dark:text-white">
              {debouncedSearch ? `Results for "${debouncedSearch}"` : 'Recent Posts'}
            </h2>
            {!loading && (
              <span className="text-xs font-mono text-gray-400">{posts.length} loaded</span>
            )}
          </div>

          {error && (
            <div className="flex items-center gap-2 p-4 mb-4 rounded-2xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 text-sm">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          {loading ? (
            <div className="masonry-grid">
              {Array.from({ length: 6 }).map((_, i) => (
                <PostSkeleton key={i} />
              ))}
            </div>
          ) : posts.length > 0 ? (
            <>
              <div className="masonry-grid">
                {posts.map((post, i) => (
                  <TravelCard key={post.id} post={post} index={i} />
                ))}
              </div>
              {loadingMore && (
                <div className="masonry-grid mt-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <PostSkeleton key={`more-${i}`} />
                  ))}
                </div>
              )}
              <div ref={sentinelRef} className="h-4" />
              {!hasMore && posts.length > 0 && (
                <p className="text-center text-sm text-gray-400 py-8">You&apos;ve seen all posts</p>
              )}
            </>
          ) : (
            <div className="text-center py-20">
              <p className="text-4xl mb-4">🗺️</p>
              <p className="text-gray-400">No posts yet. Be the first to share an adventure!</p>
            </div>
          )}
        </div>

        <TrendingPanel />
      </div>
    </PageTransition>
  )
}
