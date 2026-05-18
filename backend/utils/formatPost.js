export const formatPostForClient = (post, savedPostIds = new Set()) => {
  const doc = post.toObject ? post.toObject({ virtuals: true }) : post
  const id = doc._id?.toString() || doc.id

  return {
    id,
    _id: id,
    title: doc.title,
    caption: doc.description,
    description: doc.description,
    location: doc.location,
    country: doc.country,
    image: doc.image,
    category: doc.category,
    tags: doc.tags || [],
    user: {
      name: doc.authorName,
      username: doc.authorName ? `@${doc.authorName.toLowerCase().replace(/\s+/g, '')}` : '@traveler',
      avatar: doc.authorAvatar || 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=80&h=80&fit=crop&crop=face',
    },
    authorId: doc.authorId,
    timeAgo: doc.timeAgo || 'Recently',
    likes: doc.likes ?? 0,
    comments: doc.comments ?? 0,
    saves: doc.saves ?? 0,
    weather: doc.weather || '',
    budget: doc.budget || '$$',
    duration: doc.duration || '',
    createdAt: doc.createdAt,
    isSaved: savedPostIds.has(id),
  }
}
