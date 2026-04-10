import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api, setAuthToken } from '../lib/api.js'

const AuthContext = createContext(null)

const LS_KEY = 'ezetrip_auth_v1'

function safeParse(json) {
  try {
    return JSON.parse(json)
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null)
  const [user, setUser] = useState(null)
  const [bootstrapped, setBootstrapped] = useState(false)

  useEffect(() => {
    const saved = safeParse(localStorage.getItem(LS_KEY))
    if (saved?.token) {
      setAuthToken(saved.token)
      setToken(saved.token)
      setUser(saved.user || null)
    }
    setBootstrapped(true)
  }, [])

  const value = useMemo(() => {
    async function register({ name, email, password }) {
      const res = await api.post('/auth/register', { name, email, password })
      const { token: t, user: u } = res.data
      setAuthToken(t)
      setToken(t)
      setUser(u)
      localStorage.setItem(LS_KEY, JSON.stringify({ token: t, user: u }))
    }

    async function login({ email, password }) {
      const res = await api.post('/auth/login', { email, password })
      const { token: t, user: u } = res.data
      setAuthToken(t)
      setToken(t)
      setUser(u)
      localStorage.setItem(LS_KEY, JSON.stringify({ token: t, user: u }))
    }

    function logout() {
      setAuthToken(null)
      setToken(null)
      setUser(null)
      localStorage.removeItem(LS_KEY)
    }

    return { token, user, bootstrapped, register, login, logout }
  }, [token, user, bootstrapped])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

