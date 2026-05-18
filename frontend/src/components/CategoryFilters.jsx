import { motion } from 'framer-motion'
import { Waves, Mountain, Zap, Crown, Users, Trees, Globe } from 'lucide-react'

const icons = {
  All: Globe,
  Beaches: Waves,
  Mountains: Mountain,
  Adventure: Zap,
  Luxury: Crown,
  'Solo Travel': Users,
  Nature: Trees,
}

const colors = {
  All: 'from-teal-500 to-cyan-400',
  Beaches: 'from-blue-500 to-cyan-400',
  Mountains: 'from-slate-600 to-slate-400',
  Adventure: 'from-orange-500 to-amber-400',
  Luxury: 'from-amber-500 to-yellow-400',
  'Solo Travel': 'from-purple-500 to-violet-400',
  Nature: 'from-emerald-500 to-green-400',
}

export default function CategoryFilters({ categories, active, onChange }) {
  return (
    <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
      {categories.map((cat, i) => {
        const isActive = active === cat
        const Icon = icons[cat] || Globe
        const gradient = colors[cat] || 'from-gray-500 to-gray-400'

        return (
          <motion.button
            key={cat}
            onClick={() => onChange(cat)}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.95 }}
            className={`relative flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-medium
                        whitespace-nowrap flex-shrink-0 transition-all duration-300 ${
              isActive
                ? 'text-white shadow-md'
                : 'text-gray-500 dark:text-gray-400 bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 hover:border-teal-300 dark:hover:border-teal-500/50 hover:text-teal-600 dark:hover:text-teal-400'
            }`}
          >
            {isActive && (
              <motion.div
                layoutId="categoryActive"
                className={`absolute inset-0 rounded-2xl bg-gradient-to-r ${gradient}`}
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                style={{ boxShadow: '0 4px 20px rgba(20, 184, 166, 0.3)' }}
              />
            )}
            <Icon size={14} className="relative z-10 flex-shrink-0" />
            <span className="relative z-10">{cat}</span>
          </motion.button>
        )
      })}
    </div>
  )
}
