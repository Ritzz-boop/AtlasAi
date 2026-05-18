import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    clerkId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    email: { type: String, trim: true },
    name: { type: String, trim: true },
    username: { type: String, trim: true },
    avatar: { type: String },
  },
  { timestamps: true }
)

export default mongoose.model('User', userSchema)
