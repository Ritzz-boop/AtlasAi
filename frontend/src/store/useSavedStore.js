import { create } from 'zustand'
import { usersApi } from '../lib/api'

export const useSavedStore = create((set, get) => ({
  savedIds: new Set(),
  loading: false,

  setSavedIds: (ids) => set({ savedIds: new Set(ids) }),

  fetchSavedIds: async () => {
    try {
      set({ loading: true })
      const { data } = await usersApi.savedPosts()
      const ids = data.posts.map((p) => p.id || p._id)
      set({ savedIds: new Set(ids), loading: false })
      return ids
    } catch {
      set({ loading: false })
      return []
    }
  },

  isSaved: (postId) => get().savedIds.has(postId),

  toggleSave: async (postId) => {
    const { savedIds } = get()
    const isCurrentlySaved = savedIds.has(postId)

    if (isCurrentlySaved) {
      await usersApi.removeSaved(postId)
      const next = new Set(savedIds)
      next.delete(postId)
      set({ savedIds: next })
      return false
    }

    await usersApi.savePost(postId)
    const next = new Set(savedIds)
    next.add(postId)
    set({ savedIds: next })
    return true
  },
}))
