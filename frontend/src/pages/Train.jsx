import { useState } from 'react'
import { Check, CircleHelp, Repeat, Trash2, Trophy, Undo2, X } from 'lucide-react'
import ExerciseFigure from '../components/ExerciseFigure.jsx'
import ExerciseGuide from '../components/ExerciseGuide.jsx'
import MobilityPlayer from '../components/MobilityPlayer.jsx'
import { Dialog, Stepper } from '../components/ui.jsx'
import { mobilityMinutes } from '../data/mobility.js'
import { EQUIPMENT, EXERCISES, ROTATION, WEEKDAYS, canUse, swapOptions } from '../data/workouts.js'
import { dayKey, duration, prettyDay } from '../lib/dates.js'
import { prText, readiness, resolvedWorkout, setsFor, suggestion, volume, workoutIdForDay } from '../lib/logic.js'
import { activeWorkout, finishSession, startSession } from '../lib/session.js'
import { getDay, useStore } from '../lib/store.jsx'
import { useNow } from '../lib/useNow.js'

export default function Train() {
  const { state } = useStore()
  return state.active ? <LiveSession /> : <TrainHome />
}

/* ---------------- Choosing a session + history ---------------- */

function TrainHome() {
  const { state, update, notify } = useStore()
  const p = state.profile
  const key = dayKey()
  const todayId = workoutIdForDay(key, p)
  const ready = readiness(getDay(state, key).checkin)
  const recent = [...state.sessions].reverse().slice(0, 12)
  const [guide, setGuide] = useState(null)
  const [mobility, setMobility] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const library = Object.values(EXERCISES).filter((ex) => showAll || canUse(ex, p.equipment))
  const days = [...(p.trainDays ?? [1, 3, 5])].sort().map((d) => WEEKDAYS[d]).join(', ')
  const equipLabel = EQUIPMENT.find((e) => e[0] === p.equipment)?.[1] ?? 'Full gym'

  return (
    <div className="stack" style={{ gap: 24 }}>
      <div className="stack" style={{ gap: 10 }}>
        <span className="lbl">Train</span>
        <h1 className="x" style={{ fontSize: 'clamp(30px, 3.4vw, 44px)', lineHeight: 1 }}>Pick a session</h1>
        <p className="soft" style={{ maxWidth: 600, lineHeight: 1.55 }}>
          Your plan: <b>{days}</b> · <b>{equipLabel}</b>. Change both under your profile (top right). Weights go up by themselves when you hit every rep two sessions in a row.
        </p>
      </div>

      <div className="grid">
        {ROTATION.map((id) => {
          const w = resolvedWorkout(id, p)
          const isToday = todayId === id
          return (
            <section key={id} className="card" style={isToday ? { borderColor: 'var(--ember)' } : undefined}>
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
              <button className={`btn ${isToday ? 'btn-primary' : ''}`} onClick={() => startSession(update, id, isToday ? ready?.level ?? null : null)}>
                Start {w.name}
              </button>
            </section>
          )
        })}

        <section className="card sky">
          <div className="between">
            <h2 className="x card-title">10-minute reset</h2>
            <span className="lbl" style={{ color: 'var(--sky)' }}>Rest days</span>
          </div>
          <div className="card" style={{ padding: 8, background: 'var(--bg)' }}>
            <ExerciseFigure id="cat-cow" name="Cat–cow stretch" height={120} />
          </div>
          <p className="soft small">Guided stretches with a timer — about {mobilityMinutes()} minutes. Good for stiff backs and hips after sitting all day.</p>
          <button className="btn btn-light" onClick={() => setMobility(true)}>Start the reset</button>
        </section>
      </div>

      <section className="stack" aria-label="Exercise library" style={{ gap: 14 }}>
        <div className="between" style={{ flexWrap: 'wrap' }}>
          <h2 className="x card-title">How to do each exercise</h2>
          <label className="row small soft" style={{ gap: 8, cursor: 'pointer' }}>
            <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} style={{ width: 18, height: 18 }} />
            Show exercises for all equipment
          </label>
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
                  {s.prs?.length > 0 && (
                    <span className="small" style={{ color: 'var(--ember-soft)', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Trophy size={14} aria-hidden="true" /> New record: {s.prs.map((r) => `${r.name} ${prText(r)}`).join(' · ')}
                    </span>
                  )}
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
      {mobility && <MobilityPlayer onClose={() => setMobility(false)} />}
    </div>
  )
}

// Still picture by default; it starts moving when you point at it or tab to it.
function LibraryCard({ ex, onOpen }) {
  const [active, setActive] = useState(false)
  const equip = { none: 'NO EQUIPMENT', dumbbells: 'DUMBBELLS', gym: 'GYM' }[ex.equip]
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
      <span className="tag" style={{ alignSelf: 'flex-start' }}>{equip}</span>
    </button>
  )
}

/* ---------------- The live workout ---------------- */

function LiveSession() {
  const { state, update, notify } = useStore()
  const now = useNow(1000)
  const [celebrate, setCelebrate] = useState(null)
  const a = state.active
  const w = activeWorkout(state)
  const ex = w.exercises[a.exIndex]
  const ready = a.readyLevel ? { level: a.readyLevel } : null
  const target = setsFor(ex, ready)
  const logged = a.log[a.exIndex] ?? []
  const isLast = a.exIndex === w.exercises.length - 1
  const elapsed = Math.floor((now.getTime() - a.startedAt) / 1000)
  const restLeft = a.restUntil ? Math.ceil((a.restUntil - now.getTime()) / 1000) : 0

  function finish() {
    const { saved, prs } = finishSession(state, update)
    if (prs.length) setCelebrate(prs)
    else notify(saved ? 'Session saved. Nice work.' : 'Nothing was logged, so nothing was saved.')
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
          <div key={i} style={{ height: 4, borderRadius: 2, background: i < a.exIndex ? 'var(--mint)' : i === a.exIndex ? 'var(--ember)' : 'var(--line)' }} />
        ))}
      </div>

      <ExerciseLogger key={`${a.exIndex}-${ex.id}`} ex={ex} index={a.exIndex} target={target} logged={logged} restLeft={restLeft} isLast={isLast} onFinish={finish} />
      {celebrate && <RecordDialog prs={celebrate} onClose={() => setCelebrate(null)} />}
    </div>
  )
}

function RecordDialog({ prs, onClose }) {
  return (
    <Dialog title="New personal record" onClose={onClose}>
      <div className="card ember" style={{ alignItems: 'center', textAlign: 'center', gap: 10 }}>
        <Trophy size={40} color="var(--ember)" aria-hidden="true" />
        {prs.map((r) => (
          <div key={r.exId} className="stack" style={{ gap: 2, alignItems: 'center' }}>
            <span style={{ fontWeight: 700 }}>{r.name}</span>
            <span className="m" style={{ fontSize: 26, fontWeight: 600 }}>{prText(r)}</span>
          </div>
        ))}
      </div>
      <p className="soft" style={{ lineHeight: 1.5 }}>That’s your best ever. Strength is built one small step at a time — this was one.</p>
      <button className="btn btn-light btn-big" onClick={onClose}>Done</button>
    </Dialog>
  )
}

function ExerciseLogger({ ex, index, target, logged, restLeft, isLast, onFinish }) {
  const { state, update, notify } = useStore()
  const sug = suggestion(state.sessions, ex)
  const lastSet = logged[logged.length - 1]
  const [weight, setWeight] = useState(lastSet?.w ?? sug.weight)
  const [reps, setReps] = useState(lastSet?.r ?? ex.reps)
  const [showGuide, setShowGuide] = useState(false)
  const [showSwap, setShowSwap] = useState(false)
  const done = logged.length >= target
  const timed = ex.unit === 's'
  const lastText = sug.last ? sug.last.sets.map((s) => (s.w ? `${s.r}×${s.w}` : `${s.r}${timed ? 's' : ''}`)).join(', ') : null

  function logSet() {
    update((d) => {
      const log = d.active.log
      if (!log[index]) log[index] = []
      log[index].push({ w: weight, r: reps })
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

  function swapTo(other) {
    update((d) => {
      if (!d.active.swaps) d.active.swaps = {}
      d.active.swaps[index] = other.id
      delete d.active.log[index]
      d.active.restUntil = null
    })
    setShowSwap(false)
    notify(`Swapped to ${other.name}`)
  }

  return (
    <>
      <div className="card" style={{ padding: 10, background: 'var(--bg)' }}>
        <ExerciseFigure id={ex.id} name={ex.name} controls height={150} />
      </div>
      <div className="stack" style={{ gap: 8 }}>
        <h1 className="x" style={{ fontSize: 32, lineHeight: 0.98 }}>{ex.name}</h1>
        <div className="row" style={{ gap: 8 }}>
          <button className="btn" style={{ minHeight: 40, padding: '0 14px' }} onClick={() => setShowGuide(true)}><CircleHelp size={16} /> How to</button>
          <button className="btn" style={{ minHeight: 40, padding: '0 14px' }} onClick={() => setShowSwap(true)}><Repeat size={16} /> Swap</button>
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
          <button className="icon-btn" style={{ width: 56, height: 56 }} aria-label="Undo last set" onClick={() => update((d) => { d.active.log[index].pop(); d.active.restUntil = null })}>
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
      {showSwap && (
        <Dialog title={`Swap ${ex.name}`} onClose={() => setShowSwap(false)}>
          <p className="soft small">Machine busy, no equipment, or something doesn’t feel right? Pick a replacement that works the same area.</p>
          <ul className="list">
            {swapOptions(ex, state.profile.equipment).map((o) => (
              <li key={o.id}>
                <span className="stack" style={{ gap: 2 }}>
                  <span>{o.name}</span>
                  <span className="lbl" style={{ fontSize: 11 }}>{o.muscles.join(' · ')}</span>
                </span>
                <button className="btn" style={{ minHeight: 40 }} onClick={() => swapTo(o)}>Use this</button>
              </li>
            ))}
          </ul>
          {logged.length > 0 && <p className="small" style={{ color: 'var(--ember-soft)' }}>Sets already logged for {ex.name} will be cleared.</p>}
        </Dialog>
      )}
    </>
  )
}
