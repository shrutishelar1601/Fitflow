import { useState } from 'react'
import { MessageCircle } from 'lucide-react'
import CoachChat from '../components/CoachChat.jsx'
import DayDial from '../components/DayDial.jsx'
import MobilityPlayer from '../components/MobilityPlayer.jsx'
import CheckIn from '../components/CheckIn.jsx'
import { Dialog, MacroBar } from '../components/ui.jsx'
import { MEALS } from '../data/mealPlan.js'
import { dayKey, duration, hoursOf, lastNDays, prettyDay, weekdayLetter } from '../lib/dates.js'
import { CHECKIN_QUESTIONS, dayTotals, insight, planSlot, plannedKcal, plansFor, readiness, recovery, sessionsOn, setsFor, suggestion, volume, workoutForDay } from '../lib/logic.js'
import { startSession } from '../lib/session.js'
import { getDay, useStore } from '../lib/store.jsx'
import { useNow } from '../lib/useNow.js'

const hoursOfStamp = (ms) => {
  const d = new Date(ms)
  return d.getHours() + d.getMinutes() / 60
}

export default function Today({ go }) {
  const { state, update } = useStore()
  const now = useNow(30000)
  const [checkinOpen, setCheckinOpen] = useState(false)
  const [coachOpen, setCoachOpen] = useState(false)

  const key = dayKey(now)
  const day = getDay(state, key)
  const p = state.profile
  const workout = workoutForDay(key, p)
  const done = sessionsOn(state, key)
  const ready = readiness(day.checkin)
  const totals = dayTotals(day)
  const planned = plannedKcal(day, p.diet, plansFor(state, key))
  const nowH = now.getHours() + now.getMinutes() / 60
  const wkH = hoursOf(p.workoutTime)

  /* ----- Day dial events ----- */
  const events = []
  for (const f of day.foods) events.push({ start: hoursOf(f.time), end: hoursOf(f.time) + 0.35, kind: 'food', logged: true })
  for (const m of MEALS) {
    if (day.plan[m]) continue
    const t = hoursOf(planSlot(p.diet, m, plansFor(state, key)[m]).time)
    events.push({ start: t, end: t + 0.4, kind: 'food', logged: false })
  }
  for (const s of done) events.push({ start: hoursOfStamp(s.startedAt), end: hoursOfStamp(s.finishedAt), kind: 'training', logged: true })
  if (workout && !done.length && !state.active) events.push({ start: wkH, end: wkH + workout.minutes / 60, kind: 'training', logged: false })

  /* ----- Timeline list beside the dial ----- */
  const timeline = []
  for (const m of MEALS) {
    const logged = day.foods.filter((f) => f.meal === m)
    if (logged.length) {
      const kcal = logged.reduce((s, f) => s + f.kcal, 0)
      timeline.push({ t: logged[0].time, text: `${m} · ${kcal} kcal`, logged: true, kind: 'food' })
    } else if (!day.plan[m]) {
      const slot = planSlot(p.diet, m, plansFor(state, key)[m])
      timeline.push({ t: slot.time, text: `${m} · ~${slot.kcal} kcal`, logged: false, kind: 'food' })
    }
  }
  for (const s of done) timeline.push({ t: new Date(s.startedAt).toTimeString().slice(0, 5), text: `${s.name} · done`, logged: true, kind: 'training' })
  if (workout && !done.length) timeline.push({ t: p.workoutTime, text: `${workout.name} · ${workout.minutes} min`, logged: false, kind: 'training' })
  timeline.sort((a, b) => a.t.localeCompare(b.t))

  /* ----- Headline ----- */
  let h1a, h1b, sub
  if (state.active) {
    h1a = 'Session'
    h1b = 'in progress.'
    sub = 'Pick up where you left off.'
  } else if (done.length) {
    h1a = 'Session done.'
    h1b = 'Nice work.'
    sub = `${done[0].name} is logged. Eat well and sleep well — that’s where the strength is built.`
  } else if (workout && ready?.level === 'easy') {
    h1a = 'Easy day.'
    h1b = 'Walk & stretch.'
    sub = `Your check-in says you need recovery. ${workout.name} can move to tomorrow — nothing is lost.`
  } else if (workout) {
    h1a = `Lift at ${p.workoutTime}.`
    h1b = ready ? (ready.level === 'full' ? 'You’re good to push.' : 'Go a little lighter.') : 'Check in first.'
    sub = ready ? ready.body : 'Answer three quick questions and today’s session adjusts to how you feel.'
  } else {
    h1a = 'Rest day.'
    h1b = 'Recover well.'
    sub = 'No session planned. A walk, some stretching and good food all count.'
  }

  let centerBottom = 'Today'
  if (done.length) centerBottom = 'Session logged'
  else if (workout && nowH < wkH) centerBottom = `${duration((wkH - nowH) * 60)} to session`
  else if (!workout) centerBottom = 'Rest day'

  /* ----- Week rhythm ----- */
  const week = lastNDays(7, key).map((k) => {
    const v = sessionsOn(state, k).reduce((s, x) => s + volume(x) + 1, 0)
    return { k, v, ate: getDay(state, k).foods.length > 0, planned: k === key && workout && !done.length }
  })
  const maxV = Math.max(1, ...week.map((w) => w.v))
  const weekSessions = week.filter((w) => w.v > 0).length

  const note = insight(state)
  const rec = recovery(state.sessions, now.getTime())
  const name = p.name ? `, ${p.name}` : ''

  return (
    <div className="stack" style={{ gap: 24 }}>
      <div className="grid-wide">
        <section className="stack" style={{ gap: 20, padding: '8px 0' }}>
          <span className="lbl">{prettyDay(key)}{name}</span>
          <h1 className="x" style={{ fontSize: 'clamp(34px, 3.8vw, 52px)', lineHeight: 0.98 }}>
            {h1a}
            <br />
            <span style={{ color: 'var(--ember)' }}>{h1b}</span>
          </h1>
          <p className="soft" style={{ fontSize: 17, lineHeight: 1.55, maxWidth: 520 }}>{sub}</p>

          {day.checkin ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, maxWidth: 560 }}>
              {CHECKIN_QUESTIONS.map((q) => (
                <button key={q.key} className="card" style={{ padding: '14px 16px', gap: 6, textAlign: 'left', cursor: 'pointer' }} onClick={() => setCheckinOpen(true)} aria-label={`${q.label}: ${q.options[day.checkin[q.key]]}. Change check-in`}>
                  <span className="lbl">{q.label}</span>
                  <span style={{ fontSize: 18, fontWeight: 700 }}>{q.options[day.checkin[q.key]]}</span>
                </button>
              ))}
            </div>
          ) : null}

          <div className="row">
            {state.active ? (
              <button className="btn btn-primary btn-big" onClick={() => go('train')}>Resume session</button>
            ) : !day.checkin ? (
              <button className="btn btn-primary btn-big" onClick={() => setCheckinOpen(true)}>Morning check-in · 3 taps</button>
            ) : workout && !done.length && ready.level !== 'easy' ? (
              <button className="btn btn-light btn-big" onClick={() => { startSession(update, workout.id, ready.level); go('train') }}>
                Start {workout.name}
              </button>
            ) : null}
            <button className="btn btn-big" onClick={() => go('fuel')}>Log food</button>
          </div>
        </section>

        <section className="card" aria-label="Your day" style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
          <DayDial
            events={events}
            nowHours={nowH}
            centerTop={now.toTimeString().slice(0, 5)}
            centerBottom={centerBottom}
            label={`Day dial for ${prettyDay(key)}. ${timeline.map((t) => `${t.t} ${t.text}, ${t.logged ? 'logged' : 'planned'}`).join('; ')}`}
          />
          <ol className="list" style={{ flex: '1 1 200px', minWidth: 200, gap: 12 }}>
            {timeline.map((t, i) => (
              <li key={i} style={{ justifyContent: 'flex-start', border: 0, padding: 0, minHeight: 0 }}>
                <span style={{ width: 12, height: 12, borderRadius: 3, flex: 'none', boxSizing: 'border-box', background: t.logged ? (t.kind === 'food' ? 'var(--mint)' : 'var(--ember)') : 'transparent', border: t.logged ? 0 : '2px dashed var(--text)' }} />
                <span className="m muted" style={{ fontSize: 13, width: 44 }}>{t.t}</span>
                <span style={{ fontSize: 15 }}>{t.text}</span>
              </li>
            ))}
            {!timeline.length && <li className="soft small" style={{ border: 0 }}>Nothing planned today.</li>}
            <li className="lbl" style={{ fontSize: 11, paddingTop: 10, borderTop: '1px solid var(--line)', minHeight: 0, justifyContent: 'flex-start' }}>Solid = logged · Dashed = planned</li>
          </ol>
        </section>
      </div>

      <div className="grid">
        <SessionCard workout={workout} ready={ready} done={done} go={go} />

        <section className="card" aria-label="Fuel">
          <div className="between">
            <h2 className="x card-title">Fuel</h2>
            <span className="lbl">Logged only</span>
          </div>
          <div className="row" style={{ alignItems: 'baseline', gap: 8 }}>
            <span className="m" style={{ fontSize: 46, fontWeight: 600, letterSpacing: '-0.03em' }}>{totals.kcal.toLocaleString()}</span>
            <span className="m muted">/ {p.kcal.toLocaleString()} kcal</span>
          </div>
          <div className="bar" style={{ height: 10 }} aria-hidden="true">
            <span style={{ width: `${Math.min(100, (totals.kcal / p.kcal) * 100)}%` }} />
            <span className="plan" style={{ width: `${Math.min(100 - Math.min(100, (totals.kcal / p.kcal) * 100), (planned / p.kcal) * 100)}%` }} />
          </div>
          <MacroBar label="Protein" value={totals.p} target={p.protein} unit="g" />
          <MacroBar label="Carbs" value={totals.c} target={p.carbs} unit="g" />
          <MacroBar label="Fat" value={totals.f} target={p.fat} unit="g" />
          <MacroBar label="Water" value={day.water / 1000} target={p.water / 1000} unit="L" color="var(--sky)" />
          <p className="muted small">
            {day.foods.length
              ? `${day.foods.length} item${day.foods.length > 1 ? 's' : ''} logged · ${day.foods.filter((f) => f.est).length} estimated · ~${planned} kcal still planned (not counted).`
              : 'Nothing logged yet. Planned meals show as dashed until you log them.'}
          </p>
        </section>

        <section className="card" aria-label="Recovery">
          <div className="between">
            <h2 className="x card-title">Recovery</h2>
            <span className="lbl">Rough estimate</span>
          </div>
          {rec.map((r) => (
            <div key={r.muscle} style={{ display: 'grid', gridTemplateColumns: '90px 1fr 52px', gap: 12, alignItems: 'center', fontSize: 14 }}>
              <span>{r.muscle}</span>
              <div className="bar"><span style={{ width: `${r.pct}%`, background: r.pct < 70 ? 'var(--ember)' : 'var(--mint)' }} /></div>
              <span className="m" style={{ textAlign: 'right' }}>{r.fresh ? 'Fresh' : `${r.pct}%`}</span>
            </div>
          ))}
          <p className="muted small">Based only on when you last trained each area (about 48 hours to recover). How you feel matters more — that’s what the check-in is for.</p>
        </section>
      </div>

      <div className="grid-wide">
        <section className="card" aria-label="Week rhythm">
          <div className="between">
            <h2 className="x card-title">Week rhythm</h2>
            <span className="lbl">Last 7 days</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 10, alignItems: 'end', height: 150 }}>
            {week.map((w) => (
              <div key={w.k} style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
                <span title={w.ate ? 'Food logged' : 'No food logged'} style={{ width: 8, height: 8, borderRadius: '50%', boxSizing: 'border-box', background: w.ate ? 'var(--mint)' : 'transparent', border: w.ate ? 0 : '1.5px solid var(--line-strong)' }} />
                <div style={{ width: '100%', borderRadius: 6, boxSizing: 'border-box', height: w.v ? 20 + (w.v / maxV) * 80 : w.planned ? 90 : 14, background: w.v ? 'var(--ember)' : w.planned ? 'transparent' : 'var(--equip)', border: w.planned && !w.v ? '2px dashed var(--text)' : 0 }} />
                <span className="m" style={{ fontSize: 12, color: w.k === key ? 'var(--ember)' : 'var(--muted)', fontWeight: w.k === key ? 600 : 400 }}>{w.k === key ? 'TODAY' : weekdayLetter(w.k)}</span>
              </div>
            ))}
          </div>
          <p className="soft small">
            {weekSessions} session{weekSessions === 1 ? '' : 's'} in the last 7 days. Bars show training volume; dots show days you logged food.
          </p>
        </section>

        <section className="card" aria-label="Coach note">
          <div className="row">
            <span className="tag solid">COACH NOTE</span>
            <span className="lbl">Rule-based, from your logs</span>
          </div>
          {note ? (
            <>
              <p className="x" style={{ fontSize: 22, lineHeight: 1.1 }}>{note.title}</p>
              <p className="soft" style={{ fontSize: 15, lineHeight: 1.55 }}>{note.body}</p>
            </>
          ) : (
            <p className="empty">Log food on at least 3 days and notes based on your own numbers will show up here. No guesses before there’s data.</p>
          )}
          <button className="btn" style={{ alignSelf: 'flex-start', marginTop: 'auto' }} onClick={() => setCoachOpen(true)}>
            <MessageCircle size={16} aria-hidden="true" /> Ask the coach
          </button>
        </section>
      </div>

      {coachOpen && <CoachChat onClose={() => setCoachOpen(false)} />}
      {checkinOpen && (
        <Dialog title="How’s the body today?" onClose={() => setCheckinOpen(false)}>
          <CheckIn onDone={() => setCheckinOpen(false)} />
        </Dialog>
      )}
    </div>
  )
}

function SessionCard({ workout, ready, done, go }) {
  const { state, update } = useStore()
  const [reset, setReset] = useState(false)
  if (done.length) {
    const s = done[done.length - 1]
    const mins = (s.finishedAt - s.startedAt) / 60000
    return (
      <section className="card mint" aria-label="Today's session">
        <div className="between"><h2 className="x card-title">{s.name}</h2><span className="lbl" style={{ color: 'var(--mint)' }}>Done</span></div>
        <p className="m" style={{ fontSize: 15 }}>{duration(mins)} · {s.entries.reduce((n, e) => n + e.sets.length, 0)} sets · {Math.round(volume(s)).toLocaleString()} kg moved</p>
        <button className="btn" onClick={() => go('train')}>See details</button>
      </section>
    )
  }
  if (!workout || ready?.level === 'easy') {
    const didReset = getDay(state, dayKey()).mobility
    return (
      <section className="card sky" aria-label="Today's session">
        <h2 className="x card-title">{workout ? 'Easy day' : 'Rest day'}</h2>
        <p className="soft" style={{ lineHeight: 1.5 }}>
          {didReset ? 'Reset done today. Your body will thank you tomorrow.' : 'Rest is part of the plan. A 10-minute guided stretch helps you recover and feel less stiff.'}
        </p>
        <div className="row">
          <button className="btn btn-light" onClick={() => setReset(true)}>{didReset ? 'Do it again' : 'Start 10-minute reset'}</button>
          <button className="btn" onClick={() => go('train')}>Browse sessions</button>
        </div>
        {reset && <MobilityPlayer onClose={() => setReset(false)} />}
      </section>
    )
  }
  const first = workout.exercises.map((ex) => ({ ex, s: suggestion(state.sessions, ex) }))
  const lvl = first.find((x) => x.s.levelUp)
  return (
    <section className="card" aria-label="Today's session">
      <div className="between"><h2 className="x card-title">{workout.name}</h2><span className="lbl">{workout.exercises.length} lifts · ~{workout.minutes} min</span></div>
      {lvl && (
        <div className="card ember" style={{ padding: 14, gap: 4 }}>
          <span className="lbl" style={{ color: 'var(--ember-soft)' }}>Level up</span>
          <span style={{ fontSize: 15, lineHeight: 1.45 }}>
            {lvl.ex.name}: you hit every rep twice in a row. Try <b className="m">{lvl.s.weight} kg</b> today.
          </span>
        </div>
      )}
      <ol className="list">
        {first.map(({ ex, s }) => (
          <li key={ex.id}>
            <span>{ex.name}</span>
            <span className="m soft" style={{ whiteSpace: 'nowrap' }}>
              {setsFor(ex, ready)}×{ex.reps}{ex.unit === 's' ? 's' : ''}{s.weight ? ` · ${s.weight} kg` : ''}
            </span>
          </li>
        ))}
      </ol>
      {!state.active && ready?.level !== 'easy' && (
        <button className="btn btn-light" onClick={() => { startSession(update, workout.id, ready?.level ?? null); go('train') }}>Start session</button>
      )}
    </section>
  )
}


