import SavedPost from '../models/SavedPost.js'
import Post from '../models/Post.js'
import { formatPostForClient } from '../utils/formatPost.js'

export const savePost = async (req, res) => {
  const { postId } = req.body
  if (!postId) {
    return res.status(400).json({ success: false, message: 'postId is required' })
  }

  const post = await Post.findById(postId)
  if (!post) {
    return res.status(404).json({ success: false, message: 'Post not found' })
  }

  const existing = await SavedPost.findOne({ userId: req.userId, post: postId })
  if (existing) {
    return res.json({ success: true, message: 'Already saved', saved: true })
  }

  await SavedPost.create({ userId: req.userId, post: postId })
  await Post.findByIdAndUpdate(postId, { $inc: { saves: 1 } })

  res.status(201).json({ success: true, message: 'Post saved', saved: true })
}

export const getSavedPosts = async (req, res) => {
  const saved = await SavedPost.find({ userId: req.userId })
    .populate('post')
    .sort({ createdAt: -1 })

  const posts = saved
    .filter((s) => s.post)
    .map((s) => ({
      ...formatPostForClient(s.post, new Set([s.post._id.toString()])),
      savedId: s._id.toString(),
    }))

  res.json({ success: true, posts, count: posts.length })
}

export const removeSavedPost = async (req, res) => {
  const { id } = req.params

  const saved = await SavedPost.findOne({
    userId: req.userId,
    $or: [{ _id: id }, { post: id }],
  })

  if (!saved) {
    return res.status(404).json({ success: false, message: 'Saved post not found' })
  }

  await SavedPost.deleteOne({ _id: saved._id })
  await Post.findByIdAndUpdate(saved.post, { $inc: { saves: -1 } })

  res.json({ success: true, message: 'Post removed from saved' })
}

export const getMe = async (req, res) => {
  const postCount = await Post.countDocuments({ authorId: req.userId })
  const savedCount = await SavedPost.countDocuments({ userId: req.userId })

  res.json({
    success: true,
    user: {
      id: req.dbUser._id.toString(),
      name: req.dbUser.name,
      email: req.dbUser.email,
      username: req.dbUser.username || req.dbUser.email.split('@')[0],
      avatar: req.dbUser.avatar,
      postCount,
      savedCount,
    },
  })
}
