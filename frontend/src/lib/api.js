import axios from 'axios'

// In dev: Vite proxy forwards /api → http://localhost:5001
// In prod: set VITE_API_BASE_URL to your backend domain (e.g. https://api.yourdomain.com)
const baseURL = import.meta.env.VITE_API_BASE_URL || ''

export const api = axios.create({
  baseURL,
  timeout: 30000, // 30s — Serper per-place image fetches can take a while
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('traveljournal_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (error) => {
    // Auto-logout on 401 (expired/invalid token)
    if (error.response?.status === 401) {
      localStorage.removeItem('traveljournal_token')
      localStorage.removeItem('traveljournal_user')
      // Only redirect if not already on auth page
      if (!window.location.pathname.startsWith('/sign')) {
        window.location.href = '/sign-in'
      }
    }
    return Promise.reject(error)
  }
)

export const authApi = {
  register: (data) => api.post('/api/auth/register', data),
  login: (data) => api.post('/api/auth/login', data),
  me: () => api.get('/api/auth/me'),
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
