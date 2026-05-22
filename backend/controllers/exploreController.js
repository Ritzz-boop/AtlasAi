import axios from 'axios'

const SERPER_HEADERS = (apiKey) => ({
  'X-API-KEY': apiKey,
  'Content-Type': 'application/json',
})

/**
 * Smartly enriches any raw query into a travel-intent search query.
 * e.g. "mumbai" → "best tourist places to visit in mumbai"
 */
function enrichQuery(raw) {
  const lower = raw.toLowerCase()
  const travelKeywords = [
    'tour', 'visit', 'travel', 'beach', 'place', 'attraction',
    'temple', 'fort', 'hill', 'lake', 'hotel', 'resort', 'things to do',
  ]
  const hasKeyword = travelKeywords.some((kw) => lower.includes(kw))
  return hasKeyword ? raw : `best places to visit in ${raw} tourist attractions`
}

/** Fetch a unique real image for a specific place name + location context */
async function fetchImageForPlace(placeName, locationContext, apiKey) {
  const queries = [
    `${placeName} ${locationContext}`,           // most specific
    `${placeName} travel photography`,            // broader
    `${placeName}`,                               // minimal fallback
  ]

  for (const q of queries) {
    try {
      const { data } = await axios.post(
        'https://google.serper.dev/images',
        { q, num: 5 },
        { headers: SERPER_HEADERS(apiKey) }
      )
      const imgs = data.images || []
      // Prefer imageUrl, fallback to thumbnailUrl — skip tiny/invalid ones
      for (const img of imgs) {
        const url = img.imageUrl || img.thumbnailUrl
        if (url && url.startsWith('http')) return url
      }
    } catch (_) {
      // try next query variant
    }
  }
  return null
}

/** Fire all three Serper APIs in parallel for speed */
async function fetchAllSources(enriched, apiKey) {
  const headers = SERPER_HEADERS(apiKey)

  const [placesRes, searchRes] = await Promise.allSettled([
    axios.post('https://google.serper.dev/places', { q: enriched, num: 10 }, { headers }),
    axios.post('https://google.serper.dev/search', { q: enriched, num: 10 }, { headers }),
  ])

  const places = placesRes.status === 'fulfilled' ? (placesRes.value.data.places || []) : []
  const organic = searchRes.status === 'fulfilled' ? (searchRes.value.data.organic || []) : []
  const answerBox = searchRes.status === 'fulfilled' ? searchRes.value.data.answerBox : null

  return { places, organic, answerBox }
}

/** Build deduped name list from places + organic results */
function collectCandidates(places, organic) {
  const candidates = []
  const seen = new Set()

  for (const place of places) {
    const name = (place.title || place.name || '').trim()
    if (!name || seen.has(name.toLowerCase())) continue
    seen.add(name.toLowerCase())
    candidates.push({ name, source: 'places', raw: place })
  }

  if (candidates.length < 6) {
    const travelSites = [
      'tripadvisor', 'holidify', 'makemytrip', 'thrillophilia',
      'goibibo', 'tourism', 'travel', 'places', 'tour', 'visit',
    ]
    for (const item of organic) {
      if (candidates.length >= 10) break
      const rawName = (item.title || '').replace(/ - .*$/, '').replace(/\|.*$/, '').trim()
      if (!rawName || seen.has(rawName.toLowerCase())) continue
      const isRelevant = travelSites.some(
        (s) => (item.link || '').includes(s) || (item.snippet || '').toLowerCase().includes(s)
      )
      if (!isRelevant) continue
      seen.add(rawName.toLowerCase())
      candidates.push({ name: rawName, source: 'organic', raw: item })
    }
  }

  return candidates
}

export const explorePlaces = async (req, res) => {
  try {
    const query = req.query.q?.trim()
    if (!query) {
      return res.status(400).json({ success: false, message: 'Query parameter q is required' })
    }

    const apiKey = process.env.SERPER_API_KEY
    if (!apiKey) {
      return res.status(500).json({ success: false, message: 'SERPER_API_KEY is not configured' })
    }

    const enriched = enrichQuery(query)

    const { places, organic, answerBox } = await fetchAllSources(enriched, apiKey)

    const candidates = collectCandidates(places, organic)

    // Fetch a real unique image for EVERY place in parallel
    const placesWithImages = await Promise.all(
      candidates.map(async ({ name, source, raw }) => {
        // Use whatever the Places API already gave us first (fastest)
        let image = raw.imageUrl || raw.thumbnailUrl || null

        // If no image, do a dedicated per-place image search
        if (!image) {
          image = await fetchImageForPlace(name, query, apiKey)
        }

        if (source === 'places') {
          return {
            name,
            image,
            description: raw.address || raw.snippet || raw.category || `Explore ${name}`,
            link: raw.website || `https://www.google.com/search?q=${encodeURIComponent(name + ' ' + query)}`,
            rating: raw.rating || null,
            ratingCount: raw.ratingCount || null,
            category: raw.category || 'Attraction',
          }
        } else {
          return {
            name,
            image,
            description: raw.snippet || `Discover ${name}`,
            link: raw.link || `https://www.google.com/search?q=${encodeURIComponent(name)}`,
            rating: null,
            ratingCount: null,
            category: 'Destination',
          }
        }
      })
    )

    // Filter out any that still have no image (don't show blank cards)
    const finalPlaces = placesWithImages.filter((p) => p.image)

    res.json({ success: true, query, enrichedQuery: enriched, places: finalPlaces, answerBox })
  } catch (err) {
    console.error('explorePlaces error:', err.message)
    res.status(500).json({ success: false, message: 'Failed to fetch places. Please try again.' })
  }
}
