import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import Navbar from './components/Navbar.jsx'
import AuthPage from './pages/AuthPage.jsx'
import HomePage from './pages/HomePage.jsx'
import ResultsPage from './pages/ResultsPage.jsx'

function Protected({ children }) {
  const { token } = useAuth()
  if (!token) return <Navigate to="/auth" replace />
  return children
}

function AppRoutes() {
  const { token } = useAuth()
  return (
    <Routes>
      <Route path="/auth" element={token ? <Navigate to="/" replace /> : <AuthPage />} />
      <Route
        path="/"
        element={
          <Protected>
            <HomePage />
          </Protected>
        }
      />
      <Route
        path="/results/:historyId?"
        element={
          <Protected>
            <ResultsPage />
          </Protected>
        }
      />
      <Route path="*" element={<Navigate to={token ? '/' : '/auth'} replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-voyage-bg text-voyage-text">
        <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_80%_60%_at_20%_0%,rgba(26,158,143,0.08)_0%,transparent_60%),radial-gradient(ellipse_60%_40%_at_80%_100%,rgba(201,168,76,0.06)_0%,transparent_60%)]" />
        <div className="relative z-10">
          <Navbar />
          <main className="pt-16">
            <AppRoutes />
          </main>
        </div>
      </div>
    </AuthProvider>
  )
}
