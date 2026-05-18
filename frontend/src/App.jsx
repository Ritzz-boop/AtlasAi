import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { useAuth } from '@clerk/clerk-react'
import { ThemeProvider } from './context/ThemeContext'
import { setAuthToken } from './lib/api'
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

function AppRoutes() {
  const location = useLocation()
  const { getToken, isSignedIn, isLoaded } = useAuth()
  const fetchSavedIds = useSavedStore((s) => s.fetchSavedIds)

  useEffect(() => {
    setAuthToken(getToken)
  }, [getToken])

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      fetchSavedIds()
    }
  }, [isLoaded, isSignedIn, fetchSavedIds])

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 lg:ml-60 pt-16 lg:pt-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<Home />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/sign-in/*" element={<SignInPage />} />
              <Route path="/sign-up/*" element={<SignUpPage />} />
              <Route
                path="/create"
                element={
                  <ProtectedRoute>
                    <CreatePost />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/saved"
                element={
                  <ProtectedRoute>
                    <Saved />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/chat"
                element={
                  <ProtectedRoute>
                    <Chat />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </AnimatePresence>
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
