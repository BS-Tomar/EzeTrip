import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import MultiStepForm from '../components/MultiStepForm.jsx'
import { DEFAULT_PREFS } from '../lib/constants.js'
import { fetchHistory, recommend } from '../lib/travelApi.js'

export default function HomePage() {
  const navigate = useNavigate()
  const [prefs, setPrefs] = useState(DEFAULT_PREFS)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [history, setHistory] = useState([])

  async function loadHistory() {
    try {
      const data = await fetchHistory()
      setHistory(data.items || [])
    } catch (e) {
      // history is optional; ignore quietly
    }
  }

  useEffect(() => {
    loadHistory()
  }, [])

  async function onSubmit() {
    setError('')
    setBusy(true)
    try {
      const data = await recommend(prefs)
      await loadHistory()
      navigate(`/results/${data.historyId}`)
    } catch (e) {
      setError(e?.response?.data?.error || e.message || 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <section className="mx-auto max-w-3xl px-6 pb-8 pt-12 text-center">
        <div className="inline-flex items-center rounded-full border border-voyage-border px-4 py-1 text-xs uppercase tracking-[0.2em] text-voyage-gold">
          ✦ AI Travel Recommendations
        </div>
        <h1 className="mt-7 font-serif text-5xl font-light leading-[1.05]">
          Where should <span className="italic text-voyage-gold">you</span> travel next?
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-voyage-textDim">
          Tell us about your dream trip — our AI analyses thousands of destinations to find your perfect match with personalised reasoning.
        </p>
      </section>

      {error && (
        <div className="mx-auto max-w-3xl px-6">
          <div className="mb-6 rounded-lg border border-red-400/30 bg-red-400/10 px-5 py-4 text-center text-sm text-red-200">
            ⚠️ {error}
          </div>
        </div>
      )}

      <MultiStepForm prefs={prefs} setPrefs={setPrefs} onSubmit={onSubmit} busy={busy} />

      {history.length > 0 && (
        <section className="mx-auto max-w-3xl px-6 pb-20">
          <div className="font-serif text-2xl text-voyage-gold">📚 Previous Recommendations</div>
          <div className="mt-4 space-y-3">
            {history.slice(0, 3).map((h) => (
              <button
                key={h.id}
                type="button"
                className="flex w-full items-center justify-between rounded-xl border border-voyage-border bg-voyage-surface px-5 py-4 text-left transition hover:border-voyage-gold"
                onClick={() => navigate(`/results/${h.id}`)}
              >
                <div className="text-sm text-voyage-textDim">
                  <div className="font-semibold text-voyage-text">{h.label}</div>
                  {h.count} destinations recommended
                </div>
                <div className="text-xs text-voyage-textDim">{h.ts} →</div>
              </button>
            ))}
          </div>
        </section>
      )}
    </>
  )
}

