import { useEffect, useState } from 'react'
import { useUser, useClerk } from '@clerk/clerk-react'
import { Globe, Award, Camera, Users, Heart, Bookmark } from 'lucide-react'
import PageTransition from '../components/PageTransition'
import { usersApi, postsApi } from '../lib/api'
import TravelCard from '../components/TravelCard'

const StatCard = ({ value, label, icon: Icon, color }) => (
  <div className="glass border border-gray-200/70 dark:border-white/8 rounded-2xl p-4 text-center">
    <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mx-auto mb-2.5`}>
      <Icon size={16} className="text-white" />
    </div>
    <p className="font-display font-bold text-xl text-gray-900 dark:text-white">{value}</p>
    <p className="text-xs text-gray-400 mt-0.5">{label}</p>
  </div>
)

export default function Profile() {
  const { user } = useUser()
  const { signOut } = useClerk()
  const [stats, setStats] = useState({ postCount: 0, savedCount: 0 })
  const [userPosts, setUserPosts] = useState([])

  useEffect(() => {
    usersApi.me().then(({ data }) => setStats(data.user)).catch(() => {})
    postsApi.list({ page: 1, limit: 4 }).then(({ data }) => {
      const mine = data.posts.filter((p) => p.authorId === user?.id)
      setUserPosts(mine.length ? mine : data.posts.slice(0, 4))
    }).catch(() => {})
  }, [user?.id])

  const displayName = user?.fullName || user?.firstName || 'Traveler'
  const avatar = user?.imageUrl || 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=200&h=200&fit=crop&crop=face'

  return (
    <PageTransition>
      <div className="max-w-3xl mx-auto">
        <div className="relative h-44 sm:h-56 rounded-3xl overflow-hidden mb-4">
          <img
            src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1200&h=400&fit=crop"
            alt="Cover"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        </div>

        <div className="glass border border-gray-200/70 dark:border-white/8 rounded-3xl p-6 mb-6 -mt-12 mx-4 relative z-10 shadow-xl">
          <div className="flex flex-col sm:flex-row items-start gap-5">
            <div className="relative -mt-16 flex-shrink-0">
              <img src={avatar} alt={displayName} className="w-24 h-24 rounded-3xl object-cover ring-4 ring-white dark:ring-navy-900" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                <div>
                  <h1 className="font-display text-2xl font-semibold text-gray-900 dark:text-white">{displayName}</h1>
                  <p className="text-sm text-teal-500 font-mono">@{user?.username || 'traveler'}</p>
                </div>
                <button
                  type="button"
                  onClick={() => signOut()}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-rose-500 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 hover:bg-rose-100 transition-colors"
                >
                  Logout
                </button>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                {user?.primaryEmailAddress?.emailAddress || 'Travel enthusiast'}
              </p>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5 text-xs text-gray-400">
                  <Globe size={13} className="text-teal-400" />
                  <span>Explorer</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-gray-400">
                  <Award size={13} className="text-amber-400" />
                  <span>TravelJournal Member</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          <StatCard value={stats.postCount ?? 0} label="Posts" icon={Camera} color="from-teal-500 to-cyan-400" />
          <StatCard value={stats.savedCount ?? 0} label="Saved" icon={Bookmark} color="from-purple-500 to-violet-400" />
          <StatCard value="—" label="Followers" icon={Users} color="from-rose-500 to-pink-400" />
          <StatCard value="—" label="Following" icon={Heart} color="from-amber-500 to-orange-400" />
        </div>

        <h2 className="font-display text-xl font-medium text-gray-900 dark:text-white mb-4">Recent Posts</h2>
        {userPosts.length > 0 ? (
          <div className="masonry-grid">
            {userPosts.map((post, i) => (
              <TravelCard key={post.id} post={post} index={i} />
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-400 py-12">No posts yet — create your first adventure!</p>
        )}
      </div>
    </PageTransition>
  )
}
