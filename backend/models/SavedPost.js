import mongoose from 'mongoose'

const savedPostSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true },
  },
  { timestamps: true }
)

savedPostSchema.index({ userId: 1, post: 1 }, { unique: true })

export default mongoose.model('SavedPost', savedPostSchema)
