import mongoose from 'mongoose'

const savedPostSchema = new mongoose.Schema(
  {
    clerkId: { type: String, required: true, index: true },
    post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true },
  },
  { timestamps: true }
)

savedPostSchema.index({ clerkId: 1, post: 1 }, { unique: true })

export default mongoose.model('SavedPost', savedPostSchema)
