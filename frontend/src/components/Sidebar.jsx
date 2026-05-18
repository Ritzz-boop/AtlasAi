import { NavLink, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Home, Compass, PlusSquare, Bookmark, User, Moon, Sun, Globe, Menu, X, MessageCircle
} from 'lucide-react'
import { useUser, SignInButton, UserButton } from '@clerk/clerk-react'
import { useTheme } from '../context/ThemeContext'
import { useState } from 'react'

const navItems = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/explore', icon: Compass, label: 'Explore' },
  { path: '/create', icon: PlusSquare, label: 'Create', protected: true },
  { path: '/saved', icon: Bookmark, label: 'Saved', protected: true },
  { path: '/chat', icon: MessageCircle, label: 'AI Chat', protected: true },
  { path: '/profile', icon: User, label: 'Profile', protected: true },
]

export default function Sidebar() {
  const { isDark, toggleTheme } = useTheme()
  const { isSignedIn, user } = useUser()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  const SidebarContent = () => (
    <div className="flex flex-col h-full py-6 px-3">
      {/* Logo */}
      <div className="px-3 mb-10">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-400 flex items-center justify-center glow-teal-sm">
            <Globe size={18} className="text-white" />
          </div>
          <div>
            <p className="font-display font-semibold text-gray-900 dark:text-white leading-none text-[15px]">
              Travel<span className="gradient-text">Journal</span>
            </p>
            <p className="text-[10px] font-mono text-gray-400 dark:text-gray-500 mt-0.5 tracking-wider">Your world, your story</p>
          </div>
        </motion.div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1.5">
        {navItems.map((item, i) => {
          const isActive = location.pathname === item.path
          return (
            <motion.div
              key={item.path}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07 }}
            >
              <NavLink
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={`group flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 relative ${
                  isActive
                    ? 'text-white'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100/80 dark:hover:bg-white/5'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute inset-0 rounded-2xl bg-gradient-to-r from-teal-500 to-cyan-400 glow-teal"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <item.icon
                  size={20}
                  className={`relative z-10 transition-transform duration-300 ${
                    isActive ? '' : 'group-hover:scale-110'
                  }`}
                />
                <span className="relative z-10 font-medium text-sm">{item.label}</span>
                {isActive && (
                  <motion.div
                    className="absolute right-3 w-1.5 h-1.5 rounded-full bg-white/80 z-10"
                    layoutId="activeDot"
                  />
                )}
              </NavLink>
            </motion.div>
          )
        })}
      </nav>

      {/* Bottom: Theme Toggle */}
      <div className="mt-6 px-1">
        <div className="h-px bg-gray-200 dark:bg-white/10 mb-5" />
        <motion.button
          onClick={toggleTheme}
          whileTap={{ scale: 0.95 }}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300
                     text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white
                     hover:bg-gray-100/80 dark:hover:bg-white/5 group"
        >
          <motion.div
            animate={{ rotate: isDark ? 180 : 0 }}
            transition={{ duration: 0.5, type: 'spring' }}
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </motion.div>
          <span className="text-sm font-medium">{isDark ? 'Light Mode' : 'Dark Mode'}</span>
        </motion.button>

        <div className="mt-4 px-3">
          <div className="flex items-center gap-2.5">
            <UserButton afterSignOutUrl="/" appearance={{ elements: { avatarBox: 'w-8 h-8' } }} />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">{user?.firstName || 'Traveler'}</p>
              <p className="text-[10px] text-gray-400 truncate">@{user?.username || 'member'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col fixed left-0 top-0 h-full w-60 z-40
                        glass border-r border-gray-200/80 dark:border-white/8">
        <SidebarContent />
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 glass border-b border-gray-200/80 dark:border-white/10 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-400 flex items-center justify-center">
            <Globe size={16} className="text-white" />
          </div>
          <span className="font-display font-semibold text-gray-900 dark:text-white">
            Travel<span className="gradient-text">Journal</span>
          </span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <motion.div
        initial={false}
        animate={{ x: mobileOpen ? 0 : '-100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="lg:hidden fixed inset-y-0 left-0 w-72 z-50 glass border-r border-gray-200/80 dark:border-white/10"
      >
        <SidebarContent />
      </motion.div>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setMobileOpen(false)}
          className="lg:hidden fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
        />
      )}
    </>
  )
}
