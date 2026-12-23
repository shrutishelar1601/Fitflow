// Small date helpers. Days are stored as "YYYY-MM-DD" keys in the
// user's own time zone, so "today" means today where they are.

const pad = (n) => String(n).padStart(2, '0')

export function dayKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function fromKey(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(key, n) {
  const d = fromKey(key)
  d.setDate(d.getDate() + n)
  return dayKey(d)
}

export function lastNDays(n, endKey = dayKey()) {
  const out = []
  for (let i = n - 1; i >= 0; i--) out.push(addDays(endKey, -i))
  return out
}

export function timeHM(date = new Date()) {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

// "18:30" -> 18.5
export function hoursOf(hm) {
  const [h, m] = hm.split(':').map(Number)
  return h + m / 60
}

export function prettyDay(key) {
  return fromKey(key).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })
}

export function weekdayLetter(key) {
  return fromKey(key).toLocaleDateString(undefined, { weekday: 'narrow' })
}

export function duration(mins) {
  const m = Math.max(0, Math.round(mins))
  if (m < 60) return `${m}m`
  return `${Math.floor(m / 60)}h ${pad(m % 60)}m`
}

export function greeting(date = new Date()) {
  const h = date.getHours()
  if (h < 12) return 'Morning'
  if (h < 18) return 'Afternoon'
  return 'Evening'
}
