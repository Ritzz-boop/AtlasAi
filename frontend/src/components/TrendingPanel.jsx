import { motion } from 'framer-motion'
import { TrendingUp, MapPin, UserPlus, Flame } from 'lucide-react'
import { trendingDestinations, suggestedTravelers } from '../data/travelData'

export default function TrendingPanel() {
  return (
    <aside className="hidden xl:flex flex-col w-72 flex-shrink-0 gap-5">
      {/* Trending Destinations */}
      <div className="glass rounded-3xl border border-gray-200/70 dark:border-white/8 p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-orange-400 to-rose-500 flex items-center justify-center">
            <Flame size={14} className="text-white" />
          </div>
          <div>
            <p className="section-label mb-0 leading-none">Trending Now</p>
            <p className="text-[11px] text-gray-400">Popular destinations</p>
          </div>
        </div>

        <div className="space-y-3">
          {trendingDestinations.map((dest, i) => (
            <motion.div
              key={dest.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ x: 3 }}
              className="flex items-center gap-3 group cursor-pointer"
            >
              <div className="text-[11px] font-mono font-bold text-gray-300 dark:text-gray-600 w-4 text-center">
                {i + 1}
              </div>
              <div className="relative overflow-hidden w-14 h-10 rounded-xl flex-shrink-0">
                <img
                  src={dest.image}
                  alt={dest.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <MapPin size={10} className="text-teal-400 flex-shrink-0" />
                  <p className="text-sm font-semibold text-gray-900 dark:text-white truncate group-hover:text-teal-500 dark:group-hover:text-teal-400 transition-colors">
                    {dest.name}
                  </p>
                </div>
                <p className="text-[11px] text-gray-400">{dest.country} · {dest.posts} posts</p>
              </div>
              <span className="text-[10px] font-mono font-bold text-emerald-500 flex-shrink-0">
                {dest.trend}
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Suggested Travelers */}
      <div className="glass rounded-3xl border border-gray-200/70 dark:border-white/8 p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-400 flex items-center justify-center">
            <UserPlus size={14} className="text-white" />
          </div>
          <div>
            <p className="section-label mb-0 leading-none">Suggested</p>
            <p className="text-[11px] text-gray-400">Travelers to follow</p>
          </div>
        </div>

        <div className="space-y-4">
          {suggestedTravelers.map((traveler, i) => (
            <motion.div
              key={traveler.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + i * 0.1 }}
              className="flex items-center gap-3"
            >
              <div className="relative">
                <img
                  src={traveler.avatar}
                  alt={traveler.name}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-teal-400/30"
                />
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-white dark:border-navy-900" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{traveler.name}</p>
                <p className="text-[11px] text-gray-400">{traveler.followers} followers</p>
              </div>
              <button className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:text-teal-500
                                 bg-teal-50 dark:bg-teal-500/10 hover:bg-teal-100 dark:hover:bg-teal-500/20
                                 px-3 py-1.5 rounded-xl transition-all duration-200">
                Follow
              </button>
            </motion.div>
          ))}
        </div>

        <button className="w-full mt-4 text-xs font-medium text-teal-500 dark:text-teal-400 hover:text-teal-600 text-center py-2 rounded-xl hover:bg-teal-50 dark:hover:bg-teal-500/10 transition-all duration-200">
          See all suggestions →
        </button>
      </div>

      {/* Stats Widget */}
      <div className="relative overflow-hidden rounded-3xl p-5 bg-gradient-to-br from-teal-500 to-cyan-400 shadow-lg glow-teal">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-8 translate-x-8" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-6 -translate-x-6" />
        <div className="relative z-10">
          <p className="text-xs font-mono text-white/80 uppercase tracking-widest mb-3">Your Journey</p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { value: '127', label: 'Posts' },
              { value: '47', label: 'Countries' },
              { value: '24.6k', label: 'Followers' },
            ].map(stat => (
              <div key={stat.label} className="text-center">
                <p className="font-display font-bold text-white text-xl leading-none">{stat.value}</p>
                <p className="text-[10px] text-white/70 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
          <button className="w-full mt-4 bg-white/20 hover:bg-white/30 text-white text-xs font-semibold py-2 rounded-xl transition-colors border border-white/30">
            View Analytics →
          </button>
        </div>
      </div>
    </aside>
  )
}
