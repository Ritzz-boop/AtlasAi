import { useEffect, useState } from 'react'
import { Bookmark, Trash2, AlertCircle } from 'lucide-react'
import TravelCard from '../components/TravelCard'
import PageTransition from '../components/PageTransition'
import PostSkeleton from '../components/PostSkeleton'
import { usersApi } from '../lib/api'
import { useSavedStore } from '../store/useSavedStore'

export default function Saved() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const fetchSavedIds = useSavedStore((s) => s.fetchSavedIds)

  const loadSaved = async () => {
    try {
      setLoading(true)
      setError(null)
      const { data } = await usersApi.savedPosts()
      setPosts(data.posts || [])
      await fetchSavedIds()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load saved posts')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSaved()
  }, [])

  const handleRemove = async (post) => {
    const id = post.savedId || post.id
    try {
      await usersApi.removeSaved(id)
      setPosts((prev) => prev.filter((p) => p.id !== post.id))
      await fetchSavedIds()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove post')
    }
  }

  return (
    <PageTransition>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <p className="section-label">Your Collection</p>
          <h1 className="font-display text-3xl font-semibold text-gray-900 dark:text-white mb-2">
            Saved Posts
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            {loading ? 'Loading...' : `${posts.length} posts saved`}
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-4 mb-6 rounded-2xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 text-sm">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1 h-px bg-gray-200 dark:bg-white/10" />
          <div className="flex items-center gap-2 text-xs font-mono text-gray-400">
            <Bookmark size={12} className="text-teal-400" />
            All Saved Posts
          </div>
          <div className="flex-1 h-px bg-gray-200 dark:bg-white/10" />
        </div>

        {loading ? (
          <div className="masonry-grid">
            {Array.from({ length: 4 }).map((_, i) => (
              <PostSkeleton key={i} />
            ))}
          </div>
        ) : posts.length > 0 ? (
          <div className="masonry-grid">
            {posts.map((post, i) => (
              <div key={post.id} className="relative group">
                <TravelCard post={post} index={i} />
                <button
                  type="button"
                  onClick={() => handleRemove(post)}
                  className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-black/60 hover:bg-rose-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                  title="Remove from saved"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 glass rounded-3xl border border-gray-200/70 dark:border-white/8">
            <p className="text-5xl mb-4">🔖</p>
            <p className="font-display text-xl text-gray-700 dark:text-gray-300">No saved posts yet</p>
            <p className="text-sm text-gray-400 mt-2">Bookmark posts from the home feed</p>
          </div>
        )}
      </div>
    </PageTransition>
  )
}
