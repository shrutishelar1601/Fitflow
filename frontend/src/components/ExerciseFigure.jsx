import { useEffect, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { FIGURES } from '../data/exerciseFigures.js'
import { EXERCISES } from '../data/workouts.js'

const PERIOD = 2800 // ms for one full rep (down and back up)
const FAR_OFFSET = [-5, -1]
const NEAR = 'var(--text)'
const FAR = 'var(--figure-far)'

const motionQuery = () =>
  typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => motionQuery()?.matches ?? false)
  useEffect(() => {
    const query = motionQuery()
    if (!query) return
    const on = () => setReduced(query.matches)
    query.addEventListener('change', on)
    return () => query.removeEventListener('change', on)
  }, [])
  return reduced
}

// Blend the start and end poses. t = 0 is the start, 1 is the end.
function poseAt(fig, t) {
  const pose = { ...fig.base }
  const keys = new Set([...Object.keys(fig.a), ...Object.keys(fig.b)])
  for (const k of keys) {
    const a = fig.a[k] ?? fig.b[k]
    const b = fig.b[k] ?? fig.a[k]
    pose[k] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  }
  const shift = (p) => [p[0] + FAR_OFFSET[0], p[1] + FAR_OFFSET[1]]
  for (const k of ['el', 'ha', 'kn', 'an', 'to']) if (!pose[`${k}2`]) pose[`${k}2`] = shift(pose[k])
  return pose
}

function Limb({ points, color, width = 8 }) {
  return <polyline points={points.map((p) => p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
}

function Dumbbell({ at, vertical = false, color }) {
  const [x, y] = at
  return vertical ? (
    <g fill={color}>
      <rect x={x - 1.5} y={y - 9} width="3" height="18" />
      <rect x={x - 6} y={y - 12} width="12" height="5" rx="1.5" />
      <rect x={x - 6} y={y + 7} width="12" height="5" rx="1.5" />
    </g>
  ) : (
    <g fill={color}>
      <rect x={x - 9} y={y - 1.5} width="18" height="3" />
      <rect x={x - 12} y={y - 6} width="5" height="12" rx="1.5" />
      <rect x={x + 7} y={y - 6} width="5" height="12" rx="1.5" />
    </g>
  )
}

function Figure({ fig, t, ghost }) {
  const p = poseAt(fig, t)
  const near = ghost ? 'var(--line-strong)' : NEAR
  const far = ghost ? 'var(--line)' : FAR
  const db = ghost ? 'var(--line-strong)' : 'var(--ember)'
  return (
    <g>
      {/* far side limbs first, so the near side draws on top */}
      <Limb points={[p.hp, p.kn2, p.an2, p.to2]} color={far} />
      <Limb points={[p.sh, p.el2, p.ha2]} color={far} width={7} />
      {(fig.db === 'both') && <Dumbbell at={p.ha2} color={ghost ? far : 'var(--ember-soft)'} />}
      <Limb points={[p.hp, p.kn, p.an, p.to]} color={near} />
      <Limb points={p.sp ? [p.sh, p.sp, p.hp] : [p.sh, p.hp]} color={near} width={12} />
      <Limb points={[p.sh, p.hd]} color={near} width={6} />
      <circle cx={p.hd[0]} cy={p.hd[1]} r="9" fill={near} />
      {fig.cable && <line x1={p.ha[0]} y1={p.ha[1]} x2={fig.cable[0]} y2={fig.cable[1]} stroke={ghost ? far : 'var(--muted)'} strokeWidth="1.5" />}
      {fig.bar && (
        <g stroke={ghost ? far : 'var(--muted)'} strokeLinecap="round">
          <line x1={p.ha[0]} y1={p.ha[1]} x2={p.ha[0]} y2={-12} strokeWidth="1.5" />
          <line x1={p.ha[0] - 34} y1={p.ha[1]} x2={p.ha[0] + 34} y2={p.ha[1]} strokeWidth="4" stroke={ghost ? far : 'var(--ember)'} />
        </g>
      )}
      <Limb points={[p.sh, p.el, p.ha]} color={near} width={7} />
      {(fig.db === 'both' || fig.db === 'near') && <Dumbbell at={p.ha} color={db} />}
      {fig.db === 'goblet' && <Dumbbell at={p.ha} vertical color={db} />}
    </g>
  )
}

/**
 * Animated drawing of an exercise.
 * `animate`: move between start and end. With "reduce motion" switched on, or
 * animate={false}, it shows a still: the start pose faint, the end pose solid.
 */
export default function ExerciseFigure({ id, name, animate = true, controls = false, height = 180 }) {
  const meta = EXERCISES[id]
  const raw = FIGURES[meta?.figure ?? id]
  const fig = raw && meta?.bare ? { ...raw, db: undefined } : raw
  const reduced = useReducedMotion()
  const [paused, setPaused] = useState(false)
  const [t, setT] = useState(1)
  const moving = animate && !reduced && !paused

  useEffect(() => {
    if (!moving) return
    let raf
    const t0 = performance.now()
    const tick = (now) => {
      const phase = ((now - t0) % PERIOD) / PERIOD
      setT((1 - Math.cos(phase * Math.PI * 2)) / 2)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [moving])

  if (!fig) return null
  const still = !moving
  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <svg viewBox="0 -12 240 172" style={{ width: '100%', height, display: 'block' }} role="img" aria-label={`${name ?? 'Exercise'}: drawing of the movement from start to end position`}>
        <line x1="0" y1="150.5" x2="240" y2="150.5" stroke="var(--line)" strokeWidth="1" />
        {(fig.equip ?? []).map(([kind, ...v], i) =>
          kind === 'rect' ? <rect key={i} x={v[0]} y={v[1]} width={v[2]} height={v[3]} rx="2" fill="var(--equip)" /> :
          kind === 'circle' ? <circle key={i} cx={v[0]} cy={v[1]} r={v[2]} fill="var(--equip)" /> :
          <line key={i} x1={v[0]} y1={v[1]} x2={v[2]} y2={v[3]} stroke="var(--equip)" strokeWidth="4" />,
        )}
        {still && <Figure fig={fig} t={0} ghost />}
        <Figure fig={fig} t={still ? 1 : t} />
      </svg>
      {controls && animate && !reduced && (
        <button className="icon-btn sm" style={{ position: 'absolute', right: 0, top: 0, background: 'var(--surface)' }} aria-label={paused ? 'Play animation' : 'Pause animation'} onClick={() => setPaused(!paused)}>
          {paused ? <Play size={14} /> : <Pause size={14} />}
        </button>
      )}
    </div>
  )
}
