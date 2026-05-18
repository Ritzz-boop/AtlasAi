import axios from 'axios'

export const explorePlaces = async (req, res) => {
  const query = req.query.q?.trim()
  if (!query) {
    return res.status(400).json({ success: false, message: 'Query parameter q is required' })
  }

  const apiKey = process.env.SERPER_API_KEY
  if (!apiKey) {
    return res.status(500).json({ success: false, message: 'SERPER_API_KEY is not configured' })
  }

  const { data } = await axios.post(
    'https://google.serper.dev/places',
    { q: query, num: 10 },
    {
      headers: {
        'X-API-KEY': apiKey,
        'Content-Type': 'application/json',
      },
    }
  )

  const places = (data.places || []).map((place) => ({
    name: place.title || place.name || 'Unknown place',
    image: place.imageUrl || place.thumbnailUrl || '',
    description: place.address || place.snippet || place.category || 'Discover this destination',
    link: place.website || place.link || `https://www.google.com/search?q=${encodeURIComponent(place.title || query)}`,
    rating: place.rating,
    category: place.category,
  }))

  res.json({ success: true, query, places })
}
