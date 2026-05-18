import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { useAuthStore } from './store/useAuthStore'
import { useSavedStore } from './store/useSavedStore'
import Sidebar from './components/Sidebar'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Explore from './pages/Explore'
import CreatePost from './pages/CreatePost'
import Saved from './pages/Saved'
import Profile from './pages/Profile'
import Chat from './pages/Chat'
import SignInPage from './pages/SignIn'
import SignUpPage from './pages/SignUp'

const AUTH_ROUTES = ['/sign-in', '/sign-up']

function AppRoutes() {
  const init = useAuthStore((s) => s.init)
  const user = useAuthStore((s) => s.user)
  const isLoading = useAuthStore((s) => s.isLoading)
  const fetchSavedIds = useSavedStore((s) => s.fetchSavedIds)
  const location = useLocation()

  useEffect(() => { init() }, [init])
  useEffect(() => { if (user) fetchSavedIds() }, [user, fetchSavedIds])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-neutral-950">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const isAuthPage = AUTH_ROUTES.includes(location.pathname)

  if (isAuthPage) {
    return (
      <Routes>
        <Route path="/sign-in" element={<SignInPage />} />
        <Route path="/sign-up" element={<SignUpPage />} />
      </Routes>
    )
  }

  return (
    <div className="flex min-h-screen bg-white dark:bg-neutral-950">
      <Sidebar />
      <main className="flex-1 lg:ml-60 pt-16 lg:pt-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/create" element={<ProtectedRoute><CreatePost /></ProtectedRoute>} />
            <Route path="/saved" element={<ProtectedRoute><Saved /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
          </Routes>
        </div>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ThemeProvider>
  )
}
