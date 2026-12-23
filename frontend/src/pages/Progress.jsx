import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Measurements, ProgressPhotos, WeeklyRecap } from '../components/ProgressExtras.jsx'
import { dayKey, lastNDays, prettyDay, weekdayLetter } from '../lib/dates.js'
import { dayTotals, sevenDayAverage, sessionsOn } from '../lib/logic.js'
import { getDay, useStore } from '../lib/store.jsx'

function WeightChart({ points }) {
  if (points.length < 2) {
    return <p className="empty">Add at least two weigh-ins to see your trend line.</p>
  }
  const W = 640
  const H = 200
  const pad = 28
  const kgs = points.flatMap((p) => [p.kg, p.avg])
  const min = Math.floor(Math.min(...kgs) - 0.5)
  const max = Math.ceil(Math.max(...kgs) + 0.5)
  const x = (i) => pad + (i / (points.length - 1)) * (W - pad * 2)
  const y = (kg) => H - pad - ((kg - min) / (max - min)) * (H - pad * 2)
  const line = points.map((p, i) => `${i ? 'L' : 'M'} ${x(i).toFixed(1)} ${y(p.avg).toFixed(1)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto' }} role="img" aria-label={`Weight trend: from ${points[0].avg.toFixed(1)} to ${points[points.length - 1].avg.toFixed(1)} kg, 7-day average`}>
      <line x1={pad} x2={W - pad} y1={H - pad} y2={H - pad} stroke="var(--line)" />
      <text x={pad} y={14} fill="var(--muted)" fontSize="12" fontFamily="IBM Plex Mono, monospace">{max} kg</text>
      <text x={pad} y={H - 8} fill="var(--muted)" fontSize="12" fontFamily="IBM Plex Mono, monospace">{min} kg</text>
      {points.map((p, i) => (
        <circle key={p.date} cx={x(i)} cy={y(p.kg)} r="4" fill="var(--figure-far)" />
      ))}
      <path d={line} fill="none" stroke="var(--text)" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  )
}

export default function Progress() {
  const { state, update, notify } = useStore()
  const [kg, setKg] = useState('')
  const [date, setDate] = useState(dayKey())
  const points = sevenDayAverage(state.weights).slice(-30)
  const latest = points[points.length - 1]
  const weekAgo = points.find((p) => p.date >= lastNDays(8)[0])
  const change = latest && weekAgo && latest.date !== weekAgo.date ? latest.avg - weekAgo.avg : null

  const days = lastNDays(7)
  const nutrition = days.map((k) => ({ k, t: dayTotals(getDay(state, k)), n: getDay(state, k).foods.length }))
  const logged = nutrition.filter((d) => d.n > 0)
  const avg = (key) => (logged.length ? Math.round(logged.reduce((s, d) => s + d.t[key], 0) / logged.length) : 0)
  const sessions28 = lastNDays(28).reduce((n, k) => n + sessionsOn(state, k).length, 0)

  function addWeight(e) {
    e.preventDefault()
    const value = parseFloat(kg)
    if (!Number.isFinite(value) || value < 20 || value > 400) {
      notify('Enter a weight between 20 and 400 kg')
      return
    }
    update((d) => {
      d.weights = d.weights.filter((w) => w.date !== date)
      d.weights.push({ date, kg: Math.round(value * 10) / 10 })
    })
    setKg('')
    notify('Weigh-in saved')
  }

  return (
    <div className="stack" style={{ gap: 24 }}>
      <div className="stack" style={{ gap: 10 }}>
        <span className="lbl">Progress</span>
        <h1 className="x" style={{ fontSize: 'clamp(30px, 3.4vw, 44px)', lineHeight: 1 }}>The long view</h1>
        <p className="soft" style={{ maxWidth: 560, lineHeight: 1.55 }}>Daily numbers bounce around. Trends are what matter, so this page shows averages, not single days.</p>
      </div>

      <WeeklyRecap />

      <div className="grid-wide">
        <section className="card" aria-label="Body weight">
          <div className="between">
            <h2 className="x card-title">Body weight</h2>
            <span className="lbl">7-day average</span>
          </div>
          {latest && (
            <div className="row" style={{ alignItems: 'baseline' }}>
              <span className="m" style={{ fontSize: 34, fontWeight: 600 }}>{latest.avg.toFixed(1)} kg</span>
              {change !== null && <span className="m soft">{change > 0 ? '+' : ''}{change.toFixed(1)} kg this week</span>}
            </div>
          )}
          <WeightChart points={points} />
          <p className="muted small">Dots are single weigh-ins; they swing up to a kilo or more with water and salt. The line is the 7-day average.</p>
          <form className="row" onSubmit={addWeight} style={{ alignItems: 'flex-end' }}>
            <div className="field" style={{ flex: '1 1 120px' }}>
              <label htmlFor="w-kg">Weight (kg)</label>
              <input id="w-kg" className="input m" inputMode="decimal" value={kg} onChange={(e) => setKg(e.target.value)} placeholder="e.g. 62.4" />
            </div>
            <div className="field" style={{ flex: '1 1 150px' }}>
              <label htmlFor="w-date">Date</label>
              <input id="w-date" className="input m" type="date" value={date} max={dayKey()} onChange={(e) => setDate(e.target.value)} />
            </div>
            <button className="btn btn-light" style={{ minHeight: 48 }} type="submit">Save</button>
          </form>
          {state.weights.length > 0 && (
            <details>
              <summary className="small soft" style={{ cursor: 'pointer', minHeight: 32 }}>All weigh-ins ({state.weights.length})</summary>
              <ul className="list">
                {[...state.weights].sort((a, b) => b.date.localeCompare(a.date)).map((w) => (
                  <li key={w.date}>
                    <span className="m">{prettyDay(w.date)}</span>
                    <span className="row" style={{ gap: 8 }}>
                      <span className="m">{w.kg} kg</span>
                      <button className="icon-btn sm" aria-label={`Delete weigh-in ${prettyDay(w.date)}`} onClick={() => update((d) => { d.weights = d.weights.filter((x) => x.date !== w.date) })}><Trash2 size={14} /></button>
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </section>

        <section className="card" aria-label="Nutrition, last 7 days">
          <div className="between">
            <h2 className="x card-title">Last 7 days</h2>
            <span className="lbl">{logged.length} of 7 logged</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>
            <div className="card" style={{ padding: 14, gap: 4, background: 'var(--surface-2)' }}><span className="lbl">Avg kcal</span><span className="m" style={{ fontSize: 22, fontWeight: 600 }}>{avg('kcal')}</span></div>
            <div className="card" style={{ padding: 14, gap: 4, background: 'var(--surface-2)' }}><span className="lbl">Avg protein</span><span className="m" style={{ fontSize: 22, fontWeight: 600 }}>{avg('p')} g</span></div>
            <div className="card" style={{ padding: 14, gap: 4, background: 'var(--surface-2)' }}><span className="lbl">Sessions/4 wk</span><span className="m" style={{ fontSize: 22, fontWeight: 600 }}>{sessions28}</span></div>
          </div>
          <ul className="list">
            {nutrition.map((d) => (
              <li key={d.k}>
                <span className="m" style={{ width: 28 }}>{weekdayLetter(d.k)}</span>
                <div className="bar" style={{ flex: 1 }}><span style={{ width: `${Math.min(100, (d.t.kcal / state.profile.kcal) * 100)}%` }} /></div>
                <span className="m small" style={{ width: 120, textAlign: 'right' }}>{d.n ? `${d.t.kcal} · ${Math.round(d.t.p)} g P` : 'not logged'}</span>
              </li>
            ))}
          </ul>
          <p className="muted small">Averages only count days you logged, so a missed day doesn’t drag the numbers down.</p>
        </section>
      </div>

      <div className="grid-wide">
        <Measurements />
        <ProgressPhotos />
      </div>
    </div>
  )
}
