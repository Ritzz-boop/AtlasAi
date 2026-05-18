import mongoose from 'mongoose'

const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    country: { type: String, trim: true, default: '' },
    image: { type: String, required: true },
    category: { type: String, trim: true, default: 'Adventure' },
    tags: [{ type: String, trim: true }],
    authorId: { type: String, required: true, index: true },
    authorName: { type: String, default: 'Traveler' },
    authorAvatar: { type: String, default: '' },
    weather: { type: String, default: '' },
    budget: { type: String, default: '$$' },
    duration: { type: String, default: '' },
    likes: { type: Number, default: 0 },
    comments: { type: Number, default: 0 },
    saves: { type: Number, default: 0 },
  },
  { timestamps: true }
)

postSchema.virtual('timeAgo').get(function timeAgo() {
  const diff = Date.now() - this.createdAt
  const hours = Math.floor(diff / 3600000)
  if (hours < 1) return 'Just now'
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return `${Math.floor(days / 7)}w ago`
})

postSchema.set('toJSON', { virtuals: true })
postSchema.set('toObject', { virtuals: true })

export default mongoose.model('Post', postSchema)
