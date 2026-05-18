import { motion } from 'framer-motion'
import { Heart, MessageCircle, Bookmark, MapPin, Share2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/useAuthStore'
import { useSavedStore } from '../store/useSavedStore'

function formatNum(n) {
  if (!n && n !== 0) return '0'
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
  return String(n)
}

export default function TravelCard({ post, index = 0 }) {
  const token = useAuthStore((s) => s.token)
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
    if (!token) return
    setSaving(true)
    try { await toggleSave(post.id) }
    finally { setSaving(false) }
  }

  const caption = post.caption || post.description || ''
  const tags = post.tags || []
  const saved = isSaved || post.isSaved

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="masonry-item group"
    >
      <div className="card overflow-hidden">
        {/* Image */}
        {post.image && (
          <div className="relative overflow-hidden bg-neutral-100 dark:bg-neutral-800">
            <img
              src={post.image}
              alt={post.location || 'Travel post'}
              className="w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              style={{ minHeight: '180px' }}
              loading="lazy"
            />
            {/* Location badge on image */}
            {post.location && (
              <div className="absolute bottom-3 left-3">
                <span className="flex items-center gap-1.5 text-[11px] font-medium text-white bg-black/50 backdrop-blur-md px-2.5 py-1.5 rounded-full">
                  <MapPin size={10} strokeWidth={2.5} />
                  {post.location}
                </span>
              </div>
            )}
            {/* Save button on image */}
            <button
              type="button"
              onClick={token ? handleSave : undefined}
              disabled={saving}
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md
                         flex items-center justify-center shadow-sm
                         opacity-0 group-hover:opacity-100 transition-all duration-200
                         hover:scale-110 active:scale-95 disabled:opacity-50"
            >
              {token ? (
                <Bookmark
                  size={14}
                  strokeWidth={2}
                  className={saved ? 'fill-brand-500 text-brand-500' : 'text-neutral-600 dark:text-neutral-300'}
                />
              ) : (
                <Link to="/sign-in">
                  <Bookmark size={14} strokeWidth={2} className="text-neutral-600" />
                </Link>
              )}
            </button>
          </div>
        )}

        {/* Body */}
        <div className="p-4">
          {/* Title */}
          {post.title && (
            <h3 className="font-semibold text-neutral-900 dark:text-neutral-100 text-sm mb-1.5 leading-snug">
              {post.title}
            </h3>
          )}

          {/* Author row */}
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-7 h-7 rounded-full bg-neutral-200 dark:bg-neutral-700 overflow-hidden flex-shrink-0">
              {post.user?.avatar
                ? <img src={post.user.avatar} alt={post.user?.name} className="w-full h-full object-cover" />
                : <span className="w-full h-full flex items-center justify-center text-[10px] font-semibold text-neutral-500">
                    {(post.user?.name || 'U')[0]}
                  </span>
              }
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 leading-none truncate">
                {post.user?.name || 'Unknown'}
              </p>
              {post.timeAgo && (
                <p className="text-[10px] text-neutral-400 mt-0.5">{post.timeAgo}</p>
              )}
            </div>
          </div>

          {/* Caption */}
          {caption && (
            <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed line-clamp-2 mb-3">
              {caption}
            </p>
          )}

          {/* Tags */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              {tags.slice(0, 3).map((tag) => (
                <span key={tag} className="tag-pill">{tag}</span>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="divider mb-3" />
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleLike}
              className="flex items-center gap-1.5 text-neutral-400 hover:text-brand-500 transition-colors group/like"
            >
              <Heart
                size={16}
                strokeWidth={2}
                className={`transition-all duration-150 ${liked ? 'fill-brand-500 text-brand-500 scale-110' : 'group-hover/like:scale-110'}`}
              />
              <span className="text-xs font-medium">{formatNum(likeCount)}</span>
            </button>

            <button type="button" className="flex items-center gap-1.5 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors">
              <MessageCircle size={16} strokeWidth={2} />
              <span className="text-xs font-medium">{formatNum(post.comments)}</span>
            </button>

            <button type="button" className="flex items-center gap-1.5 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors ml-auto">
              <Share2 size={15} strokeWidth={2} />
            </button>

            {token ? (
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className={`flex items-center gap-1.5 transition-colors ${saved ? 'text-brand-500' : 'text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300'}`}
              >
                <Bookmark size={16} strokeWidth={2} className={saved ? 'fill-brand-500' : ''} />
              </button>
            ) : (
              <Link to="/sign-in" className="text-neutral-400 hover:text-neutral-600 transition-colors">
                <Bookmark size={16} strokeWidth={2} />
              </Link>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  )
}
