import axios from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL || ''

export const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('traveljournal_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('traveljournal_token')
      localStorage.removeItem('traveljournal_user')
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
