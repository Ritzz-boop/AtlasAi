import Post from '../models/Post.js'
import SavedPost from '../models/SavedPost.js'
import { getAuth } from '../middleware/auth.js'
import { formatPostForClient } from '../utils/formatPost.js'

const getSavedIds = async (clerkId) => {
  if (!clerkId) return new Set()
  const saved = await SavedPost.find({ clerkId }).select('post')
  return new Set(saved.map((s) => s.post.toString()))
}

export const getPosts = async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1)
  const limit = Math.min(20, Math.max(1, parseInt(req.query.limit, 10) || 6))
  const skip = (page - 1) * limit
  const search = req.query.search?.trim()

  const filter = search
    ? {
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { location: { $regex: search, $options: 'i' } },
          { tags: { $regex: search, $options: 'i' } },
        ],
      }
    : {}

  const [posts, total] = await Promise.all([
    Post.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Post.countDocuments(filter),
  ])

  const { userId: clerkId } = getAuth(req)
  const savedIds = await getSavedIds(clerkId)

  res.json({
    success: true,
    posts: posts.map((p) => formatPostForClient(p, savedIds)),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasMore: skip + posts.length < total,
    },
  })
}

export const createPost = async (req, res) => {
  const { title, description, location, image, category, tags, country, weather, budget, duration } = req.body

  if (!title?.trim() || !description?.trim() || !location?.trim() || !image) {
    return res.status(400).json({
      success: false,
      message: 'title, description, location, and image are required',
    })
  }

  const post = await Post.create({
    title: title.trim(),
    description: description.trim(),
    location: location.trim(),
    country: country?.trim() || '',
    image,
    category: category?.trim() || 'Adventure',
    tags: Array.isArray(tags) ? tags : [],
    authorId: req.clerkId,
    authorName: req.dbUser?.name || 'Traveler',
    authorAvatar: req.dbUser?.avatar || '',
    weather: weather?.trim() || '',
    budget: budget || '$$',
    duration: duration?.trim() || '',
  })

  res.status(201).json({
    success: true,
    post: formatPostForClient(post),
  })
}
