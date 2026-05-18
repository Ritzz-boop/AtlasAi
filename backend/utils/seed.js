import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.join(__dirname, '..', '.env') })
import mongoose from 'mongoose'
import Post from '../models/Post.js'
import { connectDB } from '../config/db.js'

const seedPosts = [
  {
    title: 'Santorini Sunset',
    description: 'Watching the sun melt into the Aegean from a cliffside terrace in Oia. Some places just stop time.',
    location: 'Santorini, Greece',
    country: 'Greece',
    image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=600&h=800&fit=crop',
    category: 'Luxury',
    tags: ['#Santorini', '#Greece', '#Sunset'],
    authorId: 'seed-user',
    authorName: 'Sofia Reyes',
    authorAvatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b5bc?w=80&h=80&fit=crop&crop=face',
    weather: '☀️ 26°C',
    budget: '$$$$',
    duration: '7 days',
    likes: 1284,
    comments: 47,
    saves: 312,
  },
  {
    title: 'Chiang Mai Temples',
    description: 'Temple hopping in the old city. Every turn reveals another gold spire glinting in the morning light.',
    location: 'Chiang Mai, Thailand',
    country: 'Thailand',
    image: 'https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=600&h=500&fit=crop',
    category: 'Adventure',
    tags: ['#Thailand', '#Temple', '#Backpacking'],
    authorId: 'seed-user',
    authorName: 'Kenji Nakamura',
    authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=face',
    weather: '⛅ 31°C',
    budget: '$',
    duration: '14 days',
    likes: 893,
    comments: 31,
    saves: 198,
  },
  {
    title: 'Patagonia W Trek',
    description: 'Day 4 of the W Trek. My lungs have never worked harder and my eyes have never been more grateful.',
    location: 'Patagonia, Argentina',
    country: 'Argentina',
    image: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=600&h=900&fit=crop',
    category: 'Mountains',
    tags: ['#Patagonia', '#Hiking', '#TorresPaine'],
    authorId: 'seed-user',
    authorName: 'Amara Osei',
    authorAvatar: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=80&h=80&fit=crop&crop=face',
    weather: '🌬️ 8°C',
    budget: '$$',
    duration: '10 days',
    likes: 2341,
    comments: 89,
    saves: 754,
  },
  {
    title: 'Marrakech Medina',
    description: 'Lost in the medina for the third time today — and loving every wrong turn. The souks never sleep.',
    location: 'Marrakech, Morocco',
    country: 'Morocco',
    image: 'https://images.unsplash.com/photo-1539020140153-e479b8b21a9a?w=600&h=700&fit=crop',
    category: 'Solo Travel',
    tags: ['#Morocco', '#Medina', '#SoloTravel'],
    authorId: 'seed-user',
    authorName: 'Leila Benali',
    authorAvatar: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=80&h=80&fit=crop&crop=face',
    weather: '☀️ 28°C',
    budget: '$$',
    duration: '5 days',
    likes: 1567,
    comments: 62,
    saves: 423,
  },
  {
    title: 'Bali Rice Terraces',
    description: 'Morning mist over the Tegallalang terraces. Green layers stretching as far as the eye can see.',
    location: 'Ubud, Bali',
    country: 'Indonesia',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600&h=750&fit=crop',
    category: 'Nature',
    tags: ['#Bali', '#Ubud', '#RiceTerraces'],
    authorId: 'seed-user',
    authorName: 'Marcus Chen',
    authorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&crop=face',
    weather: '🌤️ 29°C',
    budget: '$',
    duration: '12 days',
    likes: 2103,
    comments: 74,
    saves: 589,
  },
  {
    title: 'Iceland Northern Lights',
    description: 'The aurora danced for three hours straight. No photo does justice to standing under that sky.',
    location: 'Reykjavik, Iceland',
    country: 'Iceland',
    image: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=600&h=800&fit=crop',
    category: 'Adventure',
    tags: ['#Iceland', '#Aurora', '#Winter'],
    authorId: 'seed-user',
    authorName: 'Ingrid Larsen',
    authorAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop&crop=face',
    weather: '❄️ -2°C',
    budget: '$$$',
    duration: '8 days',
    likes: 3421,
    comments: 112,
    saves: 891,
  },
]

const seed = async () => {
  await connectDB()
  const count = await Post.countDocuments()
  if (count > 0) {
    console.log(`Database already has ${count} posts. Skipping seed.`)
    await mongoose.disconnect()
    return
  }
  await Post.insertMany(seedPosts)
  console.log(`Seeded ${seedPosts.length} posts`)
  await mongoose.disconnect()
}

seed().catch((err) => {
  console.error(err)
  process.exit(1)
})
