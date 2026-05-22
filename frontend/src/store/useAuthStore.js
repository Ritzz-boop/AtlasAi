import { create } from 'zustand'
import { authApi } from '../lib/api'

const TOKEN_KEY = 'traveljournal_token'
const USER_KEY = 'traveljournal_user'

export const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem(TOKEN_KEY) || null,
  isLoading: true,

  init: async () => {
    const token = localStorage.getItem(TOKEN_KEY)
    const savedUser = localStorage.getItem(USER_KEY)

    if (!token) {
      set({ isLoading: false, user: null, token: null })
      return
    }

    if (savedUser) {
      try {
        set({ user: JSON.parse(savedUser), token, isLoading: true })
      } catch {
        localStorage.removeItem(USER_KEY)
      }
    }

    try {
      const { data } = await authApi.me()
      localStorage.setItem(USER_KEY, JSON.stringify(data.user))
      set({ user: data.user, token, isLoading: false })
    } catch {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
      set({ user: null, token: null, isLoading: false })
    }
  },

  login: async (email, password) => {
    const { data } = await authApi.login({
      email: email.trim(),
      password: password.trim(),
    })
    localStorage.setItem(TOKEN_KEY, data.token)
    localStorage.setItem(USER_KEY, JSON.stringify(data.user))
    set({ token: data.token, user: data.user })
    return data.user
  },

  register: async (name, email, password) => {
    const { data } = await authApi.register({
      name: name.trim(),
      email: email.trim(),
      password: password.trim(),
    })
    localStorage.setItem(TOKEN_KEY, data.token)
    localStorage.setItem(USER_KEY, JSON.stringify(data.user))
    set({ token: data.token, user: data.user })
    return data.user
  },

  logout: () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    set({ user: null, token: null })
  },

  isAuthenticated: () => !!get().token,
}))
