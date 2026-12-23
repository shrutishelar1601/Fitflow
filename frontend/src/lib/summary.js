// Numbers for "the last 7 days": used by the weekly recap and handed to
// the AI coach so its advice is about this person's real data.

import { lastNDays, prettyDay } from './dates.js'
import { dayTotals, prText, readiness, volume } from './logic.js'
import { getDay } from './store.jsx'

const avg = (xs) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null)

export function weekStats(state, endKey) {
  const keys = lastNDays(7, endKey)
  const days = keys.map((k) => ({ key: k, ...getDay(state, k) }))
  const p = state.profile

  const sessions = state.sessions.filter((s) => keys.includes(s.date))
  const prs = sessions.flatMap((s) => (s.prs ?? []).map((pr) => ({ ...pr, date: s.date })))

  const logged = days.filter((d) => d.foods.length > 0)
  const totals = logged.map((d) => dayTotals(d))
  const proteinHit = totals.filter((t) => t.p >= p.protein * 0.9).length

  const habitDays = days.map((d) => state.habits.filter((h) => d.habits?.[h.id]).length / Math.max(1, state.habits.length))
  const sleep = days.map((d) => d.sleep).filter((x) => x > 0)
  const steps = days.map((d) => d.steps).filter((x) => x > 0)

  const weights = [...state.weights].sort((a, b) => a.date.localeCompare(b.date))
  const inWeek = weights.filter((w) => keys.includes(w.date))
  const before = weights.filter((w) => w.date < keys[0]).at(-1)
  const startW = before ?? inWeek[0]
  const endW = inWeek.at(-1)

  return {
    keys,
    workouts: sessions.length,
    plannedWorkouts: keys.filter((k) => (p.trainDays ?? []).includes(new Date(k + 'T12:00').getDay())).length,
    volume: Math.round(sessions.reduce((s, x) => s + volume(x), 0)),
    minutes: Math.round(sessions.reduce((s, x) => s + (x.finishedAt - x.startedAt) / 60000, 0)),
    prs,
    loggedDays: logged.length,
    avgKcal: totals.length ? Math.round(avg(totals.map((t) => t.kcal))) : null,
    avgProtein: totals.length ? Math.round(avg(totals.map((t) => t.p))) : null,
    proteinHit,
    avgWater: Math.round(avg(days.map((d) => d.water ?? 0))),
    habitPct: Math.round(avg(habitDays) * 100),
    avgSleep: sleep.length ? Math.round(avg(sleep) * 10) / 10 : null,
    avgSteps: steps.length ? Math.round(avg(steps)) : null,
    weightChange: startW && endW && startW !== endW ? Math.round((endW.kg - startW.kg) * 10) / 10 : null,
    latestWeight: weights.at(-1)?.kg ?? null,
    mobilityDays: days.filter((d) => d.mobility).length,
    checkins: days.filter((d) => d.checkin).map((d) => ({ key: d.key, ready: readiness(d.checkin) })),
  }
}

// A plain-text snapshot for the AI coach. Only numbers and food/exercise
// names; no name, email or photos.
export function coachSummary(state, endKey) {
  const p = state.profile
  const w = weekStats(state, endKey)
  const lines = []
  lines.push(`Goal: ${p.goal}. Diet: ${p.diet}. Trains on ${(p.trainDays ?? []).length} days a week with ${p.equipment} equipment, usually at ${p.workoutTime}.`)
  lines.push(`Daily targets: ${p.kcal} kcal, ${p.protein} g protein, ${p.carbs} g carbs, ${p.fat} g fat, ${p.water} ml water.`)
  lines.push(`Latest weight: ${w.latestWeight ?? 'not logged'} kg${w.weightChange != null ? ` (change this week ${w.weightChange > 0 ? '+' : ''}${w.weightChange} kg)` : ''}.`)
  lines.push('')
  lines.push('Last 7 days:')
  lines.push(`- Workouts: ${w.workouts} done of ~${w.plannedWorkouts} planned, ${w.minutes} min, volume ${w.volume} kg.`)
  if (w.prs.length) lines.push(`- Personal records: ${w.prs.map((r) => `${r.name} ${prText(r)}`).join('; ')}.`)
  lines.push(`- Food logged on ${w.loggedDays}/7 days${w.avgKcal != null ? `; on those days avg ${w.avgKcal} kcal and ${w.avgProtein} g protein; protein target hit on ${w.proteinHit} days` : ''}.`)
  lines.push(`- Water avg ${w.avgWater} ml/day. Habits ${w.habitPct}% done. Mobility resets: ${w.mobilityDays}.`)
  lines.push(`- Sleep avg: ${w.avgSleep ?? 'not logged'} h. Steps avg: ${w.avgSteps ?? 'not logged'}.`)
  if (w.checkins.length) lines.push(`- Morning check-ins: ${w.checkins.map((c) => `${prettyDay(c.key)} ${c.ready?.level}`).join(', ')}.`)

  const recent = [...state.sessions].sort((a, b) => b.startedAt - a.startedAt).slice(0, 3)
  if (recent.length) {
    lines.push('')
    lines.push('Most recent workouts:')
    for (const s of recent) {
      const best = s.entries
        .filter((e) => e.sets.length)
        .map((e) => `${e.name} ${e.sets.map((x) => (x.w ? `${x.w}×${x.r}` : `${x.r}${e.unit === 's' ? 's' : ''}`)).join(', ')}`)
        .join('; ')
      lines.push(`- ${prettyDay(s.date)} ${s.name}: ${best}`)
    }
  }
  const today = getDay(state, w.keys.at(-1))
  if (today.foods.length) {
    const t = dayTotals(today)
    lines.push('')
    lines.push(`Today so far: ${t.kcal} kcal, ${Math.round(t.p)} g protein from ${today.foods.map((f) => f.name).join(', ')}.`)
  }
  return lines.join('\n')
}
