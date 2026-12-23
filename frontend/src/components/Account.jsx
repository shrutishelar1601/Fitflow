import { useState } from 'react'
import { Cloud, CloudOff, Loader2 } from 'lucide-react'
import { prettyDay } from '../lib/dates.js'
import { useCloud } from '../lib/cloud.jsx'
import { useStore } from '../lib/store.jsx'
import { Dialog } from './ui.jsx'

export function SignInForm({ startWith = 'signin', onDone }) {
  const { signIn } = useCloud()
  const { state } = useStore()
  const [mode, setMode] = useState(startWith)
  const [form, setForm] = useState({ name: state.profile.name ?? '', email: '', password: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await signIn(mode, form)
      onDone?.()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="stack" onSubmit={submit}>
      <div className="seg" role="group" aria-label="Account">
        <button type="button" aria-pressed={mode === 'signin'} onClick={() => setMode('signin')}>Sign in</button>
        <button type="button" aria-pressed={mode === 'signup'} onClick={() => setMode('signup')}>Create account</button>
      </div>
      {mode === 'signup' && (
        <div className="field">
          <label htmlFor="acc-name">Name</label>
          <input id="acc-name" className="input" autoComplete="name" value={form.name} onChange={set('name')} maxLength={80} />
        </div>
      )}
      <div className="field">
        <label htmlFor="acc-email">Email</label>
        <input id="acc-email" className="input" type="email" autoComplete="email" required value={form.email} onChange={set('email')} />
      </div>
      <div className="field">
        <label htmlFor="acc-pass">Password{mode === 'signup' ? ' (at least 8 characters)' : ''}</label>
        <input id="acc-pass" className="input" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} required minLength={mode === 'signup' ? 8 : undefined} value={form.password} onChange={set('password')} />
      </div>
      {error && <p className="small" role="alert" style={{ color: 'var(--danger)' }}>{error}</p>}
      <button className="btn btn-primary" type="submit" disabled={busy}>
        {busy ? <><Loader2 size={16} className="spin" aria-hidden="true" /> One moment…</> : mode === 'signup' ? 'Create account' : 'Sign in'}
      </button>
    </form>
  )
}

const STATUS = {
  idle: 'Backup is on.',
  saving: 'Backing up…',
  saved: 'Backed up.',
  offline: 'Can’t reach the server right now. Your changes are safe on this device and will back up later.',
  conflict: 'Backup is paused until you choose which copy to keep.',
  error: 'Backup hit a problem. Try “Back up now”.',
}

function ago(ms) {
  const min = Math.round((Date.now() - ms) / 60000)
  if (min < 1) return 'just now'
  if (min < 60) return `${min} min ago`
  const h = Math.round(min / 60)
  return h < 24 ? `${h} h ago` : `${Math.round(h / 24)} days ago`
}

// The "Account & backup" part of Settings.
export function AccountPanel() {
  const cloud = useCloud()
  const { notify } = useStore()
  const { account, status } = cloud

  return (
    <div className="stack" style={{ gap: 10, paddingTop: 12, borderTop: '1px solid var(--line)' }}>
      <span className="lbl">Account &amp; backup</span>
      {!account ? (
        <>
          <p className="soft small">Sign in to back up your data and use FitFlow on more than one device. Without an account, everything stays only in this browser. Progress photos and your AI key are never uploaded.</p>
          <SignInForm />
        </>
      ) : (
        <>
          <div className="row" style={{ gap: 10, flexWrap: 'nowrap', alignItems: 'flex-start' }}>
            {status === 'offline' || status === 'error' ? <CloudOff size={18} aria-hidden="true" style={{ color: 'var(--ember-soft)', flex: 'none', marginTop: 2 }} /> : <Cloud size={18} aria-hidden="true" style={{ color: 'var(--mint)', flex: 'none', marginTop: 2 }} />}
            <div className="stack" style={{ gap: 2 }}>
              <span>Signed in as <strong>{account.user.email}</strong></span>
              <span className="soft small" role="status">
                {STATUS[status]} {status === 'saved' || (status === 'idle' && account.syncedAt) ? `Last backup ${ago(account.syncedAt)}.` : ''}
              </span>
            </div>
          </div>
          <div className="row">
            {cloud.conflict ? (
              <button className="btn btn-primary" onClick={cloud.reopen}>Choose which copy to keep</button>
            ) : (
              <button className="btn" onClick={cloud.backupNow} disabled={status === 'saving'}>Back up now</button>
            )}
            <button className="btn-link" onClick={() => { cloud.signOut(); notify('Signed out. Your data is still on this device.') }}>Sign out</button>
          </div>
          <details>
            <summary className="small soft" style={{ cursor: 'pointer' }}>Delete my account</summary>
            <div className="stack" style={{ gap: 8, paddingTop: 8 }}>
              <p className="small soft">This removes your account and the cloud backup for good. Data on this device stays until you delete it below.</p>
              <button
                className="btn btn-danger"
                style={{ alignSelf: 'flex-start' }}
                onClick={async () => {
                  if (!window.confirm('Delete your FitFlow account and cloud backup? This can’t be undone.')) return
                  try {
                    await cloud.deleteAccount()
                    notify('Account deleted')
                  } catch (e) {
                    notify(e.message)
                  }
                }}
              >
                Delete account
              </button>
            </div>
          </details>
        </>
      )}
    </div>
  )
}

function describe(data) {
  if (!data) return 'nothing yet'
  const days = Object.values(data.days ?? {}).filter((d) => d.foods?.length || d.water || d.checkin).length
  const workouts = data.sessions?.length ?? 0
  const weights = data.weights?.length ?? 0
  return `${days} logged day${days === 1 ? '' : 's'}, ${workouts} workout${workouts === 1 ? '' : 's'}, ${weights} weigh-in${weights === 1 ? '' : 's'}`
}

// Shown when this device and the cloud copy disagree.
export function ConflictDialog() {
  const cloud = useCloud()
  const { state } = useStore()
  if (!cloud.conflictOpen) return null
  const c = cloud.conflict
  return (
    <Dialog title="Two different copies" onClose={cloud.later}>
      <p className="soft" style={{ lineHeight: 1.55 }}>Your data on this device doesn’t match your cloud backup, probably because you used FitFlow on another device too. Which one should FitFlow keep?</p>
      <div className="stack" style={{ gap: 10 }}>
        <button className="card" style={{ textAlign: 'left', cursor: 'pointer', font: 'inherit', color: 'inherit' }} onClick={() => cloud.resolve('cloud')}>
          <strong>Use the cloud copy</strong>
          <span className="soft small">Saved {c.updated_at ? prettyDay(c.updated_at.slice(0, 10)) : 'earlier'} · {describe(c.data)}</span>
          <span className="muted small">Replaces what’s on this device.</span>
        </button>
        <button className="card" style={{ textAlign: 'left', cursor: 'pointer', font: 'inherit', color: 'inherit' }} onClick={() => cloud.resolve('device')}>
          <strong>Keep this device’s data</strong>
          <span className="soft small">{describe(state)}</span>
          <span className="muted small">Replaces the cloud copy.</span>
        </button>
      </div>
      <p className="muted small">Not sure? Close this and use “Download my data” in Settings first. Backup stays paused until you choose.</p>
    </Dialog>
  )
}
