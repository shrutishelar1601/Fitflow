import { useState } from 'react'
import { Check, Footprints, Minus, Moon, Plus, Trash2 } from 'lucide-react'
import { Stepper } from '../components/ui.jsx'
import { dayKey, lastNDays, weekdayLetter } from '../lib/dates.js'
import { editDay, getDay, newId, useStore } from '../lib/store.jsx'

const GLASS = 250

export default function Habits() {
  const { state, update, notify } = useStore()
  const key = dayKey()
  const day = getDay(state, key)
  const week = lastNDays(7)
  const [label, setLabel] = useState('')
  const waterTarget = state.profile.water
  const glasses = Math.round(day.water / GLASS)
  const targetGlasses = Math.round(waterTarget / GLASS)

  function water(delta) {
    update((d) => {
      const dd = editDay(d, key)
      dd.water = Math.max(0, dd.water + delta)
    })
  }

  function setDay(field, value) {
    update((d) => {
      const dd = editDay(d, key)
      if (value > 0) dd[field] = value
      else delete dd[field]
    })
  }

  const weekSleep = week.map((k) => getDay(state, k).sleep ?? 0)
  const weekSteps = week.map((k) => getDay(state, k).steps ?? 0)

  function toggle(id, k = key) {
    update((d) => {
      const dd = editDay(d, k)
      dd.habits[id] = !dd.habits[id]
    })
  }

  return (
    <div className="stack" style={{ gap: 24 }}>
      <div className="stack" style={{ gap: 10 }}>
        <span className="lbl">Habits</span>
        <h1 className="x" style={{ fontSize: 'clamp(30px, 3.4vw, 44px)', lineHeight: 1 }}>Small things, most days</h1>
        <p className="soft" style={{ maxWidth: 560, lineHeight: 1.55 }}>No streaks to break. A missed day is just a blank square — the week still counts.</p>
      </div>

      <div className="grid-wide">
        <section className="card sky" aria-label="Water">
          <div className="between">
            <h2 className="x card-title">Water</h2>
            <span className="lbl" style={{ color: 'var(--sky)' }}>Today</span>
          </div>
          <div className="row" style={{ alignItems: 'baseline', gap: 8 }}>
            <span className="m" style={{ fontSize: 44, fontWeight: 600 }}>{(day.water / 1000).toFixed(2)}</span>
            <span className="m muted">/ {(waterTarget / 1000).toFixed(1)} L</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }} aria-hidden="true">
            {Array.from({ length: Math.max(targetGlasses, glasses) }).map((_, i) => (
              <span key={i} style={{ width: 22, height: 30, borderRadius: '4px 4px 8px 8px', border: '2px solid var(--sky)', background: i < glasses ? 'var(--sky)' : 'transparent' }} />
            ))}
          </div>
          <div className="row">
            <button className="btn btn-light" onClick={() => water(GLASS)}><Plus size={16} /> Glass (250 ml)</button>
            <button className="btn" onClick={() => water(500)}><Plus size={16} /> Bottle (500 ml)</button>
            <button className="icon-btn" aria-label="Remove a glass" onClick={() => water(-GLASS)} disabled={!day.water}><Minus size={18} /></button>
          </div>
        </section>

        <section className="card" aria-label="Sleep and steps">
          <div className="between">
            <h2 className="x card-title">Sleep &amp; steps</h2>
            <span className="lbl">Last night · today</span>
          </div>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
            <div className="stack" style={{ gap: 6 }}>
              <span className="lbl" style={{ display: 'flex', gap: 6, alignItems: 'center' }}><Moon size={13} aria-hidden="true" /> Sleep</span>
              <Stepper label="sleep" value={day.sleep ?? 0} step={0.5} unit="hours" onChange={(v) => setDay('sleep', v)} format={(v) => (v ? v.toFixed(1) : '—')} />
            </div>
            <div className="stack" style={{ gap: 6 }}>
              <label className="lbl" htmlFor="steps" style={{ display: 'flex', gap: 6, alignItems: 'center' }}><Footprints size={13} aria-hidden="true" /> Steps</label>
              <input id="steps" className="input m" inputMode="numeric" style={{ fontSize: 24, minHeight: 62 }} placeholder="e.g. 7500" value={day.steps ?? ''} onChange={(e) => setDay('steps', Math.min(100000, parseInt(e.target.value.replace(/\D/g, ''), 10) || 0))} />
            </div>
          </div>
          <div className="row" style={{ gap: 6, alignItems: 'flex-end', height: 56 }} aria-label="Sleep, last 7 days">
            {week.map((k, i) => (
              <div key={k} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <div title={`${weekSleep[i] || 0} h · ${weekSteps[i] || 0} steps`} style={{ width: '100%', maxWidth: 26, height: Math.max(3, (Math.min(weekSleep[i], 10) / 10) * 40), borderRadius: 6, background: weekSleep[i] >= 7 ? 'var(--sky)' : weekSleep[i] ? 'var(--line-strong)' : 'var(--line)' }} />
                <span className="m" style={{ fontSize: 11, color: 'var(--muted)' }}>{weekdayLetter(k)}</span>
              </div>
            ))}
          </div>
          <p className="muted small">Type these in from your phone or watch. Bars show sleep: blue means 7 hours or more. (A website can’t read Apple Health or Google Fit directly.)</p>
        </section>

        <section className="card" aria-label="Today's habits">
          <div className="between">
            <h2 className="x card-title">Today</h2>
            <span className="lbl">{state.habits.filter((h) => day.habits[h.id]).length} of {state.habits.length}</span>
          </div>
          <ul className="list">
            {state.habits.map((h) => {
              const on = !!day.habits[h.id]
              return (
                <li key={h.id}>
                  <button
                    onClick={() => toggle(h.id)}
                    aria-pressed={on}
                    style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'none', border: 0, padding: 0, flex: 1, textAlign: 'left', minHeight: 44, fontSize: 15 }}
                  >
                    <span style={{ width: 26, height: 26, borderRadius: 8, flex: 'none', display: 'grid', placeItems: 'center', background: on ? 'var(--mint)' : 'transparent', border: on ? 0 : '2px solid var(--line-strong)', color: 'var(--bg)' }}>
                      {on && <Check size={16} strokeWidth={3} />}
                    </span>
                    <span style={{ color: on ? 'var(--text)' : 'var(--text-2)' }}>{h.label}</span>
                  </button>
                  <button
                    className="icon-btn sm"
                    aria-label={`Remove habit ${h.label}`}
                    onClick={() => {
                      if (!window.confirm(`Remove “${h.label}”? Its history stays hidden.`)) return
                      update((d) => { d.habits = d.habits.filter((x) => x.id !== h.id) })
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </li>
              )
            })}
          </ul>
          <form
            className="row"
            onSubmit={(e) => {
              e.preventDefault()
              const text = label.trim()
              if (!text) return
              update((d) => { d.habits.push({ id: newId(), label: text }) })
              setLabel('')
              notify('Habit added')
            }}
          >
            <label htmlFor="new-habit" className="lbl" style={{ width: '100%' }}>Add a habit</label>
            <input id="new-habit" className="input" style={{ flex: '1 1 200px' }} value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Fruit with breakfast" maxLength={60} />
            <button className="btn" style={{ minHeight: 48 }} type="submit">Add</button>
          </form>
        </section>
      </div>

      <section className="card" aria-label="This week">
        <div className="between">
          <h2 className="x card-title">This week</h2>
          <span className="lbl">Tap a square to fix a past day</span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: `minmax(150px, 1fr) repeat(7, 44px)`, gap: 6, alignItems: 'center', minWidth: 480 }}>
            <span />
            {week.map((k) => (
              <span key={k} className="m" style={{ textAlign: 'center', fontSize: 12, color: k === key ? 'var(--ember)' : 'var(--muted)' }}>{weekdayLetter(k)}</span>
            ))}
            {state.habits.map((h) => (
              <Row key={h.id} habit={h} week={week} state={state} toggle={toggle} />
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

function Row({ habit, week, state, toggle }) {
  return (
    <>
      <span className="small soft" style={{ paddingRight: 8 }}>{habit.label}</span>
      {week.map((k) => {
        const on = !!getDay(state, k).habits[habit.id]
        return (
          <button
            key={k}
            aria-label={`${habit.label}, ${k}: ${on ? 'done' : 'not done'}`}
            aria-pressed={on}
            onClick={() => toggle(habit.id, k)}
            style={{ width: 44, height: 44, borderRadius: 10, border: on ? 0 : '1.5px solid var(--line-strong)', background: on ? 'var(--mint)' : 'transparent' }}
          />
        )
      })}
    </>
  )
}
