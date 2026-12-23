import { WORKOUTS } from '../data/workouts.js'
import { dayKey } from './dates.js'
import { setsFor } from './logic.js'
import { newId } from './store.jsx'

// Begin a live workout. `readyLevel` comes from today's check-in.
export function startSession(update, workoutId, readyLevel = null) {
  update((d) => {
    d.active = { workoutId, date: dayKey(), startedAt: Date.now(), exIndex: 0, log: {}, restUntil: null, readyLevel }
  })
}

// Turn the live workout into a saved session. Returns false if nothing was logged.
export function finishSession(update) {
  let saved = false
  update((d) => {
    const a = d.active
    if (!a) return
    const w = WORKOUTS[a.workoutId]
    const ready = a.readyLevel ? { level: a.readyLevel } : null
    const entries = w.exercises.map((e) => ({
      exId: e.id,
      name: e.name,
      muscles: e.muscles,
      unit: e.unit ?? 'reps',
      sets: a.log[e.id] ?? [],
      targetSets: setsFor(e, ready),
      targetReps: e.reps,
    }))
    saved = entries.some((e) => e.sets.length)
    if (saved) {
      d.sessions.push({ id: newId(), date: a.date, workoutId: w.id, name: w.name, startedAt: a.startedAt, finishedAt: Date.now(), entries })
    }
    d.active = null
  })
  return saved
}
