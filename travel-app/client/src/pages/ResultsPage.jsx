import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import DestinationCard from '../components/DestinationCard.jsx'
import { fetchHistoryEntry, recommend } from '../lib/travelApi.js'
import { DEFAULT_PREFS } from '../lib/constants.js'

function Loading() {
  const steps = [
    'Analysing your travel preferences...',
    'Scanning global destination database...',
    'Calculating budget compatibility...',
    'Ranking personalised destinations...',
    'Generating your travel report...',
  ]
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-6 text-center">
      <div className="h-16 w-16 animate-spinSlow rounded-full border border-voyage-border border-t-voyage-gold" />
      <div className="mt-8 font-serif text-2xl text-voyage-gold">✦ EzeTrip is thinking...</div>
      <div className="mt-2 text-sm text-voyage-textDim">
        Our AI is analysing your preferences against thousands of global destinations
      </div>
      <div className="mt-7 space-y-2 text-sm text-voyage-textDim">
        {steps.map((s, i) => (
          <div key={s} className="animate-fadeUp" style={{ animationDelay: `${i * 0.08}s` }}>
            <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-voyage-gold align-middle" />
            {s}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function ResultsPage() {
  const { historyId } = useParams()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const [prefs, setPrefs] = useState(DEFAULT_PREFS)
  const [results, setResults] = useState([])

  useEffect(() => {
    let cancelled = false
    async function load() {
      if (!historyId) {
        setBusy(false)
        return
      }
      setBusy(true)
      setError('')
      try {
        const data = await fetchHistoryEntry(historyId)
        if (cancelled) return
        setPrefs(data.prefs || DEFAULT_PREFS)
        setResults(data.results || [])
      } catch (e) {
        if (cancelled) return
        setError(e?.response?.data?.error || e.message || 'Failed to load results')
      } finally {
        if (!cancelled) setBusy(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [historyId])

  async function regenerate() {
    setError('')
    setBusy(true)
    try {
      const data = await recommend(prefs)
      navigate(`/results/${data.historyId}`, { replace: true })
    } catch (e) {
      setError(e?.response?.data?.error || e.message || 'Failed to regenerate')
      setBusy(false)
    }
  }

  if (busy) return <Loading />

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16 text-center">
        <div className="rounded-lg border border-red-400/30 bg-red-400/10 px-5 py-4 text-sm text-red-200">⚠️ {error}</div>
        <button
          type="button"
          className="mt-6 rounded-lg border border-voyage-border px-6 py-3 text-sm text-voyage-textDim transition hover:border-voyage-gold hover:text-voyage-gold"
          onClick={() => navigate('/')}
        >
          ← Back to preferences
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-6 pb-24 pt-10">
      <div className="text-center">
        <h2 className="font-serif text-4xl font-light">
          Your <span className="italic text-voyage-gold">Perfect</span> Destinations
        </h2>
        <p className="mt-2 text-sm text-voyage-textDim">Top {results.length} destinations personalised for you</p>
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-2.5 text-xs">
        <span className="rounded-full border border-voyage-border bg-voyage-surface px-3 py-1 text-voyage-textDim">
          📍 <strong className="text-voyage-gold">{prefs.destType || 'Global'}</strong>
        </span>
        <span className="rounded-full border border-voyage-border bg-voyage-surface px-3 py-1 text-voyage-textDim">
          📅 <strong className="text-voyage-gold">{prefs.month || 'Any'}</strong>
        </span>
        <span className="rounded-full border border-voyage-border bg-voyage-surface px-3 py-1 text-voyage-textDim">
          👥 <strong className="text-voyage-gold">{prefs.travelType}</strong> · {prefs.travelers} traveler(s)
        </span>
        <span className="rounded-full border border-voyage-border bg-voyage-surface px-3 py-1 text-voyage-textDim">
          ⏱ <strong className="text-voyage-gold">{prefs.duration}</strong>
        </span>
        <span className="rounded-full border border-voyage-border bg-voyage-surface px-3 py-1 text-voyage-textDim">
          💳 <strong className="text-voyage-gold">{prefs.budget}</strong> budget
        </span>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {results.map((d, i) => (
          <DestinationCard key={`${d.city}-${i}`} dest={d} idx={i} />
        ))}
      </div>

      <div className="mt-12 text-center">
        <button
          type="button"
          className="mr-3 rounded-lg border border-voyage-border px-8 py-3 text-sm text-voyage-textDim transition hover:border-voyage-gold hover:text-voyage-gold"
          onClick={() => navigate('/')}
        >
          ← Modify Preferences
        </button>
        <button
          type="button"
          className="rounded-lg bg-gradient-to-br from-voyage-gold to-voyage-gold2 px-8 py-3 text-sm font-semibold text-voyage-bg shadow-glowGold transition hover:-translate-y-0.5"
          onClick={regenerate}
        >
          ↺ Regenerate
        </button>
      </div>
    </div>
  )
}

