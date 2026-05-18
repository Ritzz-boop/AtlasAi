import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera, Bookmark, Users, Heart, LogOut, MapPin } from 'lucide-react'
import PageTransition from '../components/PageTransition'
import { useAuthStore } from '../store/useAuthStore'
import { usersApi, postsApi } from '../lib/api'
import TravelCard from '../components/TravelCard'

function StatItem({ value, label }) {
  return (
    <div className="text-center px-4">
      <p className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">{value}</p>
      <p className="text-xs text-neutral-400 mt-0.5">{label}</p>
    </div>
  )
}

export default function Profile() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()
  const [stats, setStats] = useState({ postCount: 0, savedCount: 0 })
  const [userPosts, setUserPosts] = useState([])

  useEffect(() => {
    usersApi.me().then(({ data }) => setStats(data.user)).catch(() => {})
    postsApi.list({ page: 1, limit: 20 }).then(({ data }) => {
      const mine = data.posts.filter((p) => p.authorId === user?.id)
      setUserPosts(mine.length ? mine.slice(0, 4) : [])
    }).catch(() => {})
  }, [user?.id])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const initials = (user?.name || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <PageTransition>
      <div className="max-w-2xl mx-auto">

        {/* Profile header card */}
        <div className="card p-6 mb-4">
          <div className="flex items-start justify-between gap-4">
            {/* Avatar */}
            <div className="w-20 h-20 rounded-2xl bg-neutral-100 dark:bg-neutral-800 overflow-hidden flex-shrink-0 flex items-center justify-center">
              {user?.avatar
                ? <img src={user.avatar} alt={user?.name} className="w-full h-full object-cover" />
                : <span className="text-2xl font-semibold text-neutral-500 dark:text-neutral-400">{initials}</span>
              }
            </div>

            {/* Logout */}
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium
                         text-neutral-600 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-700
                         hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
            >
              <LogOut size={14} />
              Log out
            </button>
          </div>

          <div className="mt-4">
            <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">{user?.name}</h1>
            <p className="text-sm text-neutral-400 mt-0.5">@{user?.username}</p>
            {user?.email && (
              <p className="flex items-center gap-1.5 text-sm text-neutral-500 dark:text-neutral-400 mt-2">
                {user.email}
              </p>
            )}
            <div className="flex items-center gap-1.5 mt-2">
              <MapPin size={13} className="text-neutral-400" />
              <span className="text-sm text-neutral-400">Explorer · Member</span>
            </div>
          </div>

          {/* Stats */}
          <div className="divider my-5" />
          <div className="flex items-center justify-around">
            <StatItem value={stats.postCount ?? 0} label="Posts" />
            <div className="w-px h-8 bg-neutral-100 dark:bg-neutral-800" />
            <StatItem value={stats.savedCount ?? 0} label="Saved" />
            <div className="w-px h-8 bg-neutral-100 dark:bg-neutral-800" />
            <StatItem value="—" label="Followers" />
            <div className="w-px h-8 bg-neutral-100 dark:bg-neutral-800" />
            <StatItem value="—" label="Following" />
          </div>
        </div>

        {/* Posts */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">My posts</h2>
        </div>

        {userPosts.length > 0 ? (
          <div className="masonry-grid">
            {userPosts.map((post, i) => <TravelCard key={post.id} post={post} index={i} />)}
          </div>
        ) : (
          <div className="text-center py-16 border border-dashed border-neutral-200 dark:border-neutral-700 rounded-2xl">
            <p className="text-2xl mb-2">✈️</p>
            <p className="font-medium text-neutral-700 dark:text-neutral-300 mb-1">No posts yet</p>
            <p className="text-sm text-neutral-400">Create your first travel story</p>
          </div>
        )}
      </div>
    </PageTransition>
  )
}
