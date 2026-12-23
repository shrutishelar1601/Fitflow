import { useEffect, useState } from 'react'
import { Camera, Download, Share2, Trash2, Trophy } from 'lucide-react'
import { dayKey, prettyDay } from '../lib/dates.js'
import { prText } from '../lib/logic.js'
import { allPhotos, compressPhoto, deletePhoto, savePhoto } from '../lib/photos.js'
import { drawRecap } from '../lib/recapImage.js'
import { newId, useStore } from '../lib/store.jsx'
import { weekStats } from '../lib/summary.js'

function Tile({ label, value, color }) {
  return (
    <div className="card" style={{ padding: 14, gap: 4, background: 'var(--surface-2)' }}>
      <span className="lbl">{label}</span>
      <span className="m" style={{ fontSize: 22, fontWeight: 600, color }}>{value}</span>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Weekly recap                                                        */
/* ------------------------------------------------------------------ */

export function WeeklyRecap() {
  const { state, notify } = useStore()
  const s = weekStats(state, dayKey())
  const [busy, setBusy] = useState(false)

  async function share() {
    setBusy(true)
    try {
      const blob = await drawRecap(s, state)
      const file = new File([blob], `fitflow-week-${s.keys.at(-1)}.png`, { type: 'image/png' })
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'My FitFlow week' })
      } else {
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = file.name
        a.click()
        setTimeout(() => URL.revokeObjectURL(url), 2000)
        notify('Recap image downloaded')
      }
    } catch (e) {
      if (e?.name !== 'AbortError') notify('Could not make the image. Try again.')
    } finally {
      setBusy(false)
    }
  }

  const canShare = typeof navigator !== 'undefined' && !!navigator.share

  return (
    <section className="card ember" aria-label="Weekly recap">
      <div className="between" style={{ flexWrap: 'wrap', gap: 10 }}>
        <div className="stack" style={{ gap: 4 }}>
          <h2 className="x card-title">Your week</h2>
          <span className="m small muted">{prettyDay(s.keys[0])} – today</span>
        </div>
        <button className="btn btn-primary" onClick={share} disabled={busy}>
          {canShare ? <Share2 size={16} aria-hidden="true" /> : <Download size={16} aria-hidden="true" />} {busy ? 'Making image…' : canShare ? 'Share image' : 'Save as image'}
        </button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 10 }}>
        <Tile label="Workouts" value={`${s.workouts}/${s.plannedWorkouts}`} color="var(--ember)" />
        <Tile label="Days logged" value={`${s.loggedDays}/7`} color="var(--mint)" />
        <Tile label="Avg protein" value={s.avgProtein != null ? `${s.avgProtein} g` : '—'} />
        <Tile label="Water / day" value={`${(s.avgWater / 1000).toFixed(1)} L`} color="var(--sky)" />
        <Tile label="Habits" value={`${s.habitPct}%`} />
        <Tile label="Sleep" value={s.avgSleep != null ? `${s.avgSleep} h` : '—'} color="var(--sky)" />
        <Tile label="Steps / day" value={s.avgSteps != null ? s.avgSteps.toLocaleString() : '—'} />
        <Tile label="Weight" value={s.weightChange != null ? `${s.weightChange > 0 ? '+' : ''}${s.weightChange} kg` : '—'} />
      </div>
      {s.prs.length > 0 ? (
        <ul className="list">
          {s.prs.map((pr, i) => (
            <li key={i}>
              <span className="row" style={{ gap: 8 }}><Trophy size={15} aria-hidden="true" style={{ color: 'var(--ember)' }} /> {pr.name}</span>
              <span className="m small">{prText(pr)} · {prettyDay(pr.date)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted small">Beat your best weight or reps on any exercise and it shows up here as a personal record.</p>
      )}
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Body measurements                                                   */
/* ------------------------------------------------------------------ */

const PARTS = [
  ['waist', 'Waist'],
  ['chest', 'Chest'],
  ['hips', 'Hips'],
  ['arm', 'Arm'],
  ['thigh', 'Thigh'],
]

export function Measurements() {
  const { state, update, notify } = useStore()
  const list = [...(state.measurements ?? [])].sort((a, b) => b.date.localeCompare(a.date))
  const [vals, setVals] = useState({})
  const latest = list[0]
  const first = list.at(-1)

  function save(e) {
    e.preventDefault()
    const entry = { date: dayKey() }
    for (const [k] of PARTS) {
      const n = parseFloat(vals[k])
      if (Number.isFinite(n) && n > 10 && n < 300) entry[k] = Math.round(n * 10) / 10
    }
    if (Object.keys(entry).length === 1) return notify('Enter at least one measurement in cm')
    update((d) => {
      d.measurements = (d.measurements ?? []).filter((m) => m.date !== entry.date)
      d.measurements.push(entry)
    })
    setVals({})
    notify('Measurements saved')
  }

  return (
    <section className="card" aria-label="Body measurements">
      <div className="between">
        <h2 className="x card-title">Measurements</h2>
        <span className="lbl">cm</span>
      </div>
      <p className="soft small">The scale can stay flat while your waist shrinks and arms grow. Measure every 2–4 weeks, same time of day, tape snug but not tight.</p>
      {latest && (
        <ul className="list">
          {PARTS.filter(([k]) => latest[k]).map(([k, label]) => {
            const prev = list.find((m) => m !== latest && m[k])
            const diff = prev ? Math.round((latest[k] - prev[k]) * 10) / 10 : null
            return (
              <li key={k}>
                <span>{label}</span>
                <span className="m small">
                  {latest[k]} cm
                  {diff != null && diff !== 0 && <span className="muted"> ({diff > 0 ? '+' : ''}{diff} since {prettyDay(prev.date)})</span>}
                </span>
              </li>
            )
          })}
        </ul>
      )}
      <form className="stack" onSubmit={save}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(90px, 1fr))', gap: 8 }}>
          {PARTS.map(([k, label]) => (
            <div className="field" key={k}>
              <label htmlFor={`m-${k}`}>{label}</label>
              <input id={`m-${k}`} className="input m" inputMode="decimal" placeholder={latest?.[k] ? String(latest[k]) : ''} value={vals[k] ?? ''} onChange={(e) => setVals({ ...vals, [k]: e.target.value })} />
            </div>
          ))}
        </div>
        <button className="btn btn-light" type="submit" style={{ alignSelf: 'flex-start' }}>Save today’s measurements</button>
      </form>
      {list.length > 1 && first !== latest && <p className="muted small">{list.length} check-ins since {prettyDay(first.date)}.</p>}
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Progress photos                                                     */
/* ------------------------------------------------------------------ */

export function ProgressPhotos() {
  const { notify } = useStore()
  const [photos, setPhotos] = useState([])
  const [urls, setUrls] = useState({})
  const [busy, setBusy] = useState(false)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let live = true
    const made = {}
    allPhotos()
      .then((list) => {
        if (!live) return
        for (const p of list) made[p.id] = URL.createObjectURL(p.blob)
        setPhotos(list)
        setUrls(made)
      })
      .catch(() => notify('Photos could not be loaded in this browser'))
    return () => {
      live = false
      Object.values(made).forEach(URL.revokeObjectURL)
    }
  }, [version, notify])

  async function add(file) {
    if (!file) return
    setBusy(true)
    try {
      const blob = await compressPhoto(file)
      await savePhoto({ id: newId(), date: dayKey(), blob })
      setVersion((v) => v + 1)
      notify('Photo saved on this device')
    } catch {
      notify('That photo could not be saved')
    } finally {
      setBusy(false)
    }
  }

  async function remove(id) {
    await deletePhoto(id)
    setVersion((v) => v + 1)
  }

  return (
    <section className="card" aria-label="Progress photos">
      <div className="between" style={{ flexWrap: 'wrap', gap: 10 }}>
        <h2 className="x card-title">Progress photos</h2>
        <label className="btn" style={{ cursor: 'pointer' }}>
          <Camera size={16} aria-hidden="true" /> {busy ? 'Saving…' : 'Add photo'}
          <input type="file" accept="image/*" hidden onChange={(e) => { add(e.target.files?.[0]); e.target.value = '' }} />
        </label>
      </div>
      <p className="soft small">Private: photos stay in this browser only and are never uploaded. Same spot, same light, every few weeks makes changes easy to see.</p>
      {photos.length ? (
        <div className="photo-grid">
          {photos.map((p) => (
            <figure key={p.id}>
              <img src={urls[p.id]} alt={`Progress photo from ${prettyDay(p.date)}`} />
              <figcaption className="between">
                {prettyDay(p.date)}
                <button className="icon-btn sm" aria-label={`Delete photo from ${prettyDay(p.date)}`} onClick={() => remove(p.id)}><Trash2 size={13} /></button>
              </figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <p className="empty">No photos yet.</p>
      )}
    </section>
  )
}
