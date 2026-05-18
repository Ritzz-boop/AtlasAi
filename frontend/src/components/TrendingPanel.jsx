import { Link } from 'react-router-dom'
import { Compass, MessageCircle, PlusSquare } from 'lucide-react'

const quickLinks = [
  {
    icon: Compass,
    label: 'Explore places',
    sub: 'Search destinations with real-time data',
    to: '/explore',
    color: 'text-blue-500',
    bg: 'bg-blue-50 dark:bg-blue-500/10',
  },
  {
    icon: PlusSquare,
    label: 'Create a post',
    sub: 'Share your travel story',
    to: '/create',
    color: 'text-brand-500',
    bg: 'bg-brand-50 dark:bg-brand-500/10',
  },
  {
    icon: MessageCircle,
    label: 'Ask the AI',
    sub: 'Get personalised travel advice',
    to: '/chat',
    color: 'text-emerald-500',
    bg: 'bg-emerald-50 dark:bg-emerald-500/10',
  },
]

export default function TrendingPanel() {
  return (
    <aside className="hidden xl:flex flex-col w-72 flex-shrink-0 gap-4">
      {/* Quick actions */}
      <div className="card p-5">
        <p className="section-label">Quick actions</p>
        <div className="space-y-2 mt-3">
          {quickLinks.map(({ icon: Icon, label, sub, to, color, bg }) => (
            <Link
              key={to}
              to={to}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors group"
            >
              <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center flex-shrink-0`}>
                <Icon size={16} className={color} strokeWidth={2} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100 leading-none">{label}</p>
                <p className="text-[11px] text-neutral-400 mt-0.5 leading-snug">{sub}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* About */}
      <div className="card p-5">
        <p className="section-label">About</p>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed mt-2">
          TravelJournal is your personal space to document adventures, discover destinations,
          and connect with fellow travellers.
        </p>
        <div className="divider my-4" />
        <p className="text-[11px] text-neutral-400">
          © {new Date().getFullYear()} TravelJournal · Built with ❤️
        </p>
      </div>
    </aside>
  )
}
