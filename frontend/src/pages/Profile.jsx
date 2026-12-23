import { useState } from 'react'
import { Dialog, Logo, Segmented } from '../components/ui.jsx'
import { useStore } from '../lib/store.jsx'

const GOALS = [
  ['strength', 'Get stronger'],
  ['fitness', 'Get fitter'],
  ['weight', 'Lose fat gently'],
  ['habit', 'Build a routine'],
]

function ProfileForm({ initial, submitLabel, onSubmit }) {
  const [f, setF] = useState(initial)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const num = (v, min, max, fallback) => {
    const n = parseInt(v, 10)
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback
  }

  return (
    <form
      className="stack"
      style={{ gap: 18 }}
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit({
          ...f,
          name: f.name.trim(),
          kcal: num(f.kcal, 1000, 5000, 2000),
          protein: num(f.protein, 20, 300, 100),
          carbs: num(f.carbs, 20, 700, 230),
          fat: num(f.fat, 10, 250, 65),
          water: num(f.water, 500, 6000, 2500),
        })
      }}
    >
      <div className="field">
        <label htmlFor="p-name">What should we call you?</label>
        <input id="p-name" className="input" value={f.name} onChange={set('name')} autoComplete="given-name" maxLength={40} />
      </div>
      <Segmented label="Main goal" options={GOALS.map((g) => g[1])} value={GOALS.findIndex((g) => g[0] === f.goal)} onChange={(i) => setF({ ...f, goal: GOALS[i][0] })} />
      <Segmented label="Food" options={['Eat anything', 'Vegetarian']} value={f.diet === 'vegetarian' ? 1 : 0} onChange={(i) => setF({ ...f, diet: i ? 'vegetarian' : 'any' })} />
      <div className="field">
        <label htmlFor="p-time">Usual workout time</label>
        <input id="p-time" className="input m" type="time" value={f.workoutTime} onChange={set('workoutTime')} required />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 10 }}>
        {[['kcal', 'Calories / day'], ['protein', 'Protein g'], ['carbs', 'Carbs g'], ['fat', 'Fat g'], ['water', 'Water ml']].map(([k, l]) => (
          <div className="field" key={k}>
            <label htmlFor={`p-${k}`}>{l}</label>
            <input id={`p-${k}`} className="input m" inputMode="numeric" value={f[k]} onChange={set(k)} />
          </div>
        ))}
      </div>
      <p className="muted small">
        These are starting numbers you can change any time. FitFlow doesn’t calculate medical targets — if you have a health condition, are pregnant, or are unsure, check with a doctor or dietitian.
      </p>
      <button className="btn btn-primary btn-big" type="submit">{submitLabel}</button>
    </form>
  )
}

export function Onboarding() {
  const { state, update } = useStore()
  return (
    <div style={{ maxWidth: 560, margin: '0 auto', padding: '40px 20px 80px' }} className="stack">
      <div className="row" style={{ gap: 12 }}>
        <Logo />
        <span className="x" style={{ fontSize: 22 }}>Fitflow</span>
      </div>
      <h1 className="x" style={{ fontSize: 'clamp(34px, 7vw, 52px)', lineHeight: 0.98 }}>
        Your fitness.<br /><span style={{ color: 'var(--ember)' }}>Your rhythm.</span>
      </h1>
      <p className="soft" style={{ lineHeight: 1.55 }}>
        One minute of setup. Everything stays on this device for now — nothing is sent anywhere.
      </p>
      <ProfileForm
        initial={{ ...state.profile, name: state.profile.name }}
        submitLabel="Start"
        onSubmit={(values) => update((d) => { d.profile = { ...d.profile, ...values, onboarded: true } })}
      />
    </div>
  )
}

export function SettingsDialog({ onClose }) {
  const { state, update, notify, reset } = useStore()
  return (
    <Dialog title="You" onClose={onClose}>
      <ProfileForm
        initial={state.profile}
        submitLabel="Save"
        onSubmit={(values) => {
          update((d) => { d.profile = { ...d.profile, ...values } })
          notify('Settings saved')
          onClose()
        }}
      />
      <div className="stack" style={{ gap: 10, paddingTop: 12, borderTop: '1px solid var(--line)' }}>
        <span className="lbl">Your data</span>
        <div className="row">
          <button
            className="btn"
            onClick={() => {
              const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
              const a = document.createElement('a')
              a.href = URL.createObjectURL(blob)
              a.download = `fitflow-data-${new Date().toISOString().slice(0, 10)}.json`
              a.click()
              URL.revokeObjectURL(a.href)
            }}
          >
            Download my data
          </button>
          <button
            className="btn"
            style={{ color: 'var(--danger)', borderColor: '#5a2a2a' }}
            onClick={() => {
              if (window.confirm('Delete everything — profile, food, workouts, weights? This can’t be undone.')) {
                reset()
                onClose()
              }
            }}
          >
            Delete all data
          </button>
        </div>
      </div>
    </Dialog>
  )
}
