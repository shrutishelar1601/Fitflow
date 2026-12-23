// Draws the weekly recap as a 1080×1350 picture (the usual size for a
// phone/social post), always in the dark Rhythm style.

import { prettyDay, weekdayLetter } from './dates.js'
import { prText } from './logic.js'

const C = { bg: '#0e110f', surface: '#171b18', line: '#2a302b', text: '#f1f0ea', soft: '#b9bdb4', muted: '#7d847b', ember: '#ff6a3d', mint: '#8be8c0', sky: '#9aa6ff' }

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function headlineFor(s) {
  if (s.prs.length) return [`${s.prs.length} new record${s.prs.length > 1 ? 's' : ''}.`, 'Strong week.']
  if (s.workouts >= s.plannedWorkouts && s.workouts > 0) return [`${s.workouts} of ${s.plannedWorkouts} workouts.`, 'Right on plan.']
  if (s.workouts > 0) return [`${s.workouts} workout${s.workouts > 1 ? 's' : ''} done.`, 'Every one counts.']
  if (s.loggedDays >= 4) return [`${s.loggedDays} days logged.`, 'Steady habits.']
  return ['A new week.', 'Fresh start.']
}

export async function drawRecap(stats, state) {
  const W = 1080
  const H = 1350
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  try {
    await Promise.all([document.fonts.load('800 80px Archivo'), document.fonts.load('500 30px "IBM Plex Mono"')])
  } catch {
    /* fall back to system fonts */
  }
  const display = (px) => `800 ${px}px Archivo, "Arial Black", sans-serif`
  const mono = (px, w = 500) => `${w} ${px}px "IBM Plex Mono", ui-monospace, monospace`
  if ('fontStretch' in ctx) ctx.fontStretch = 'expanded'

  ctx.fillStyle = C.bg
  ctx.fillRect(0, 0, W, H)

  // Logo ring + label
  const lx = 108
  const ly = 120
  ctx.lineWidth = 14
  ctx.strokeStyle = C.line
  ctx.beginPath(); ctx.arc(lx, ly, 34, 0, Math.PI * 2); ctx.stroke()
  ctx.strokeStyle = C.ember
  ctx.beginPath(); ctx.arc(lx, ly, 34, -Math.PI / 2, -Math.PI / 2 + Math.PI * 1.25); ctx.stroke()
  ctx.strokeStyle = C.mint
  ctx.beginPath(); ctx.arc(lx, ly, 34, Math.PI * 0.9, Math.PI * 1.3); ctx.stroke()
  ctx.fillStyle = C.text
  ctx.font = mono(28, 600)
  ctx.fillText('FITFLOW · WEEKLY RECAP', 170, 112)
  ctx.fillStyle = C.muted
  ctx.font = mono(26)
  ctx.fillText(`${prettyDay(stats.keys[0])} – ${prettyDay(stats.keys.at(-1))}`, 170, 150)

  // Headline
  const [h1, h2] = headlineFor(stats)
  ctx.fillStyle = C.text
  ctx.font = display(h1.length > 18 ? 64 : 76)
  ctx.fillText(h1.toUpperCase(), 72, 300)
  ctx.fillStyle = C.ember
  ctx.font = display(76)
  ctx.fillText(h2.toUpperCase(), 72, 390)

  // Week strip: one column per day
  const sx = 72
  const sw = (W - 144) / 7
  stats.keys.forEach((k, i) => {
    const cx = sx + sw * i + sw / 2
    const trained = state.sessions.some((s) => s.date === k)
    const ate = (state.days[k]?.foods ?? []).length > 0
    ctx.fillStyle = trained ? C.ember : C.surface
    roundRect(ctx, cx - 44, 450, 88, 120, 18); ctx.fill()
    if (!trained) { ctx.strokeStyle = C.line; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.stroke(); ctx.setLineDash([]) }
    ctx.fillStyle = ate ? C.mint : C.line
    ctx.beginPath(); ctx.arc(cx, 600, 9, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = k === stats.keys.at(-1) ? C.text : C.muted
    ctx.font = mono(26, 600)
    ctx.textAlign = 'center'
    ctx.fillText(weekdayLetter(k), cx, 650)
    ctx.textAlign = 'left'
  })

  // Tiles
  const tiles = [
    ['WORKOUTS', `${stats.workouts}/${stats.plannedWorkouts}`, C.ember],
    ['AVG PROTEIN', stats.avgProtein != null ? `${stats.avgProtein} g` : '—', C.text],
    ['DAYS LOGGED', `${stats.loggedDays}/7`, C.mint],
    ['WATER / DAY', `${(stats.avgWater / 1000).toFixed(1)} L`, C.sky],
    ['HABITS', `${stats.habitPct}%`, C.text],
    ['SLEEP', stats.avgSleep != null ? `${stats.avgSleep} h` : '—', C.sky],
  ]
  const tw = (W - 144 - 2 * 24) / 3
  tiles.forEach(([label, value, color], i) => {
    const x = 72 + (i % 3) * (tw + 24)
    const y = 700 + Math.floor(i / 3) * 170
    ctx.fillStyle = C.surface
    roundRect(ctx, x, y, tw, 146, 22); ctx.fill()
    ctx.fillStyle = C.muted
    ctx.font = mono(22, 600)
    ctx.fillText(label, x + 26, y + 46)
    ctx.fillStyle = color
    ctx.font = mono(50, 600)
    ctx.fillText(value, x + 26, y + 114)
  })

  // Records or weight line
  let y = 1080
  ctx.fillStyle = C.muted
  ctx.font = mono(22, 600)
  if (stats.prs.length) {
    ctx.fillText('PERSONAL RECORDS', 72, y)
    ctx.font = mono(30)
    stats.prs.slice(0, 3).forEach((pr, i) => {
      ctx.fillStyle = i === 0 ? C.text : C.soft
      ctx.fillText(`${pr.name} · ${prText(pr)}`, 72, y + 50 + i * 46)
    })
  } else if (stats.weightChange != null) {
    ctx.fillText('WEIGHT, 7-DAY CHANGE', 72, y)
    ctx.fillStyle = C.text
    ctx.font = mono(44, 600)
    ctx.fillText(`${stats.weightChange > 0 ? '+' : ''}${stats.weightChange} kg`, 72, y + 64)
  }

  ctx.fillStyle = C.muted
  ctx.font = mono(22)
  ctx.fillText('Solid = done · dashed = planned. Only what’s logged counts.', 72, H - 72)

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
}
