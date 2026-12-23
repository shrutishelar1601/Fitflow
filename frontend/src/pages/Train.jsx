import { useState } from 'react'
import { Check, CircleHelp, Trash2, Undo2, X } from 'lucide-react'
import ExerciseFigure from '../components/ExerciseFigure.jsx'
import ExerciseGuide from '../components/ExerciseGuide.jsx'
import { Stepper } from '../components/ui.jsx'
import { WORKOUTS } from '../data/workouts.js'
import { dayKey, duration, prettyDay } from '../lib/dates.js'
import { readiness, setsFor, suggestion, volume, workoutForDay } from '../lib/logic.js'
import { finishSession, startSession } from '../lib/session.js'
import { getDay, useStore } from '../lib/store.jsx'
import { useNow } from '../lib/useNow.js'

export default function Train() {
  const { state } = useStore()
  return state.active ? <LiveSession /> : <TrainHome />
}

/* ---------------- Choosing a session + history ---------------- */

function TrainHome() {
  const { state, update, notify } = useStore()
  const key = dayKey()
  const todays = workoutForDay(key)
  const ready = readiness(getDay(state, key).checkin)
  const recent = [...state.sessions].reverse().slice(0, 12)
  const [guide, setGuide] = useState(null)
  const library = Object.values(WORKOUTS).flatMap((w) => w.exercises)

  return (
    <div className="stack" style={{ gap: 24 }}>
      <div className="stack" style={{ gap: 10 }}>
        <span className="lbl">Train</span>
        <h1 className="x" style={{ fontSize: 'clamp(30px, 3.4vw, 44px)', lineHeight: 1 }}>Pick a session</h1>
        <p className="soft" style={{ maxWidth: 560, lineHeight: 1.55 }}>
          Plan: Monday, Wednesday and Friday. Weights are suggestions — they go up by themselves when you hit every rep two sessions in a row.
        </p>
      </div>

      <div className="grid">
        {Object.values(WORKOUTS).map((w) => {
          const isToday = todays?.id === w.id
          return (
            <section key={w.id} className={`card ${isToday ? '' : ''}`} style={isToday ? { borderColor: 'var(--ember)' } : undefined}>
              <div className="between">
                <h2 className="x card-title">{w.name}</h2>
                {isToday ? <span className="tag" style={{ borderColor: 'var(--ember)', color: 'var(--ember-soft)' }}>TODAY</span> : <span className="lbl">~{w.minutes} min</span>}
              </div>
              <ol className="list">
                {w.exercises.map((ex) => {
                  const s = suggestion(state.sessions, ex)
                  return (
                    <li key={ex.id}>
                      <button className="btn-link" style={{ padding: 0, color: 'var(--text)', textAlign: 'left', textDecorationColor: 'var(--line-strong)' }} onClick={() => setGuide(ex)}>{ex.name}</button>
                      <span className="m soft" style={{ whiteSpace: 'nowrap', fontSize: 13 }}>
                        {setsFor(ex, isToday ? ready : null)}×{ex.reps}{ex.unit === 's' ? 's' : ''}{s.weight ? ` · ${s.weight} kg` : ''}
                      </span>
                    </li>
                  )
                })}
              </ol>
              <button className={`btn ${isToday ? 'btn-primary' : ''}`} onClick={() => startSession(update, w.id, isToday ? ready?.level ?? null : null)}>
                Start {w.name}
              </button>
            </section>
          )
        })}
      </div>

      <section className="stack" aria-label="Exercise library" style={{ gap: 14 }}>
        <div className="between">
          <h2 className="x card-title">How to do each exercise</h2>
          <span className="lbl">{library.length} exercises · tap for steps</span>
        </div>
        <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 200px), 1fr))' }}>
          {library.map((ex) => <LibraryCard key={ex.id} ex={ex} onOpen={() => setGuide(ex)} />)}
        </div>
      </section>

      <section className="card" aria-label="History">
        <div className="between">
          <h2 className="x card-title">History</h2>
          <span className="lbl">{state.sessions.length} sessions</span>
        </div>
        {recent.length ? (
          <ul className="list">
            {recent.map((s) => (
              <li key={s.id} style={{ alignItems: 'flex-start' }}>
                <div className="stack" style={{ gap: 4 }}>
                  <strong>{s.name}</strong>
                  <span className="m muted small">
                    {prettyDay(s.date)} · {duration((s.finishedAt - s.startedAt) / 60000)} · {s.entries.reduce((n, e) => n + e.sets.length, 0)} sets · {Math.round(volume(s)).toLocaleString()} kg
                  </span>
                  <span className="small soft">
                    {s.entries.filter((e) => e.sets.length).map((e) => `${e.name} ${e.sets.map((x) => (x.w ? `${x.r}×${x.w}` : `${x.r}${e.unit === 's' ? 's' : ''}`)).join(', ')}`).join(' · ')}
                  </span>
                </div>
                <button
                  className="icon-btn sm"
                  aria-label={`Delete ${s.name} on ${prettyDay(s.date)}`}
                  onClick={() => {
                    if (!window.confirm('Delete this session from your history?')) return
                    update((d) => { d.sessions = d.sessions.filter((x) => x.id !== s.id) })
                    notify('Session deleted')
                  }}
                >
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty">No sessions yet. Your first one will show up here — with every set, so next time you know what to beat.</p>
        )}
      </section>
      {guide && <ExerciseGuide ex={guide} onClose={() => setGuide(null)} />}
    </div>
  )
}

// Still picture by default; it starts moving when you point at it or tab to it.
function LibraryCard({ ex, onOpen }) {
  const [active, setActive] = useState(false)
  return (
    <button
      className="card"
      onClick={onOpen}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      style={{ padding: 12, gap: 8, textAlign: 'left', cursor: 'pointer', color: 'var(--text)' }}
    >
      <ExerciseFigure id={ex.id} name={ex.name} animate={active} height={110} />
      <span style={{ fontWeight: 700, fontSize: 14 }}>{ex.name}</span>
      <span className="lbl" style={{ fontSize: 11 }}>{ex.muscles.join(' · ')}</span>
    </button>
  )
}

/* ---------------- The live workout ---------------- */

function LiveSession() {
  const { state, update, notify } = useStore()
  const now = useNow(1000)
  const a = state.active
  const w = WORKOUTS[a.workoutId]
  const ex = w.exercises[a.exIndex]
  const ready = a.readyLevel ? { level: a.readyLevel } : null
  const target = setsFor(ex, ready)
  const logged = a.log[ex.id] ?? []
  const isLast = a.exIndex === w.exercises.length - 1
  const elapsed = Math.floor((now.getTime() - a.startedAt) / 1000)
  const restLeft = a.restUntil ? Math.ceil((a.restUntil - now.getTime()) / 1000) : 0

  function finish() {
    const saved = finishSession(update)
    notify(saved ? 'Session saved. Nice work.' : 'Nothing was logged, so nothing was saved.')
  }

  return (
    <div style={{ maxWidth: 520, margin: '0 auto', width: '100%' }} className="stack">
      <div className="between" style={{ alignItems: 'center' }}>
        <button
          className="icon-btn"
          aria-label="End session"
          onClick={() => {
            const any = Object.values(a.log).some((x) => x.length)
            if (!any || window.confirm('End the session now? Sets you logged will be saved.')) finish()
          }}
        >
          <X size={18} />
        </button>
        <span className="lbl">{w.name} · {a.exIndex + 1} of {w.exercises.length}</span>
        <span className="m soft" style={{ width: 52, textAlign: 'right' }}>{Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${w.exercises.length}, 1fr)`, gap: 4 }} aria-hidden="true">
        {w.exercises.map((e, i) => (
          <div key={e.id} style={{ height: 4, borderRadius: 2, background: i < a.exIndex ? 'var(--mint)' : i === a.exIndex ? 'var(--ember)' : 'var(--line)' }} />
        ))}
      </div>

      <ExerciseLogger key={ex.id} ex={ex} target={target} logged={logged} restLeft={restLeft} isLast={isLast} onFinish={finish} />
    </div>
  )
}

function ExerciseLogger({ ex, target, logged, restLeft, isLast, onFinish }) {
  const { state, update } = useStore()
  const sug = suggestion(state.sessions, ex)
  const lastSet = logged[logged.length - 1]
  const [weight, setWeight] = useState(lastSet?.w ?? sug.weight)
  const [reps, setReps] = useState(lastSet?.r ?? ex.reps)
  const done = logged.length >= target
  const timed = ex.unit === 's'
  const [showGuide, setShowGuide] = useState(false)
  const lastText = sug.last ? sug.last.sets.map((s) => (s.w ? `${s.r}×${s.w}` : `${s.r}${timed ? 's' : ''}`)).join(', ') : null

  function logSet() {
    update((d) => {
      const log = d.active.log
      if (!log[ex.id]) log[ex.id] = []
      log[ex.id].push({ w: weight, r: reps })
      d.active.restUntil = Date.now() + 90000
    })
  }

  function next() {
    if (isLast) return onFinish()
    update((d) => {
      d.active.exIndex += 1
      d.active.restUntil = null
    })
  }

  return (
    <>
      <div className="card" style={{ padding: 10, background: 'var(--bg)' }}>
        <ExerciseFigure id={ex.id} name={ex.name} controls height={150} />
      </div>
      <div className="stack" style={{ gap: 8 }}>
        <div className="between" style={{ alignItems: 'flex-start' }}>
          <h1 className="x" style={{ fontSize: 32, lineHeight: 0.98 }}>{ex.name}</h1>
          <button className="btn" style={{ minHeight: 40, padding: '0 14px', flex: 'none' }} onClick={() => setShowGuide(true)}><CircleHelp size={16} /> How to</button>
        </div>
        <span className="soft small">
          {lastText ? <>Last time <span className="m">{lastText}</span></> : 'First time — start light and focus on form.'}
          {sug.levelUp && <> · <span style={{ color: 'var(--ember-soft)' }}>level up to <span className="m">{sug.weight} kg</span></span></>}
        </span>
        <span className="muted small">{ex.tip}</span>
      </div>

      <ol className="list" style={{ gap: 8 }}>
        {Array.from({ length: Math.max(target, logged.length) }).map((_, i) => {
          const s = logged[i]
          const now = i === logged.length && !done
          const style = s
            ? { background: 'var(--mint-bg)', border: '1px solid var(--mint-line)', color: 'var(--mint)' }
            : now
              ? { background: 'var(--ember-bg)', border: '1.5px solid var(--ember)', color: 'var(--ember-soft)' }
              : { border: '1.5px dashed var(--line-strong)', color: 'var(--muted)' }
          return (
            <li key={i} className="m" style={{ ...style, borderRadius: 12, padding: '0 16px', height: 48, minHeight: 48 }}>
              <span>SET {i + 1}</span>
              <span style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                {s ? <>{s.r}{timed ? 's' : ''}{s.w ? ` × ${s.w} kg` : ''} <Check size={16} aria-label="done" /></> : now ? 'Now' : `${ex.reps}${timed ? 's' : ''}${sug.weight ? ` × ${sug.weight} kg` : ''}`}
              </span>
            </li>
          )
        })}
      </ol>

      {restLeft > 0 && !done && (
        <div className="card mint" role="timer" aria-live="off" style={{ flexDirection: 'row', alignItems: 'center', padding: '12px 16px', gap: 14 }}>
          <span className="m" style={{ fontSize: 22, fontWeight: 600, color: 'var(--mint)' }}>{Math.floor(restLeft / 60)}:{String(restLeft % 60).padStart(2, '0')}</span>
          <span className="soft small" style={{ flex: 1 }}>Rest. Start the next set when you’re ready.</span>
          <button className="btn-link" onClick={() => update((d) => { d.active.restUntil = null })}>Skip</button>
        </div>
      )}

      {!done && (
        <div className="stack" style={{ gap: 12 }}>
          {ex.step > 0 && <Stepper label="weight" value={weight} onChange={setWeight} step={ex.step} unit="kg" big format={(v) => v.toFixed(1)} />}
          <Stepper label={timed ? 'seconds' : 'reps'} value={reps} onChange={setReps} step={timed ? 5 : 1} min={1} unit={timed ? 'seconds' : 'reps'} />
        </div>
      )}

      <div className="row" style={{ marginTop: 4 }}>
        {!done ? (
          <button className="btn btn-primary btn-big" style={{ flex: 1 }} onClick={logSet}>Log set {logged.length + 1}</button>
        ) : (
          <button className="btn btn-mint btn-big" style={{ flex: 1 }} onClick={next}>{isLast ? 'Finish session' : 'Next exercise →'}</button>
        )}
        {logged.length > 0 && (
          <button className="icon-btn" style={{ width: 56, height: 56 }} aria-label="Undo last set" onClick={() => update((d) => { d.active.log[ex.id].pop(); d.active.restUntil = null })}>
            <Undo2 size={20} />
          </button>
        )}
      </div>
      {!done && (
        <div className="row" style={{ justifyContent: 'center' }}>
          {logged.length >= 1 ? (
            <button className="btn-link" onClick={next}>Move on with {logged.length} set{logged.length === 1 ? '' : 's'}</button>
          ) : (
            <button className="btn-link" onClick={next}>{isLast ? 'Skip and finish' : 'Skip this exercise'}</button>
          )}
        </div>
      )}
      {showGuide && <ExerciseGuide ex={ex} onClose={() => setShowGuide(false)} />}
    </>
  )
}
