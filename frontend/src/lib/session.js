import { dayKey } from './dates.js'
import { recordsIn, resolvedWorkout, setsFor } from './logic.js'
import { newId } from './store.jsx'

// Begin a live workout. `readyLevel` comes from today's check-in.
export function startSession(update, workoutId, readyLevel = null) {
  update((d) => {
    d.active = { workoutId, date: dayKey(), startedAt: Date.now(), exIndex: 0, log: {}, swaps: {}, restUntil: null, readyLevel }
  })
}

// The live workout with swaps applied.
export function activeWorkout(state) {
  const a = state.active
  return resolvedWorkout(a.workoutId, state.profile, a.swaps)
}

// Turn the live workout into a saved session.
// The session is worked out from the current state first, then saved,
// so the result we return is always accurate.
// Returns { saved, prs } — prs are any personal records set today.
export function finishSession(state, update) {
  const a = state.active
  if (!a) return { saved: false, prs: [] }
  const w = activeWorkout(state)
  const ready = a.readyLevel ? { level: a.readyLevel } : null
  const entries = w.exercises.map((e, i) => ({
    exId: e.id,
    name: e.name,
    muscles: e.muscles,
    unit: e.unit ?? 'reps',
    sets: a.log[i] ?? [],
    targetSets: setsFor(e, ready),
    targetReps: e.reps,
  }))
  const saved = entries.some((e) => e.sets.length)
  const session = { id: newId(), date: a.date, workoutId: w.id, name: w.name, startedAt: a.startedAt, finishedAt: Date.now(), entries }
  session.prs = saved ? recordsIn(session, state.sessions) : []
  update((d) => {
    if (saved) d.sessions.push(session)
    d.active = null
  })
  return { saved, prs: session.prs }
}
