import { useState } from 'react'
import { motion } from 'framer-motion'
import { Search, MapPin, ExternalLink, Loader2, AlertCircle } from 'lucide-react'
import PageTransition from '../components/PageTransition'
import { exploreApi } from '../lib/api'

export default function Explore() {
  const [query, setQuery] = useState('')
  const [submittedQuery, setSubmittedQuery] = useState('')
  const [places, setPlaces] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSearch = async (e) => {
    e.preventDefault()
    const q = query.trim()
    if (!q) return

    setSubmittedQuery(q)
    setLoading(true)
    setError(null)
    setPlaces([])

    try {
      const { data } = await exploreApi.search(q)
      setPlaces(data.places || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch places')
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageTransition>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <p className="section-label">Discover</p>
          <h1 className="font-display text-3xl font-semibold text-gray-900 dark:text-white mb-2">
            Explore the World
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Search real-time place data powered by Google Serper
          </p>
        </div>

        <form onSubmit={handleSearch} className="relative mb-8">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a destination — e.g. Bali beaches, Tokyo ramen..."
            className="input-field pl-12 text-sm pr-28"
          />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="absolute right-3 top-1/2 -translate-y-1/2 btn-primary text-xs px-4 py-2 disabled:opacity-50"
          >
            {loading ? <Loader2 size={14} className="animate-spin" /> : 'Search'}
          </button>
        </form>

        {error && (
          <div className="flex items-center gap-2 p-4 mb-6 rounded-2xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 text-sm">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 size={32} className="text-teal-500 animate-spin mb-4" />
            <p className="text-gray-400 text-sm">Finding places for &quot;{submittedQuery}&quot;...</p>
          </div>
        )}

        {!loading && places.length > 0 && (
          <>
            <h2 className="font-display text-lg font-medium text-gray-900 dark:text-white mb-4">
              Results for &quot;{submittedQuery}&quot;
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {places.map((place, i) => (
                <motion.a
                  key={`${place.name}-${i}`}
                  href={place.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  whileHover={{ y: -4 }}
                  className="group glass border border-gray-200/70 dark:border-white/8 rounded-3xl overflow-hidden hover:shadow-xl transition-shadow"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-white/5">
                    {place.image ? (
                      <img
                        src={place.image}
                        alt={place.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl">🌍</div>
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-display font-semibold text-gray-900 dark:text-white">{place.name}</h3>
                      <ExternalLink size={14} className="text-teal-500 flex-shrink-0 mt-1" />
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-2">
                      {place.description}
                    </p>
                    {place.rating && (
                      <span className="text-xs font-mono text-amber-500">★ {place.rating}</span>
                    )}
                    {place.category && (
                      <span className="ml-2 text-xs font-mono text-gray-400">{place.category}</span>
                    )}
                  </div>
                </motion.a>
              ))}
            </div>
          </>
        )}

        {!loading && submittedQuery && places.length === 0 && !error && (
          <div className="text-center py-20 glass rounded-3xl border border-gray-200/70 dark:border-white/8">
            <p className="text-5xl mb-4">🔍</p>
            <p className="font-display text-xl text-gray-700 dark:text-gray-300">No places found</p>
            <p className="text-sm text-gray-400 mt-2">Try a different search term</p>
          </div>
        )}

        {!submittedQuery && !loading && (
          <div className="text-center py-16 glass rounded-3xl border border-dashed border-gray-200 dark:border-white/10">
            <MapPin size={40} className="mx-auto text-teal-400 mb-4" />
            <p className="text-gray-500 dark:text-gray-400">Enter a destination to start exploring</p>
          </div>
        )}
      </div>
    </PageTransition>
  )
}
