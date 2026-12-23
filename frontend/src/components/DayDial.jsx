// The 24-hour day dial. Midnight is at the top; the day runs clockwise.
// Solid arcs = logged. Dashed arcs = planned. Mint = food, ember = training.

const C = 160
const R = 120

function point(hours, r = R) {
  const a = (hours / 24) * Math.PI * 2
  return [C + r * Math.sin(a), C - r * Math.cos(a)]
}

function arc(start, end) {
  const e = Math.max(end, start + 0.35) // keep tiny events visible
  const [x1, y1] = point(start)
  const [x2, y2] = point(e)
  const large = e - start > 12 ? 1 : 0
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${R} ${R} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`
}

const COLORS = { food: 'var(--mint)', training: 'var(--ember)' }

export default function DayDial({ events, nowHours, centerTop, centerBottom, label }) {
  const [nx1, ny1] = point(nowHours, R - 22)
  const [nx2, ny2] = point(nowHours, R + 22)
  return (
    <svg viewBox="0 0 320 320" style={{ width: '100%', maxWidth: 300, height: 'auto', flex: '0 0 auto' }} role="img" aria-label={label}>
      <circle cx={C} cy={C} r={R} fill="none" stroke="var(--track)" strokeWidth="16" />
      {events.map((ev, i) => (
        <path
          key={i}
          d={arc(ev.start, ev.end)}
          fill="none"
          stroke={ev.logged ? COLORS[ev.kind] : "var(--text)"}
          strokeOpacity={ev.logged ? 1 : 0.75}
          strokeWidth="16"
          strokeDasharray={ev.logged ? undefined : '3 3'}
        />
      ))}
      <line x1={nx1} y1={ny1} x2={nx2} y2={ny2} stroke="var(--ember)" strokeWidth="4" strokeLinecap="round" />
      <circle cx={nx2} cy={ny2} r="6" fill="var(--ember)" />
      <g fontFamily="IBM Plex Mono, monospace" fontSize="12" fill="var(--muted)" textAnchor="middle">
        <text x="160" y="19">00</text>
        <text x="303" y="164">06</text>
        <text x="160" y="311">12</text>
        <text x="17" y="164">18</text>
      </g>
      <text x="160" y="160" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="44" fontWeight="600" fill="var(--text)">
        {centerTop}
      </text>
      <text x="160" y="188" textAnchor="middle" fontFamily="Archivo, sans-serif" fontSize="14" fill="var(--text-2)">
        {centerBottom}
      </text>
    </svg>
  )
}
