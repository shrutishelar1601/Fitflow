// The rules behind FitFlow's numbers. Kept separate from the screens
// so they are easy to read, test and later move to the backend.

import { foodById, nutritionFor } from '../data/foods.js'
import { MEALS, mealPlan } from '../data/mealPlan.js'
import { MUSCLES, WEEK_PLAN, WORKOUTS } from '../data/workouts.js'
import { fromKey, lastNDays } from './dates.js'
import { getDay } from './store.jsx'

/* ---------------- Food ---------------- */

// Totals come ONLY from logged entries, never from the plan.
export function dayTotals(day) {
  return day.foods.reduce(
    (t, e) => ({ kcal: t.kcal + e.kcal, p: t.p + e.p, c: t.c + e.c, f: t.f + e.f }),
    { kcal: 0, p: 0, c: 0, f: 0 },
  )
}

export function planSlot(diet, slot) {
  const plan = mealPlan(diet)[slot]
  const items = plan.items.map(([id, grams]) => {
    const food = foodById(id)
    return { food, grams, ...nutritionFor(food, grams) }
  })
  const kcal = items.reduce((s, i) => s + i.kcal, 0)
  return { time: plan.time, items, kcal }
}

// Calories still planned for the day (slots not yet eaten, replaced or skipped).
export function plannedKcal(day, diet) {
  return MEALS.filter((m) => !day.plan[m]).reduce((s, m) => s + planSlot(diet, m).kcal, 0)
}

/* ---------------- Check-in & readiness ---------------- */

export const CHECKIN_QUESTIONS = [
  { key: 'sleep', label: 'Sleep', options: ['Rough', 'OK', 'Great'] },
  { key: 'sore', label: 'Soreness', options: ['A lot', 'A little', 'None'] },
  { key: 'energy', label: 'Energy', options: ['Low', 'OK', 'High'] },
]

export function readiness(checkin) {
  if (!checkin) return null
  const score = checkin.sleep + checkin.sore + checkin.energy
  if (score >= 5)
    return { level: 'full', tone: 'mint', title: 'Full session, as planned', body: 'All sets at your suggested weights.' }
  if (score >= 3)
    return { level: 'lighter', tone: 'ember', title: 'Same lifts, one set fewer', body: 'Same weights, one set less on each lift. Your progress is kept.' }
  return { level: 'easy', tone: 'sky', title: 'Make it an easy day', body: 'A 20-minute walk and some stretching. You can still train if you feel better later.' }
}

export function setsFor(exercise, ready) {
  if (ready?.level === 'lighter') return Math.max(1, exercise.sets - 1)
  return exercise.sets
}

/* ---------------- Training ---------------- */

export function workoutForDay(key) {
  const id = WEEK_PLAN[fromKey(key).getDay()]
  return id ? WORKOUTS[id] : null
}

export function sessionsOn(state, key) {
  return state.sessions.filter((s) => s.date === key)
}

// Most recent logged results for one exercise, newest first.
function history(sessions, exId) {
  const out = []
  for (let i = sessions.length - 1; i >= 0; i--) {
    const entry = sessions[i].entries.find((e) => e.exId === exId)
    if (entry && entry.sets.length) out.push(entry)
  }
  return out
}

// Suggest today's weight. Rule: if you hit every target rep at the same
// weight in your last two sessions, go up one step. Otherwise repeat.
export function suggestion(sessions, ex) {
  const past = history(sessions, ex.id)
  if (!past.length) return { weight: ex.weight, levelUp: false, last: null }
  const last = past[0]
  const lastWeight = Math.max(...last.sets.map((s) => s.w))
  const hitAll = (entry) => entry.sets.length >= entry.targetSets && entry.sets.every((s) => s.r >= entry.targetReps)
  const sameWeight = past[1] && Math.max(...past[1].sets.map((s) => s.w)) === lastWeight
  const levelUp = ex.step > 0 && past.length >= 2 && hitAll(past[0]) && hitAll(past[1]) && sameWeight
  return { weight: levelUp ? lastWeight + ex.step : lastWeight, levelUp, last }
}

// Rough recovery per area: 0% just after training, 100% after 48 hours.
export function recovery(sessions, now = Date.now()) {
  const lastHit = {}
  for (const s of sessions) {
    for (const e of s.entries) {
      if (!e.sets.length) continue
      for (const m of e.muscles) lastHit[m] = Math.max(lastHit[m] ?? 0, s.finishedAt)
    }
  }
  return MUSCLES.map((m) => {
    if (!lastHit[m]) return { muscle: m, pct: 100, fresh: true }
    const hours = (now - lastHit[m]) / 36e5
    const pct = Math.min(100, Math.round((hours / 48) * 100))
    return { muscle: m, pct, fresh: pct >= 100 }
  })
}

export function volume(session) {
  return session.entries.reduce((sum, e) => sum + e.sets.reduce((s, x) => s + x.w * x.r, 0), 0)
}

/* ---------------- Insights (rule-based, from the user's own logs) ---------------- */

export function insight(state) {
  const days = lastNDays(14).map((k) => getDay(state, k)).filter((d) => d.foods.length >= 2)
  if (days.length < 3) return null
  const avgProtein = days.reduce((s, d) => s + dayTotals(d).p, 0) / days.length
  const target = state.profile.protein
  if (avgProtein < target * 0.8) {
    const gap = Math.round(target - avgProtein)
    return {
      title: `Protein averages ~${gap} g under your target.`,
      body: `Across ${days.length} logged days you averaged ${Math.round(avgProtein)} g against ${target} g. A pot of Greek yogurt adds about 17 g.`,
    }
  }
  const avgKcal = days.reduce((s, d) => s + dayTotals(d).kcal, 0) / days.length
  return {
    title: 'Your logging is steady.',
    body: `Across ${days.length} logged days: ${Math.round(avgKcal)} kcal and ${Math.round(avgProtein)} g protein on average. Keep going.`,
  }
}

/* ---------------- Body weight ---------------- */

export function sevenDayAverage(weights) {
  const sorted = [...weights].sort((a, b) => a.date.localeCompare(b.date))
  return sorted.map((w, i) => {
    const windowStart = fromKey(w.date).getTime() - 6 * 864e5
    const win = sorted.slice(0, i + 1).filter((x) => fromKey(x.date).getTime() >= windowStart)
    return { ...w, avg: win.reduce((s, x) => s + x.kg, 0) / win.length }
  })
}
