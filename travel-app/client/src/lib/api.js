import axios from 'axios'

// In dev, use Vite proxy (see vite.config.js) so requests stay same-origin as the page.
// Set VITE_API_URL only when you need a fixed backend URL (e.g. production or phone on LAN).
const port = import.meta.env.VITE_API_PORT || '5001'
const baseURL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? '/api' : `http://127.0.0.1:${port}`)

export const api = axios.create({
  baseURL,
  timeout: 180_000,
})

export function setAuthToken(token) {
  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`
  else delete api.defaults.headers.common.Authorization
}

