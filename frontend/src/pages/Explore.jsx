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

        {/* Header */}
        <div className="mb-8">
          <p className="section-label">Discover</p>
          <h1 className="text-3xl font-semibold text-neutral-900 dark:text-neutral-100 tracking-tight mb-1">
            Explore the world
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            Real-time place search powered by Google Serper
          </p>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-3 mb-8">
          <div className="relative flex-1">
            <Search size={15} strokeWidth={2} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a destination — e.g. Bali beaches, Tokyo ramen…"
              className="input-field pl-10"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="btn-primary px-6 flex-shrink-0"
          >
            {loading ? <Loader2 size={15} className="animate-spin" /> : 'Search'}
          </button>
        </form>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 p-4 mb-6 rounded-xl bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 text-sm border border-red-100 dark:border-red-500/20">
            <AlertCircle size={14} />
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-24">
            <Loader2 size={28} className="text-brand-500 animate-spin mb-3" />
            <p className="text-sm text-neutral-400">Finding places for "{submittedQuery}"…</p>
          </div>
        )}

        {/* Results */}
        {!loading && places.length > 0 && (
          <>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
                Results for "{submittedQuery}"
              </h2>
              <span className="text-xs text-neutral-400">{places.length} places</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {places.map((place, i) => (
                <motion.a
                  key={`${place.name}-${i}`}
                  href={place.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.3 }}
                  className="card overflow-hidden group block"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-neutral-100 dark:bg-neutral-800">
                    {place.image ? (
                      <img
                        src={place.image}
                        alt={place.name}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl text-neutral-300 dark:text-neutral-600">
                        <MapPin size={32} />
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <h3 className="font-semibold text-sm text-neutral-900 dark:text-neutral-100 leading-snug">
                        {place.name}
                      </h3>
                      <ExternalLink size={13} className="text-neutral-400 flex-shrink-0 mt-0.5" />
                    </div>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2 leading-relaxed">
                      {place.description}
                    </p>
                    <div className="flex items-center gap-3 mt-2.5">
                      {place.rating && (
                        <span className="text-xs font-medium text-amber-500">★ {place.rating}</span>
                      )}
                      {place.category && (
                        <span className="tag-pill">{place.category}</span>
                      )}
                    </div>
                  </div>
                </motion.a>
              ))}
            </div>
          </>
        )}

        {/* Empty state after search */}
        {!loading && submittedQuery && places.length === 0 && !error && (
          <div className="text-center py-20 border border-dashed border-neutral-200 dark:border-neutral-700 rounded-2xl">
            <p className="text-2xl mb-3">🔍</p>
            <p className="font-medium text-neutral-700 dark:text-neutral-300 mb-1">No places found</p>
            <p className="text-sm text-neutral-400">Try a different search term</p>
          </div>
        )}

        {/* Default state */}
        {!submittedQuery && !loading && (
          <div className="text-center py-20 border border-dashed border-neutral-200 dark:border-neutral-700 rounded-2xl">
            <MapPin size={32} className="mx-auto text-neutral-300 dark:text-neutral-600 mb-3" />
            <p className="font-medium text-neutral-600 dark:text-neutral-400">Enter a destination to start exploring</p>
          </div>
        )}
      </div>
    </PageTransition>
  )
}
