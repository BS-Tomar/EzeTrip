import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Navbar() {
  const { token, user, logout } = useAuth()
  const loc = useLocation()
  const navigate = useNavigate()

  if (!token) return null

  const onResults = loc.pathname.startsWith('/results')

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-voyage-border bg-voyage-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link to="/" className="font-serif text-2xl tracking-wide text-voyage-gold">
          Eze<span className="italic text-voyage-gold2">Trip</span>
        </Link>
        <div className="flex items-center gap-4">
          <span className="hidden text-sm text-voyage-textDim sm:inline">
            Welcome, <strong className="font-semibold text-voyage-gold">{user?.name || 'Traveler'}</strong>
          </span>
          {onResults && (
            <button
              type="button"
              className="rounded-full border border-voyage-border px-4 py-1.5 text-xs font-medium text-voyage-textDim transition hover:border-voyage-gold hover:text-voyage-gold"
              onClick={() => navigate('/')}
            >
              New Search
            </button>
          )}
          <button
            type="button"
            className="rounded-full border border-voyage-border px-4 py-1.5 text-xs font-medium text-voyage-textDim transition hover:border-voyage-gold hover:text-voyage-gold"
            onClick={() => {
              logout()
              navigate('/auth')
            }}
          >
            Sign Out
          </button>
        </div>
      </div>
    </header>
  )
}

