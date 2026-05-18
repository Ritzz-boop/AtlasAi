import { motion } from 'framer-motion'
import { Heart, MessageCircle, Bookmark, MapPin, Clock, Share2, MoreHorizontal } from 'lucide-react'
import { useState } from 'react'
import { useAuth, SignInButton } from '@clerk/clerk-react'
import { useSavedStore } from '../store/useSavedStore'

export default function TravelCard({ post, index = 0 }) {
  const { isSignedIn } = useAuth()
  const toggleSave = useSavedStore((s) => s.toggleSave)
  const isSaved = useSavedStore((s) => s.isSaved(post.id))
  const [liked, setLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(post.likes ?? 0)
  const [saving, setSaving] = useState(false)

  const handleLike = () => {
    setLiked(!liked)
    setLikeCount((prev) => (liked ? prev - 1 : prev + 1))
  }

  const handleSave = async () => {
    if (!isSignedIn) return
    setSaving(true)
    try {
      await toggleSave(post.id)
    } finally {
      setSaving(false)
    }
  }

  const budgetColor = {
    $: 'text-emerald-500',
    $$: 'text-teal-500',
    $$$: 'text-cyan-500',
    $$$$: 'text-amber-500',
  }

  const caption = post.caption || post.description || ''
  const tags = post.tags || []

  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="masonry-item group"
    >
      <div className="relative overflow-hidden rounded-3xl glass border border-gray-200/70 dark:border-white/8 shadow-md hover:shadow-2xl dark:shadow-black/30 transition-all duration-500 hover:-translate-y-1">
        <div className="relative overflow-hidden">
          <img
            src={post.image}
            alt={post.location}
            className="w-full object-cover transition-transform duration-700 group-hover:scale-105"
            style={{ minHeight: '200px' }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <div className="absolute top-3 left-3 right-3 flex items-start justify-between">
            <div className="flex flex-wrap gap-1.5">
              {post.weather && (
                <span className="text-[10px] font-mono font-medium px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md text-white border border-white/20">
                  {post.weather}
                </span>
              )}
              {post.budget && (
                <span className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/20 ${budgetColor[post.budget] || 'text-white'}`}>
                  {post.budget}
                </span>
              )}
            </div>
            <button type="button" className="w-8 h-8 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white/80 border border-white/20">
              <MoreHorizontal size={14} />
            </button>
          </div>
          <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
            <MapPin size={12} className="text-teal-300" />
            <span className="text-xs font-semibold text-white drop-shadow-sm">{post.location}</span>
          </div>
          {post.duration && (
            <div className="absolute bottom-3 right-3">
              <span className="flex items-center gap-1 text-[10px] font-mono text-white/90 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/20">
                <Clock size={10} />
                {post.duration}
              </span>
            </div>
          )}
        </div>

        <div className="p-4">
          {post.title && (
            <h3 className="font-display font-semibold text-gray-900 dark:text-white text-sm mb-1">{post.title}</h3>
          )}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <img
                src={post.user?.avatar}
                alt={post.user?.name}
                className="w-9 h-9 rounded-full object-cover ring-2 ring-teal-400/40"
              />
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white leading-none">{post.user?.name}</p>
                <p className="text-[11px] text-gray-400 mt-0.5">{post.timeAgo}</p>
              </div>
            </div>
          </div>

          <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-3 line-clamp-2">{caption}</p>

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-4">
              {tags.map((tag) => (
                <span key={tag} className="text-[10px] font-medium text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-500/10 px-2 py-0.5 rounded-full">
                  {tag}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-white/8">
            <div className="flex items-center gap-4">
              <button type="button" onClick={handleLike} className="flex items-center gap-1.5">
                <Heart size={17} className={liked ? 'fill-rose-500 text-rose-500' : 'text-gray-400'} />
                <span className="text-xs font-medium text-gray-400">{likeCount >= 1000 ? `${(likeCount / 1000).toFixed(1)}k` : likeCount}</span>
              </button>
              <button type="button" className="flex items-center gap-1.5 text-gray-400">
                <MessageCircle size={17} />
                <span className="text-xs font-medium">{post.comments ?? 0}</span>
              </button>
              <button type="button" className="text-gray-400">
                <Share2 size={16} />
              </button>
            </div>

            {isSignedIn ? (
              <button type="button" onClick={handleSave} disabled={saving} className="flex items-center gap-1.5">
                <Bookmark size={17} className={isSaved || post.isSaved ? 'fill-teal-500 text-teal-500' : 'text-gray-400'} />
                <span className={`text-xs font-medium ${isSaved || post.isSaved ? 'text-teal-500' : 'text-gray-400'}`}>
                  {post.saves ?? 0}
                </span>
              </button>
            ) : (
              <SignInButton mode="modal">
                <button type="button" className="flex items-center gap-1.5 text-gray-400 hover:text-teal-500">
                  <Bookmark size={17} />
                </button>
              </SignInButton>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  )
}
