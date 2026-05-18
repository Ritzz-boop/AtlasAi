import { NavLink, useLocation, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Home, Compass, PlusSquare, Bookmark, User,
  Moon, Sun, Globe2, Menu, X, MessageCircle, LogOut
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useAuthStore } from '../store/useAuthStore'
import { useState } from 'react'

const navItems = [
  { path: '/',        icon: Home,          label: 'Home' },
  { path: '/explore', icon: Compass,       label: 'Explore' },
  { path: '/create',  icon: PlusSquare,    label: 'Create post' },
  { path: '/saved',   icon: Bookmark,      label: 'Saved' },
  { path: '/chat',    icon: MessageCircle, label: 'AI Chat' },
  { path: '/profile', icon: User,          label: 'Profile' },
]

function NavItem({ item, onClick }) {
  const location = useLocation()
  const isActive = location.pathname === item.path
  return (
    <NavLink
      to={item.path}
      onClick={onClick}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group relative
        ${isActive
          ? 'nav-active'
          : 'text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-neutral-100'
        }`}
    >
      {isActive && (
        <motion.div
          layoutId="nav-indicator"
          className="absolute inset-0 rounded-xl bg-neutral-100 dark:bg-neutral-800"
          transition={{ type: 'spring', stiffness: 400, damping: 35 }}
        />
      )}
      <item.icon size={18} className="relative z-10 flex-shrink-0" strokeWidth={isActive ? 2.2 : 1.8} />
      <span className="relative z-10">{item.label}</span>
    </NavLink>
  )
}

export default function Sidebar() {
  const { isDark, toggleTheme } = useTheme()
  const user = useAuthStore((s) => s.user)
  const token = useAuthStore((s) => s.token)
  const logout = useAuthStore((s) => s.logout)
  const [mobileOpen, setMobileOpen] = useState(false)

  const SidebarContent = () => (
    <div className="flex flex-col h-full py-5 px-4">
      {/* Logo */}
      <div className="mb-8 px-1">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center flex-shrink-0">
            <Globe2 size={16} className="text-white" strokeWidth={2} />
          </div>
          <span className="font-semibold text-[15px] text-neutral-900 dark:text-neutral-100 tracking-tight">
            TravelJournal
          </span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-0.5">
        {navItems.map((item) => (
          <NavItem key={item.path} item={item} onClick={() => setMobileOpen(false)} />
        ))}
      </nav>

      {/* Bottom */}
      <div className="space-y-1 mt-4">
        <div className="divider mb-3" />

        <button
          onClick={toggleTheme}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-neutral-500 dark:text-neutral-400
                     hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-neutral-100
                     transition-colors duration-150"
        >
          {isDark ? <Sun size={17} strokeWidth={1.8} /> : <Moon size={17} strokeWidth={1.8} />}
          {isDark ? 'Light mode' : 'Dark mode'}
        </button>

        {token ? (
          <div className="mt-3 px-1">
            <div className="flex items-center gap-3 py-2">
              <div className="w-8 h-8 rounded-full bg-neutral-200 dark:bg-neutral-700 flex-shrink-0 overflow-hidden">
                {user?.avatar
                  ? <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                  : <span className="w-full h-full flex items-center justify-center text-xs font-semibold text-neutral-600 dark:text-neutral-300">
                      {(user?.name || 'U')[0].toUpperCase()}
                    </span>
                }
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100 truncate leading-none">{user?.name || 'Traveler'}</p>
                <p className="text-[11px] text-neutral-400 truncate mt-0.5">@{user?.username || 'member'}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={logout}
              className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-sm text-neutral-500 dark:text-neutral-400
                         hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-900 transition-colors"
            >
              <LogOut size={15} strokeWidth={1.8} />
              Log out
            </button>
          </div>
        ) : (
          <div className="mt-3 space-y-2 px-1">
            <Link
              to="/sign-in"
              onClick={() => setMobileOpen(false)}
              className="btn-outline w-full block text-center"
            >
              Sign in
            </Link>
            <Link
              to="/sign-up"
              onClick={() => setMobileOpen(false)}
              className="btn-primary w-full block text-center"
            >
              Sign up
            </Link>
          </div>
        )}
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col fixed left-0 top-0 h-full w-60 z-40 bg-white dark:bg-neutral-950 border-r border-neutral-100 dark:border-neutral-800">
        <SidebarContent />
      </aside>

      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white dark:bg-neutral-950 border-b border-neutral-100 dark:border-neutral-800 px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-brand-500 flex items-center justify-center">
            <Globe2 size={14} className="text-white" />
          </div>
          <span className="font-semibold text-sm text-neutral-900 dark:text-neutral-100">TravelJournal</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-xl text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="lg:hidden fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="lg:hidden fixed inset-y-0 left-0 w-72 z-50 bg-white dark:bg-neutral-950 border-r border-neutral-100 dark:border-neutral-800"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
