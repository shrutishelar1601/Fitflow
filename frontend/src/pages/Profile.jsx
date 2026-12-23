import { useState } from 'react'
import { Dialog, Logo, Segmented } from '../components/ui.jsx'
import { EQUIPMENT, WEEKDAYS } from '../data/workouts.js'
import { useStore } from '../lib/store.jsx'
import { useCloud } from '../lib/cloud.jsx'
import { AccountPanel, SignInForm } from '../components/Account.jsx'
import { requestNotifyPermission } from '../lib/reminders.js'
import { clearPhotos } from '../lib/photos.js'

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
      <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
        <legend className="lbl" style={{ padding: 0, marginBottom: 8 }}>Training days ({f.trainDays.length} a week)</legend>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 4 }}>
          {WEEKDAYS.map((d, i) => {
            const on = f.trainDays.includes(i)
            return (
              <button
                key={d}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  const next = on ? f.trainDays.filter((x) => x !== i) : [...f.trainDays, i]
                  if (next.length) setF({ ...f, trainDays: next.sort() })
                }}
                style={{ minHeight: 44, borderRadius: 10, border: on ? 0 : '1px solid var(--line-strong)', background: on ? 'var(--text)' : 'transparent', color: on ? 'var(--bg)' : 'var(--text-2)', fontWeight: on ? 700 : 500, fontSize: 13 }}
              >
                {d}
              </button>
            )
          })}
        </div>
        <p className="muted small" style={{ marginTop: 6 }}>Sessions rotate A → B → C across your days. 3 days is a great start.</p>
      </fieldset>
      <Segmented label="Equipment" options={EQUIPMENT.map((e) => e[1])} value={EQUIPMENT.findIndex((e) => e[0] === f.equipment)} onChange={(i) => setF({ ...f, equipment: EQUIPMENT[i][0] })} />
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
  const { account } = useCloud()
  const [signingIn, setSigningIn] = useState(false)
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
        One minute of setup. Everything stays on this device unless you sign in to back it up.
      </p>
      {account ? (
        <p className="small" style={{ color: 'var(--mint)' }}>Signed in as {account.user.email}. Your answers below will be backed up.</p>
      ) : (
        <button className="btn-link" style={{ alignSelf: 'flex-start' }} onClick={() => setSigningIn(true)}>Already use FitFlow? Sign in to bring your data here</button>
      )}
      {signingIn && (
        <Dialog title="Sign in" onClose={() => setSigningIn(false)}>
          <SignInForm onDone={() => setSigningIn(false)} />
        </Dialog>
      )}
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
  const cloud = useCloud()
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
      <AccountPanel />
      <AppSettings />
      <div className="stack" style={{ gap: 10, paddingTop: 12, borderTop: '1px solid var(--line)' }}>
        <span className="lbl">Your data</span>
        <div className="row">
          <button
            className="btn"
            onClick={() => {
              // The API key is a password: never put it in an exported file.
              // eslint-disable-next-line no-unused-vars
              const { aiKey, ...profile } = state.profile
              const blob = new Blob([JSON.stringify({ ...state, profile }, null, 2)], { type: 'application/json' })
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
            className="btn btn-danger"
            onClick={() => {
              if (window.confirm(`Delete everything on this device — profile, food, workouts, weights, progress photos? This can’t be undone.${cloud.account ? ' You will be signed out; your cloud backup stays until you delete your account.' : ''}`)) {
                cloud.signOut()
                clearPhotos().catch(() => {})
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

// Settings that save straight away: theme, reminders, photo recognition key.
function AppSettings() {
  const { state, update, notify } = useStore()
  const p = state.profile
  const r = p.reminders ?? {}
  const [key, setKey] = useState(p.aiKey ?? '')
  const setR = (patch) => update((d) => { d.profile.reminders = { ...(d.profile.reminders ?? {}), ...patch } })

  return (
    <>
      <div className="stack" style={{ gap: 10, paddingTop: 12, borderTop: '1px solid var(--line)' }}>
        <Segmented
          label="Appearance"
          options={['Dark', 'Light', 'Match device']}
          value={['dark', 'light', 'system'].indexOf(p.theme ?? 'dark')}
          onChange={(i) => update((d) => { d.profile.theme = ['dark', 'light', 'system'][i] })}
        />
      </div>

      <div className="stack" style={{ gap: 10, paddingTop: 12, borderTop: '1px solid var(--line)' }}>
        <span className="lbl">Gentle reminders</span>
        {[
          ['checkin', 'Morning check-in', 'checkinTime'],
          ['lunch', 'Log lunch', 'lunchTime'],
        ].map(([k, label, tk]) => (
          <div key={k} className="row" style={{ justifyContent: 'space-between' }}>
            <label className="row" style={{ gap: 10, cursor: 'pointer' }}>
              <input type="checkbox" checked={!!r[k]} style={{ width: 20, height: 20 }} onChange={async (e) => { setR({ [k]: e.target.checked }); if (e.target.checked) await requestNotifyPermission() }} />
              {label}
            </label>
            <input aria-label={`${label} time`} type="time" className="input m" style={{ width: 130, minHeight: 44 }} value={r[tk] ?? ''} onChange={(e) => setR({ [tk]: e.target.value })} />
          </div>
        ))}
        <label className="row" style={{ gap: 10, cursor: 'pointer' }}>
          <input type="checkbox" checked={!!r.water} style={{ width: 20, height: 20 }} onChange={async (e) => { setR({ water: e.target.checked }); if (e.target.checked) await requestNotifyPermission() }} />
          Water nudge every 2 hours (09:00–19:00)
        </label>
        <p className="muted small">Reminders show while FitFlow is open in a tab or installed on your device. Fully closed-app reminders need the online version (coming with accounts).</p>
      </div>

      <div className="stack" style={{ gap: 10, paddingTop: 12, borderTop: '1px solid var(--line)' }}>
        <span className="lbl">AI features (photo logging + coach)</span>
        <p className="soft small" style={{ lineHeight: 1.5 }}>
          Uses Claude, Anthropic’s AI, to recognise meals from photos and to answer coaching questions about your logs. It needs your own Anthropic API key (a paid account at console.anthropic.com). The key is stored only in this browser, and photos and questions go straight to Anthropic.
        </p>
        <div className="row">
          <input aria-label="Anthropic API key" className="input m" type="password" autoComplete="off" placeholder="sk-ant-…" value={key} onChange={(e) => setKey(e.target.value)} style={{ flex: '1 1 220px' }} />
          <button className="btn" style={{ minHeight: 48 }} onClick={() => { update((d) => { d.profile.aiKey = key.trim() }); notify(key.trim() ? 'AI features switched on' : 'Key removed') }}>Save key</button>
        </div>
      </div>
    </>
  )
}
