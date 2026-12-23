import { useEffect, useState } from 'react'
import { Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import { MOBILITY } from '../data/mobility.js'
import { dayKey } from '../lib/dates.js'
import { editDay, useStore } from '../lib/store.jsx'
import ExerciseFigure from './ExerciseFigure.jsx'
import { Dialog } from './ui.jsx'

// Guided stretch routine: one move at a time with a countdown.
export default function MobilityPlayer({ onClose }) {
  const { update, notify } = useStore()
  const steps = MOBILITY.steps
  // pos = which move we're on and seconds left on it. One tick per second.
  const [pos, setPos] = useState({ i: 0, left: steps[0].seconds, finished: false })
  const [running, setRunning] = useState(false)
  const { i, left } = pos
  const step = steps[i]

  useEffect(() => {
    if (!running || pos.finished) return
    const t = setInterval(() => {
      setPos((p) => {
        if (p.left > 1) return { ...p, left: p.left - 1 }
        if (p.i < steps.length - 1) return { i: p.i + 1, left: steps[p.i + 1].seconds, finished: false }
        return { ...p, left: 0, finished: true }
      })
    }, 1000)
    return () => clearInterval(t)
  }, [running, pos.finished, steps])

  // When the last move ends: mark today as done and close.
  useEffect(() => {
    if (!pos.finished) return
    update((d) => { editDay(d, dayKey()).mobility = true })
    notify('Reset done. Nice work.')
    onClose()
  }, [pos.finished, update, notify, onClose])

  const go = (n) => {
    const k = Math.min(steps.length - 1, Math.max(0, n))
    setPos({ i: k, left: steps[k].seconds, finished: false })
  }
  const total = steps.reduce((s, x) => s + x.seconds, 0)
  const done = steps.slice(0, i).reduce((s, x) => s + x.seconds, 0) + (step.seconds - left)

  return (
    <Dialog title={MOBILITY.name} onClose={onClose}>
      <div className="bar" aria-hidden="true"><span style={{ width: `${(done / total) * 100}%` }} /></div>
      <span className="lbl">Step {i + 1} of {steps.length}</span>
      <div className="card" style={{ padding: 10, background: 'var(--bg)' }}>
        <ExerciseFigure id={step.figure} name={step.name} animate={running} controls={false} height={180} />
      </div>
      <div className="between" style={{ alignItems: 'center' }}>
        <h3 className="x" style={{ fontSize: 20 }}>{step.name}</h3>
        <span className="m" style={{ fontSize: 32, fontWeight: 600 }} role="timer" aria-live="off">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
      </div>
      <p className="soft" style={{ lineHeight: 1.55 }}>{step.cue}</p>
      <div className="row" style={{ justifyContent: 'center' }}>
        <button className="icon-btn" aria-label="Previous move" onClick={() => go(i - 1)} disabled={i === 0}><SkipBack size={18} /></button>
        <button className="btn btn-primary btn-big" style={{ minWidth: 160 }} onClick={() => setRunning(!running)}>
          {running ? <><Pause size={18} /> Pause</> : <><Play size={18} /> {done ? 'Resume' : 'Start'}</>}
        </button>
        <button className="icon-btn" aria-label="Next move" onClick={() => go(i + 1)} disabled={i === steps.length - 1}><SkipForward size={18} /></button>
      </div>
      <p className="muted small">Move gently — a stretch should feel strong, never sharp.</p>
    </Dialog>
  )
}
