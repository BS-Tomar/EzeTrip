import { useMemo, useState } from 'react'
import { BUDGET_OPTIONS, INTERESTS, MONTHS } from '../lib/constants.js'

function StepIndicator({ steps, step }) {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-center">
        {steps.map((s, i) => {
          const idx = i + 1
          const active = step === idx
          const done = step > idx
          return (
            <div key={s} className="flex items-center">
              <div
                className={[
                  'relative z-10 flex h-8 w-8 items-center justify-center rounded-full border text-xs font-medium transition',
                  done
                    ? 'border-voyage-teal bg-voyage-teal text-white'
                    : active
                      ? 'border-voyage-gold bg-voyage-gold text-voyage-bg'
                      : 'border-voyage-border bg-voyage-surface text-voyage-textDim',
                ].join(' ')}
              >
                {done ? '✓' : idx}
              </div>
              {i < steps.length - 1 && (
                <div className={['h-px w-14', done ? 'bg-voyage-teal' : 'bg-voyage-border'].join(' ')} />
              )}
            </div>
          )
        })}
      </div>
      <div className="mt-2 flex justify-between px-2 text-[0.7rem] uppercase tracking-[0.08em] text-voyage-textDim">
        {steps.map((s) => (
          <div key={s} className="w-14 text-center">
            {s}
          </div>
        ))}
      </div>
    </div>
  )
}

function SelectField({ label, value, onChange, children }) {
  return (
    <div className="space-y-2">
      <label className="block text-xs uppercase tracking-[0.1em] text-voyage-textDim">{label}</label>
      <select
        value={value}
        onChange={onChange}
        className="w-full cursor-pointer rounded-lg border border-voyage-border bg-voyage-bg2 px-4 py-3 text-sm text-voyage-text outline-none transition focus:border-voyage-gold"
      >
        {children}
      </select>
    </div>
  )
}

function Chip({ selected, onClick, icon, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition',
        selected
          ? 'border-voyage-gold bg-voyage-gold/15 text-voyage-gold'
          : 'border-voyage-border bg-voyage-bg2 text-voyage-textDim hover:border-voyage-gold/30 hover:text-voyage-text',
      ].join(' ')}
    >
      <span className="text-base">{icon}</span>
      {label}
    </button>
  )
}

function Step1({ prefs, setPref }) {
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Destination Preference"
          value={prefs.destType}
          onChange={(e) => setPref('destType', e.target.value)}
        >
          <option value="">Select...</option>
          <option>Domestic (India)</option>
          <option>International</option>
          <option>South Asia</option>
          <option>Europe</option>
          <option>Southeast Asia</option>
          <option>Middle East</option>
          <option>Americas</option>
          <option>Africa</option>
        </SelectField>

        <SelectField label="Travel Month / Season" value={prefs.month} onChange={(e) => setPref('month', e.target.value)}>
          <option value="">Select month...</option>
          {MONTHS.map((m) => (
            <option key={m}>{m}</option>
          ))}
          <option>Summer (Apr–Jun)</option>
          <option>Monsoon (Jul–Sep)</option>
          <option>Winter (Dec–Feb)</option>
        </SelectField>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <SelectField label="Number of Travelers" value={prefs.travelers} onChange={(e) => setPref('travelers', e.target.value)}>
          {[1, 2, 3, 4, 5, 6, '7-10', '10+'].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </SelectField>

        <SelectField label="Age Group" value={prefs.ageGroup} onChange={(e) => setPref('ageGroup', e.target.value)}>
          <option>18–25 (Young Adults)</option>
          <option>26–35 (Working Adults)</option>
          <option>36–50 (Mid-Age)</option>
          <option>50+ (Senior)</option>
          <option>Mixed (All ages)</option>
        </SelectField>

        <SelectField label="Trip Duration" value={prefs.duration} onChange={(e) => setPref('duration', e.target.value)}>
          <option>Weekend (2–3 days)</option>
          <option>Short Trip (4–5 days)</option>
          <option>1 Week</option>
          <option>2 Weeks</option>
          <option>1 Month+</option>
        </SelectField>
      </div>
    </div>
  )
}

function Step2({ prefs, setPref }) {
  const toggle = (id) => {
    const cur = prefs.interests || []
    const next = cur.includes(id) ? cur.filter((i) => i !== id) : [...cur, id]
    setPref('interests', next)
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <label className="block text-xs uppercase tracking-[0.1em] text-voyage-textDim">Your Interests (select all that apply)</label>
        <div className="flex flex-wrap gap-2.5">
          {INTERESTS.map((i) => (
            <Chip
              key={i.id}
              selected={(prefs.interests || []).includes(i.id)}
              onClick={() => toggle(i.id)}
              icon={i.icon}
              label={i.label}
            />
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <label className="block text-xs uppercase tracking-[0.1em] text-voyage-textDim">Budget</label>
        <div className="grid gap-3 sm:grid-cols-3">
          {BUDGET_OPTIONS.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setPref('budget', b.id)}
              className={[
                'rounded-xl border p-4 text-center transition',
                prefs.budget === b.id ? 'border-voyage-gold bg-voyage-gold/10' : 'border-voyage-border bg-voyage-bg2 hover:border-voyage-gold/30',
              ].join(' ')}
            >
              <div className="text-2xl">{b.icon}</div>
              <div className="mt-1 text-sm font-medium text-voyage-text">{b.name}</div>
              <div className="mt-1 text-xs text-voyage-textDim">{b.desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function Step3({ prefs, setPref }) {
  const travelTypes = useMemo(
    () => [
      { id: 'solo', label: 'Solo', icon: '🧍' },
      { id: 'couple', label: 'Couple', icon: '👫' },
      { id: 'family', label: 'Family', icon: '👨‍👩‍👧' },
      { id: 'friends', label: 'Friends Group', icon: '👥' },
    ],
    [],
  )
  const purposes = useMemo(
    () => [
      { id: 'relaxation', label: 'Relaxation', icon: '😌' },
      { id: 'exploration', label: 'Exploration', icon: '🗺️' },
      { id: 'honeymoon', label: 'Honeymoon', icon: '💑' },
      { id: 'workation', label: 'Workation', icon: '💻' },
      { id: 'pilgrimage', label: 'Pilgrimage', icon: '🙏' },
      { id: 'adventure-trip', label: 'Adventure Trip', icon: '⛰️' },
    ],
    [],
  )
  const comforts = useMemo(
    () => [
      { id: 'backpacker', label: 'Backpacker', icon: '🎒' },
      { id: 'standard', label: 'Standard', icon: '🏨' },
      { id: 'luxury', label: 'Luxury', icon: '🏩' },
    ],
    [],
  )

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <label className="block text-xs uppercase tracking-[0.1em] text-voyage-textDim">Travel Type</label>
        <div className="flex flex-wrap gap-2.5">
          {travelTypes.map((t) => (
            <Chip key={t.id} selected={prefs.travelType === t.id} onClick={() => setPref('travelType', t.id)} icon={t.icon} label={t.label} />
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <label className="block text-xs uppercase tracking-[0.1em] text-voyage-textDim">Trip Purpose</label>
        <div className="flex flex-wrap gap-2.5">
          {purposes.map((p) => (
            <Chip key={p.id} selected={prefs.purpose === p.id} onClick={() => setPref('purpose', p.id)} icon={p.icon} label={p.label} />
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <label className="block text-xs uppercase tracking-[0.1em] text-voyage-textDim">Accommodation Style</label>
        <div className="flex flex-wrap gap-2.5">
          {comforts.map((c) => (
            <Chip key={c.id} selected={prefs.comfort === c.id} onClick={() => setPref('comfort', c.id)} icon={c.icon} label={c.label} />
          ))}
        </div>
      </div>
    </div>
  )
}

function Step4({ prefs, setPref }) {
  const specials = useMemo(
    () => [
      { id: 'petfriendly', label: 'Pet-friendly', icon: '🐾' },
      { id: 'wheelchair', label: 'Wheelchair Access', icon: '♿' },
      { id: 'vegan', label: 'Vegan/Vegetarian Options', icon: '🥗' },
      { id: 'offbeat', label: 'Offbeat / Hidden Gems', icon: '💡' },
      { id: 'instagrammable', label: 'Instagrammable Spots', icon: '📸' },
      { id: 'historical', label: 'Historical Sites', icon: '🏰' },
    ],
    [],
  )

  const toggle = (id) => {
    const cur = prefs.specials || []
    setPref('specials', cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id])
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <label className="block text-xs uppercase tracking-[0.1em] text-voyage-textDim">Special Requirements (optional)</label>
        <div className="flex flex-wrap gap-2.5">
          {specials.map((s) => (
            <Chip key={s.id} selected={(prefs.specials || []).includes(s.id)} onClick={() => toggle(s.id)} icon={s.icon} label={s.label} />
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-xs uppercase tracking-[0.1em] text-voyage-textDim">Anything specific you want? (optional)</label>
        <textarea
          className="w-full rounded-lg border border-voyage-border bg-voyage-bg2 px-4 py-3 text-sm text-voyage-text outline-none transition focus:border-voyage-gold"
          rows={4}
          placeholder="E.g. I love waterfalls, prefer cooler climates, want to try local street food..."
          value={prefs.extra || ''}
          onChange={(e) => setPref('extra', e.target.value)}
        />
      </div>

      <div className="rounded-xl border border-voyage-border bg-voyage-gold/10 p-4">
        <div className="mb-2 text-xs uppercase tracking-[0.1em] text-voyage-gold">Your Travel Summary</div>
        <div className="text-sm leading-7 text-voyage-textDim">
          <span className="font-semibold text-voyage-text">{prefs.travelType || 'solo'} trip</span> · {prefs.duration || '1 Week'} ·{' '}
          <span className="font-semibold text-voyage-text">{prefs.destType || 'Any'}</span> · {prefs.month || 'Any month'} · Budget:{' '}
          <span className="font-semibold text-voyage-gold">{prefs.budget || 'medium'}</span>
          <br />
          Interests: {(prefs.interests || []).join(', ') || 'Not specified'}
        </div>
      </div>
    </div>
  )
}

export default function MultiStepForm({ prefs, setPrefs, onSubmit, busy }) {
  const [step, setStep] = useState(1)
  const steps = ['Basics', 'Interests', 'Style', 'Review']

  const setPref = (k, v) => setPrefs((p) => ({ ...p, [k]: v }))

  const canNext = () => {
    if (step === 1) return !!prefs.destType && !!prefs.month
    if (step === 2) return (prefs.interests || []).length > 0 && !!prefs.budget
    if (step === 3) return !!prefs.travelType && !!prefs.purpose
    return true
  }

  return (
    <div className="mx-auto max-w-3xl px-6 pb-20">
      <StepIndicator steps={steps} step={step} />

      <div className="rounded-xl2 border border-voyage-border bg-voyage-surface p-8 shadow-black/30">
        {step === 1 && (
          <>
            <h2 className="font-serif text-3xl font-normal">
              Your <span className="italic text-voyage-gold">Basics</span>
            </h2>
            <p className="mt-1 text-sm text-voyage-textDim">Where do you want to go and when?</p>
            <div className="mt-6">
              <Step1 prefs={prefs} setPref={setPref} />
            </div>
          </>
        )}
        {step === 2 && (
          <>
            <h2 className="font-serif text-3xl font-normal">
              Your <span className="italic text-voyage-gold">Interests</span>
            </h2>
            <p className="mt-1 text-sm text-voyage-textDim">What kind of experiences excite you?</p>
            <div className="mt-6">
              <Step2 prefs={prefs} setPref={setPref} />
            </div>
          </>
        )}
        {step === 3 && (
          <>
            <h2 className="font-serif text-3xl font-normal">
              Travel <span className="italic text-voyage-gold">Style</span>
            </h2>
            <p className="mt-1 text-sm text-voyage-textDim">Who are you travelling with and why?</p>
            <div className="mt-6">
              <Step3 prefs={prefs} setPref={setPref} />
            </div>
          </>
        )}
        {step === 4 && (
          <>
            <h2 className="font-serif text-3xl font-normal">
              Final <span className="italic text-voyage-gold">Details</span>
            </h2>
            <p className="mt-1 text-sm text-voyage-textDim">Any special requirements? Review your profile.</p>
            <div className="mt-6">
              <Step4 prefs={prefs} setPref={setPref} />
            </div>
          </>
        )}

        <div className="mt-8 flex items-center justify-between">
          <button
            type="button"
            onClick={() => (step > 1 ? setStep((s) => s - 1) : null)}
            className={[
              'rounded-lg border px-6 py-3 text-sm transition',
              step === 1 ? 'invisible' : 'border-voyage-border text-voyage-textDim hover:border-voyage-textDim hover:text-voyage-text',
            ].join(' ')}
          >
            ← Back
          </button>

          {step < 4 ? (
            <button
              type="button"
              disabled={!canNext()}
              onClick={() => setStep((s) => s + 1)}
              className="rounded-lg bg-gradient-to-br from-voyage-gold to-voyage-gold2 px-8 py-3 text-sm font-semibold text-voyage-bg shadow-glowGold transition enabled:hover:-translate-y-0.5 disabled:opacity-40"
            >
              Continue →
            </button>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={onSubmit}
              className="rounded-lg bg-gradient-to-br from-voyage-gold to-voyage-gold2 px-8 py-3 text-sm font-semibold text-voyage-bg shadow-glowGold transition enabled:hover:-translate-y-0.5 disabled:opacity-40"
            >
              {busy ? '✦ Thinking…' : '✦ Find My Destinations'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

