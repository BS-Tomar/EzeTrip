import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'

export default function AuthPage() {
  const { login, register } = useAuth()
  const [tab, setTab] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit() {
    setError('')
    setBusy(true)
    try {
      if (tab === 'signup') {
        if (!form.name || !form.email || !form.password) throw new Error('All fields required')
        await register({ name: form.name, email: form.email, password: form.password })
      } else {
        if (!form.email || !form.password) throw new Error('All fields required')
        await login({ email: form.email, password: form.password })
      }
    } catch (e) {
      const isNetwork =
        e?.code === 'ERR_NETWORK' ||
        e?.message === 'Network Error' ||
        (e?.request && !e?.response)
      if (isNetwork) {
        setError(
          "Can't reach the server. Start the backend (port 5000): cd server → npm run dev — then refresh.",
        )
      } else if (e?.response?.status === 502) {
        setError(
          'Bad gateway (502): the API is not reachable. From the travel-app folder run: npm run dev (starts API then UI). Default API port is 5001 — set API_PORT in travel-app/.env if you changed it, then restart Vite.',
        )
      } else {
        setError(e?.response?.data?.error || e.message || 'Something went wrong')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="relative z-10 flex min-h-[calc(100vh-4rem)] items-center justify-center px-6 py-10">
      <div className="w-full max-w-md animate-fadeUp rounded-3xl border border-voyage-border bg-voyage-surface p-10 shadow-2xl shadow-black/50">
        <div className="text-center">
          <div className="font-serif text-4xl text-voyage-gold">
            Eze<span className="italic text-voyage-gold2">Trip</span>
          </div>
          <div className="mt-2 text-xs uppercase tracking-[0.18em] text-voyage-textDim">Plan Smart Travel Easy</div>
        </div>

        <div className="mt-8 overflow-hidden rounded-xl border border-voyage-border">
          <div className="grid grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setTab('login')
                setError('')
              }}
              className={[
                'px-4 py-2.5 text-sm transition',
                tab === 'login' ? 'bg-voyage-gold text-voyage-bg font-medium' : 'bg-transparent text-voyage-textDim hover:text-voyage-text',
              ].join(' ')}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('signup')
                setError('')
              }}
              className={[
                'px-4 py-2.5 text-sm transition',
                tab === 'signup' ? 'bg-voyage-gold text-voyage-bg font-medium' : 'bg-transparent text-voyage-textDim hover:text-voyage-text',
              ].join(' ')}
            >
              Create Account
            </button>
          </div>
        </div>

        {tab === 'signup' && (
          <div className="mt-6 space-y-2">
            <label className="block text-xs uppercase tracking-[0.1em] text-voyage-textDim">Full Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full rounded-lg border border-voyage-border bg-voyage-bg2 px-4 py-3 text-sm text-voyage-text outline-none transition focus:border-voyage-gold"
              placeholder="Your name"
              autoComplete="name"
            />
          </div>
        )}

        <div className="mt-4 space-y-2">
          <label className="block text-xs uppercase tracking-[0.1em] text-voyage-textDim">Email</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            className="w-full rounded-lg border border-voyage-border bg-voyage-bg2 px-4 py-3 text-sm text-voyage-text outline-none transition focus:border-voyage-gold"
            placeholder="you@example.com"
            autoComplete="email"
          />
        </div>

        <div className="mt-4 space-y-2">
          <label className="block text-xs uppercase tracking-[0.1em] text-voyage-textDim">Password</label>
          <input
            type="password"
            value={form.password}
            onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
            onKeyDown={(e) => (e.key === 'Enter' ? submit() : null)}
            className="w-full rounded-lg border border-voyage-border bg-voyage-bg2 px-4 py-3 text-sm text-voyage-text outline-none transition focus:border-voyage-gold"
            placeholder="••••••••"
            autoComplete={tab === 'signup' ? 'new-password' : 'current-password'}
          />
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={submit}
          className="mt-6 w-full rounded-lg bg-gradient-to-br from-voyage-gold to-voyage-gold2 px-4 py-3 text-sm font-semibold text-voyage-bg shadow-glowGold transition enabled:hover:-translate-y-0.5 disabled:opacity-50"
        >
          {busy ? 'Working…' : tab === 'signup' ? 'Create Account & Explore' : 'Sign In & Explore'}
        </button>

        {error && <div className="mt-3 text-center text-sm text-red-300">{error}</div>}
      </div>
    </div>
  )
}

