// Ring chart showing where a meal's calories come from.
// Protein and carbs give 4 kcal per gram, fat gives 9.

const COLORS = { p: 'var(--mint)', c: 'var(--sky)', f: 'var(--ember-soft)' }

export default function MacroDonut({ p, c, f, kcal, size = 96 }) {
  const parts = [['p', p * 4], ['c', c * 4], ['f', f * 9]]
  const total = parts.reduce((s, [, v]) => s + v, 0) || 1
  const r = 15.9155 // circumference = 100, so dash values are percentages
  let offset = 25 // start at 12 o'clock
  const pct = (v) => Math.round((v / total) * 100)
  return (
    <svg width={size} height={size} viewBox="0 0 42 42" role="img" aria-label={`${kcal} kcal: ${pct(p * 4)}% protein, ${pct(c * 4)}% carbs, ${pct(f * 9)}% fat`} style={{ flex: 'none' }}>
      <circle cx="21" cy="21" r={r} fill="none" stroke="var(--line)" strokeWidth="5" />
      {parts.map(([k, v]) => {
        const len = (v / total) * 100
        const el = <circle key={k} cx="21" cy="21" r={r} fill="none" stroke={COLORS[k]} strokeWidth="5" strokeDasharray={`${Math.max(0, len - 1)} ${100 - Math.max(0, len - 1)}`} strokeDashoffset={offset} />
        offset -= len
        return el
      })}
      <text x="21" y="21" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8" fontWeight="600" fill="var(--text)">{kcal}</text>
      <text x="21" y="27.5" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="3.6" fill="var(--muted)">KCAL</text>
    </svg>
  )
}

export function MacroLegend({ p, c, f }) {
  const item = (color, label, v) => (
    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <span style={{ width: 10, height: 10, borderRadius: 3, background: color }} />
      <span className="small">{label}</span>
      <span className="m small soft">{Math.round(v)} g</span>
    </span>
  )
  return (
    <div className="row" style={{ gap: 14 }}>
      {item(COLORS.p, 'Protein', p)}
      {item(COLORS.c, 'Carbs', c)}
      {item(COLORS.f, 'Fat', f)}
    </div>
  )
}
