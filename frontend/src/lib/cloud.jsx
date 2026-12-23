/* eslint-disable react-refresh/only-export-components */
// Accounts and cloud backup.
//
// Everything still works on the device first. When someone signs in, a copy
// of their data is saved to the FitFlow server a few seconds after each
// change. Each save carries a version number, so if two devices change things
// at the same time nothing is silently overwritten: the app asks which copy
// to keep.

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { api } from './api.js'
import { mergeLoaded, useStore } from './store.jsx'

const ACCOUNT_KEY = 'fitflow:account'
const SAVE_DELAY = 3000

function loadAccount() {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNT_KEY)) || null
  } catch {
    return null
  }
}

// What gets uploaded: everything except the AI key.
export function payloadOf(state) {
  // eslint-disable-next-line no-unused-vars
  const { aiKey, ...profile } = state.profile
  return { ...state, profile }
}

// A brand-new device with nothing worth keeping yet.
export function isBlank(state) {
  return !state.profile.onboarded && !Object.keys(state.days).length && !state.sessions.length && !state.weights.length
}

// A short fingerprint of what was last saved, so a page reload doesn't
// re-upload identical data (which would bump the version for nothing).
function fingerprint(str) {
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (h2 >>> 0).toString(36) + (h1 >>> 0).toString(36)
}
const fp = (state) => fingerprint(JSON.stringify(payloadOf(state)))

const CloudContext = createContext(null)

export function CloudProvider({ children }) {
  const { state, replace, notify } = useStore()
  const [account, setAccount] = useState(loadAccount) // { token, user, version, syncedAt }
  const [status, setStatus] = useState('idle') // idle | saving | saved | offline | conflict | error
  const [conflict, setConflictRaw] = useState(null) // the cloud copy: { data, version, updated_at }
  const [hidden, setHidden] = useState(false) // "decide later": backup stays paused
  const setConflict = useCallback((c) => {
    setConflictRaw(c)
    setHidden(false)
  }, [])

  // Latest values for use inside timers and async code.
  const stateRef = useRef(state)
  const accountRef = useRef(account)
  const lastSent = useRef(account?.sent ?? null) // fingerprint of the copy the server has
  const busy = useRef(false)
  const again = useRef(false)

  useEffect(() => { stateRef.current = state }, [state])
  useEffect(() => {
    accountRef.current = account
    if (account) localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account))
    else localStorage.removeItem(ACCOUNT_KEY)
  }, [account])

  const setAcc = useCallback((next) => {
    accountRef.current = next
    setAccount(next)
  }, [])

  const signOut = useCallback(() => {
    setAcc(null)
    setConflict(null)
    setStatus('idle')
    lastSent.current = null
  }, [setAcc, setConflict])

  const showConflict = useCallback(async (token) => {
    try {
      const cloud = await api('/api/data', { token })
      setConflict(cloud)
      setStatus('conflict')
    } catch {
      setStatus('error')
    }
  }, [setConflict])

  const handleError = useCallback(
    (e, token) => {
      if (e.status === 401) {
        signOut()
        notify('Signed out of backup. Please sign in again.')
      } else if (e.status === 409) showConflict(token)
      else setStatus(e.status === 0 ? 'offline' : 'error')
    },
    [notify, showConflict, signOut],
  )

  // Save the current data to the server (one save at a time).
  const push = useCallback(async () => {
    if (!accountRef.current) return
    if (busy.current) {
      again.current = true // a save is running; do one more after it
      return
    }
    busy.current = true
    try {
      do {
        again.current = false
        const acc = accountRef.current
        if (!acc) break
        const data = payloadOf(stateRef.current)
        const sent = fingerprint(JSON.stringify(data))
        if (sent === lastSent.current) continue
        setStatus('saving')
        try {
          const r = await api('/api/data', { method: 'PUT', token: acc.token, body: { data, base_version: acc.version } })
          lastSent.current = sent
          setAcc({ ...accountRef.current, version: r.version, syncedAt: Date.now(), sent })
          setStatus('saved')
        } catch (e) {
          handleError(e, acc.token)
          break
        }
      } while (again.current)
    } finally {
      busy.current = false
    }
  }, [handleError, setAcc])

  // Auto-save a few seconds after anything changes.
  useEffect(() => {
    if (!account || conflict) return
    if (fp(state) === lastSent.current) return
    const t = setTimeout(push, SAVE_DELAY)
    return () => clearTimeout(t)
  }, [state, account, conflict, push])

  // Try again when the internet comes back.
  useEffect(() => {
    const retry = () => { if (accountRef.current) push() }
    window.addEventListener('online', retry)
    return () => window.removeEventListener('online', retry)
  }, [push])

  const takeCloud = useCallback((cloud) => {
    const sent = fp(mergeLoaded(cloud.data, stateRef.current))
    lastSent.current = sent
    replace(cloud.data)
    setAcc({ ...accountRef.current, version: cloud.version, syncedAt: Date.now(), sent })
    setConflict(null)
    setStatus('saved')
  }, [replace, setAcc, setConflict])

  // mode: 'signin' | 'signup'. Throws ApiError with a readable message.
  const signIn = useCallback(
    async (mode, { email, password, name }) => {
      const r = await api(mode === 'signup' ? '/api/register' : '/api/login', { method: 'POST', body: mode === 'signup' ? { email, password, name } : { email, password } })
      const cloud = await api('/api/data', { token: r.token })
      setAcc({ token: r.token, user: r.user, version: cloud.version, syncedAt: null })
      lastSent.current = null
      if (!cloud.data) {
        push() // first backup from this device
      } else if (isBlank(stateRef.current)) {
        takeCloud(cloud) // new device: bring everything down
        notify('Your data is back on this device')
      } else if (fp(mergeLoaded(cloud.data, stateRef.current)) === fp(stateRef.current)) {
        lastSent.current = fp(stateRef.current) // same data on both sides
        setAcc({ ...accountRef.current, sent: lastSent.current })
        setStatus('saved')
      } else {
        setConflict(cloud)
        setStatus('conflict')
      }
      return r.user
    },
    [notify, push, setAcc, setConflict, takeCloud],
  )

  const keepDevice = useCallback(() => {
    setAcc({ ...accountRef.current, version: conflict.version })
    setConflict(null)
    lastSent.current = null
    setTimeout(push, 0)
  }, [conflict, push, setAcc, setConflict])

  const deleteAccount = useCallback(async () => {
    await api('/api/me', { method: 'DELETE', token: accountRef.current.token })
    signOut()
  }, [signOut])

  const value = {
    account,
    status,
    conflict,
    conflictOpen: !!conflict && !hidden,
    signIn,
    signOut,
    deleteAccount,
    backupNow: push,
    resolve: (choice) => (choice === 'cloud' ? takeCloud(conflict) : keepDevice()),
    later: () => setHidden(true),
    reopen: () => setHidden(false),
  }

  return <CloudContext.Provider value={value}>{children}</CloudContext.Provider>
}

export function useCloud() {
  return useContext(CloudContext)
}
