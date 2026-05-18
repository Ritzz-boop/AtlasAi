import axios from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL || ''

export const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
})

export const setAuthToken = (getToken) => {
  api.interceptors.request.use(async (config) => {
    try {
      const token = await getToken()
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    } catch {
      // unauthenticated request
    }
    return config
  })
}

export const postsApi = {
  list: (params) => api.get('/api/posts', { params }),
  create: (data) => api.post('/api/posts', data),
}

export const usersApi = {
  me: () => api.get('/api/users/me'),
  savePost: (postId) => api.post('/api/users/save-post', { postId }),
  savedPosts: () => api.get('/api/users/saved-posts'),
  removeSaved: (id) => api.delete(`/api/users/save-post/${id}`),
}

export const exploreApi = {
  search: (q) => api.get('/api/explore', { params: { q } }),
}

export const chatApi = {
  send: (message) => api.post('/api/chat', { message }),
}
