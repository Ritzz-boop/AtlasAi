import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, MapPin, ExternalLink, Loader2, AlertCircle, Star } from 'lucide-react'
import PageTransition from '../components/PageTransition'
import { exploreApi } from '../lib/api'

function PlaceCard({ place, index }) {
  const [imgError, setImgError] = useState(false)

  return (
    <motion.a
      href={place.link}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="card overflow-hidden group block"
    >
      {/* Image */}
      <div className="aspect-[4/3] overflow-hidden bg-neutral-100 dark:bg-neutral-800 relative">
        {place.image && !imgError ? (
          <img
            src={place.image}
            alt={place.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-neutral-300 dark:text-neutral-600">
            <MapPin size={32} />
            <span className="text-xs text-neutral-400 dark:text-neutral-500">{place.name}</span>
          </div>
        )}
        {/* Category badge */}
        {place.category && (
          <span className="absolute top-3 left-3 text-[10px] font-semibold uppercase tracking-wide bg-black/50 text-white backdrop-blur-sm px-2 py-1 rounded-full">
            {place.category}
          </span>
        )}
        {/* External link icon */}
        <span className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center rounded-full bg-white/80 dark:bg-neutral-900/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <ExternalLink size={12} className="text-neutral-600 dark:text-neutral-300" />
        </span>
      </div>

      {/* Body */}
      <div className="p-4">
        <h3 className="font-semibold text-sm text-neutral-900 dark:text-neutral-100 leading-snug mb-1.5 line-clamp-1">
          {place.name}
        </h3>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2 leading-relaxed mb-2.5">
          {place.description}
        </p>
        {/* Rating */}
        {place.rating && (
          <div className="flex items-center gap-1.5">
            <Star size={11} className="fill-amber-400 text-amber-400" />
            <span className="text-xs font-semibold text-amber-500">{place.rating}</span>
            {place.ratingCount && (
              <span className="text-[10px] text-neutral-400">({place.ratingCount.toLocaleString()})</span>
            )}
          </div>
        )}
      </div>
    </motion.a>
  )
}

const SUGGESTIONS = ['Udupi', 'Mumbai', 'Rajasthan', 'Goa beaches', 'Coorg hills', 'Kerala backwaters', 'Bali Indonesia', 'Paris France']

export default function Explore() {
  const [query, setQuery] = useState('')
  const [submittedQuery, setSubmittedQuery] = useState('')
  const [places, setPlaces] = useState([])
  const [answerBox, setAnswerBox] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const inputRef = useRef(null)

  const runSearch = async (q) => {
    const trimmed = q.trim()
    if (!trimmed) return
    setQuery(trimmed)
    setSubmittedQuery(trimmed)
    setLoading(true)
    setError(null)
    setPlaces([])
    setAnswerBox(null)

    try {
      const { data } = await exploreApi.search(trimmed)
      setPlaces(data.places || [])
      setAnswerBox(data.answerBox || null)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch places. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    runSearch(query)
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
            Search any city, region, or landmark — powered by Google
          </p>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-3 mb-4">
          <div className="relative flex-1">
            <Search size={15} strokeWidth={2} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Udupi, Mumbai, Rajasthan, Bali…"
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

        {/* Suggestion chips */}
        {!submittedQuery && (
          <div className="flex flex-wrap gap-2 mb-8">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => runSearch(s)}
                className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full
                           bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300
                           hover:bg-brand-50 dark:hover:bg-brand-900/30 hover:text-brand-600 dark:hover:text-brand-400
                           transition-colors duration-150"
              >
                <MapPin size={10} />
                {s}
              </button>
            ))}
          </div>
        )}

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
            <p className="text-sm text-neutral-400">Searching Google for <span className="font-medium text-neutral-600 dark:text-neutral-300">"{submittedQuery}"</span>…</p>
          </div>
        )}

        {/* Results */}
        <AnimatePresence>
          {!loading && places.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>

              {/* Answer box */}
              {answerBox && (
                <div className="mb-6 p-4 rounded-xl border border-brand-100 dark:border-brand-900/50 bg-brand-50/50 dark:bg-brand-950/30">
                  {answerBox.title && (
                    <p className="text-xs font-semibold text-brand-600 dark:text-brand-400 mb-1 uppercase tracking-wide">{answerBox.title}</p>
                  )}
                  <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed line-clamp-3">{answerBox.snippet}</p>
                </div>
              )}

              {/* Results header */}
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
                  Places in <span className="text-brand-600 dark:text-brand-400">"{submittedQuery}"</span>
                </h2>
                <span className="text-xs text-neutral-400">{places.length} results</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {places.map((place, i) => (
                  <PlaceCard key={`${place.name}-${i}`} place={place} index={i} />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty state */}
        {!loading && submittedQuery && places.length === 0 && !error && (
          <div className="text-center py-20 border border-dashed border-neutral-200 dark:border-neutral-700 rounded-2xl">
            <p className="text-3xl mb-3">🔍</p>
            <p className="font-medium text-neutral-700 dark:text-neutral-300 mb-1">No places found for "{submittedQuery}"</p>
            <p className="text-sm text-neutral-400">Try a different search — e.g. add "tourist places" or "beaches"</p>
          </div>
        )}

        {/* Default / landing state */}
        {!submittedQuery && !loading && (
          <div className="text-center py-20 border border-dashed border-neutral-200 dark:border-neutral-700 rounded-2xl">
            <MapPin size={36} className="mx-auto text-neutral-300 dark:text-neutral-600 mb-3" />
            <p className="font-medium text-neutral-600 dark:text-neutral-400 mb-1">Search any destination</p>
            <p className="text-sm text-neutral-400">Try the quick suggestions above ↑</p>
          </div>
        )}

      </div>
    </PageTransition>
  )
}
