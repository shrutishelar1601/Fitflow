import { useEffect, useRef } from 'react'
import { Minus, Plus, X } from 'lucide-react'

export function Logo({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 34 34" aria-hidden="true">
      <circle cx="17" cy="17" r="13" fill="none" stroke="var(--line)" strokeWidth="5" />
      <circle cx="17" cy="17" r="13" fill="none" stroke="var(--ember)" strokeWidth="5" strokeDasharray="52 82" transform="rotate(-90 17 17)" />
      <circle cx="17" cy="17" r="13" fill="none" stroke="var(--mint)" strokeWidth="5" strokeDasharray="18 82" strokeDashoffset="-58" transform="rotate(-90 17 17)" />
    </svg>
  )
}

// A pop-up panel. Closes on Escape or a click outside it.
export function Dialog({ title, onClose, children }) {
  const panel = useRef(null)
  useEffect(() => {
    panel.current?.querySelector('input, button:not([aria-label="Close"])')?.focus()
  }, [])
  return (
    <div
      className="overlay"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
    >
      <div className="dialog" role="dialog" aria-modal="true" aria-label={title} ref={panel}>
        <div className="between" style={{ alignItems: 'center' }}>
          <h2 className="x card-title">{title}</h2>
          <button className="icon-btn" aria-label="Close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Stepper({ label, value, onChange, step = 1, min = 0, unit, big = false, format = (v) => v }) {
  const size = big ? 52 : 44
  return (
    <div className="card" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: big ? '14px 16px' : '8px 16px', gap: 8 }}>
      <button className="icon-btn" style={{ width: size, height: size }} aria-label={`Less ${label}`} onClick={() => onChange(Math.max(min, +(value - step).toFixed(2)))} disabled={value <= min}>
        <Minus size={20} />
      </button>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <span className="m" style={{ fontSize: big ? 44 : 26, fontWeight: 600, lineHeight: 1 }}>{format(value)}</span>
        <span className="lbl">{unit}</span>
      </div>
      <button className="icon-btn" style={{ width: size, height: size }} aria-label={`More ${label}`} onClick={() => onChange(+(value + step).toFixed(2))}>
        <Plus size={20} />
      </button>
    </div>
  )
}

export function Segmented({ label, options, value, onChange }) {
  return (
    <fieldset style={{ border: 0, margin: 0, padding: 0, minWidth: 0 }}>
      <legend className="lbl" style={{ padding: 0, marginBottom: 8 }}>{label}</legend>
      <div className="seg">
        {options.map((opt, i) => (
          <button key={opt} type="button" aria-pressed={value === i} onClick={() => onChange(i)}>
            {opt}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

export function MacroBar({ label, value, target, unit, color }) {
  const pct = target ? Math.min(100, (value / target) * 100) : 0
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div className="between" style={{ fontSize: 14 }}>
        <span>{label}</span>
        <span className="m">
          {Math.round(value * 10) / 10} <span className="muted">/ {target} {unit}</span>
        </span>
      </div>
      <div className="bar">
        <span style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  )
}

export function SourceTag({ entry }) {
  if (entry.source === 'custom') return <span className="tag mine">YOURS</span>
  if (entry.source === 'photo') return <span className="tag est">PHOTO · EST.</span>
  if (entry.source === 'label') return <span className="tag mine">LABEL</span>
  if (entry.source === 'recipe') return <span className={`tag ${entry.est ? 'est' : ''}`}>RECIPE{entry.est ? ' · EST.' : ''}</span>
  if (entry.est) return <span className="tag est">EST.</span>
  return <span className="tag">TYPICAL</span>
}
