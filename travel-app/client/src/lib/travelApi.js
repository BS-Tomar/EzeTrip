import { api } from './api.js'

export async function fetchHistory() {
  const res = await api.get('/history')
  return res.data
}

export async function fetchHistoryEntry(id) {
  const res = await api.get(`/history/${id}`)
  return res.data
}

export async function recommend(prefs) {
  const res = await api.post('/recommend', { prefs })
  return res.data
}

