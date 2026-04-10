import Stars from './Stars.jsx'

export default function DestinationCard({ dest, idx }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl2 border border-voyage-border bg-voyage-surface shadow-black/40 transition hover:-translate-y-1 hover:border-voyage-gold hover:shadow-2xl">
      <div
        className="relative flex h-44 items-center justify-center overflow-hidden"
        style={{
          background: dest.bg_gradient || 'linear-gradient(135deg, #102238, #1a3a5c)',
        }}
      >
        <span className="text-6xl">{dest.emoji || '🧭'}</span>
        <div className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-voyage-gold text-xs font-bold text-voyage-bg">
          #{idx + 1}
        </div>
        <div className="absolute right-3 top-3 rounded-full bg-voyage-teal/90 px-3 py-1 text-xs font-semibold text-white">
          ⚡ {Math.round(dest.match_score ?? 0)}% match
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="font-serif text-2xl">{dest.city}</div>
        <div className="mb-4 text-xs uppercase tracking-[0.12em] text-voyage-textDim">
          {dest.region ? `${dest.region}, ` : ''}
          {dest.country}
        </div>

        <div className="mb-4 flex gap-4">
          <div className="text-center">
            <div className="text-base font-semibold text-voyage-gold">
              ₹{Math.round((dest.avg_cost_inr || 0) / 1000)}K
            </div>
            <div className="text-[0.68rem] uppercase tracking-[0.1em] text-voyage-textDim">Est. Cost</div>
          </div>
          <div className="text-center">
            <div className="text-base font-semibold text-voyage-gold">{dest.rating ?? '-'}</div>
            <div className="text-[0.68rem] uppercase tracking-[0.1em] text-voyage-textDim">Rating</div>
          </div>
          <div className="text-center">
            <div className="text-sm font-medium text-voyage-text">{dest.best_season || '—'}</div>
            <div className="text-[0.68rem] uppercase tracking-[0.1em] text-voyage-textDim">Best Season</div>
          </div>
        </div>

        {typeof dest.rating === 'number' && <Stars rating={dest.rating} />}

        {!!dest.tags?.length && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {dest.tags.slice(0, 5).map((t) => (
              <span
                key={t}
                className="rounded-full border border-voyage-border bg-voyage-bg2 px-2.5 py-0.5 text-[0.7rem] text-voyage-textDim"
              >
                {t}
              </span>
            ))}
          </div>
        )}

        {!!dest.highlights?.length && (
          <div className="mt-3 text-sm text-voyage-textDim">
            <span className="mr-1 text-[0.65rem] uppercase tracking-[0.1em] text-voyage-gold">Highlights:</span>
            {dest.highlights.slice(0, 3).join(' · ')}
          </div>
        )}

        <div className="mt-auto rounded-lg border border-voyage-teal/30 bg-voyage-teal/10 p-3 text-sm leading-6 text-voyage-text">
          <div className="mb-1 text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-voyage-teal">
            🤖 Why this matches you
          </div>
          {dest.why_recommended || '—'}
        </div>
      </div>
    </div>
  )
}

