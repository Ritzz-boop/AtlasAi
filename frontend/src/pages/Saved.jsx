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

  useEffect(() => { loadSaved() }, [])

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
          <h1 className="text-3xl font-semibold text-neutral-900 dark:text-neutral-100 tracking-tight mb-1">
            Saved posts
          </h1>
          <p className="text-sm text-neutral-400">
            {loading ? 'Loading…' : `${posts.length} ${posts.length === 1 ? 'post' : 'posts'} saved`}
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-4 mb-6 rounded-xl bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 text-sm border border-red-100 dark:border-red-500/20">
            <AlertCircle size={14} />
            {error}
          </div>
        )}

        {loading ? (
          <div className="masonry-grid">
            {Array.from({ length: 4 }).map((_, i) => <PostSkeleton key={i} />)}
          </div>
        ) : posts.length > 0 ? (
          <div className="masonry-grid">
            {posts.map((post, i) => (
              <div key={post.id} className="relative group">
                <TravelCard post={post} index={i} />
                <button
                  type="button"
                  onClick={() => handleRemove(post)}
                  className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-white dark:bg-neutral-800 shadow-md border border-neutral-200 dark:border-neutral-700
                             text-neutral-500 hover:text-red-500 dark:hover:text-red-400 hover:border-red-200 dark:hover:border-red-500/30
                             flex items-center justify-center
                             opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-110"
                  title="Remove from saved"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 border border-dashed border-neutral-200 dark:border-neutral-700 rounded-2xl">
            <Bookmark size={32} className="mx-auto text-neutral-300 dark:text-neutral-600 mb-3" />
            <p className="font-medium text-neutral-700 dark:text-neutral-300 mb-1">No saved posts yet</p>
            <p className="text-sm text-neutral-400">Bookmark posts from the home feed</p>
          </div>
        )}
      </div>
    </PageTransition>
  )
}
