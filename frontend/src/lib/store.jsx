/* eslint-disable react-refresh/only-export-components */
// The app's memory. Everything the user enters lives in one object
// (`state`) that is saved to the browser's localStorage after every
// change. Later, this is the piece that will talk to the Python backend
// instead.

import { createContext, useCallback, useContext, useEffect, useState } from 'react'

const STORAGE_KEY = 'fitflow:v1'

export const DEFAULT_HABITS = [
  { id: 'protein', label: 'Protein at every meal' },
  { id: 'walk', label: 'A 20-minute walk' },
  { id: 'sleep', label: 'Lights out by 23:30' },
  { id: 'stretch', label: '5 minutes of stretching' },
]

export function initialState() {
  return {
    version: 1,
    profile: {
      name: '',
      goal: 'strength',
      diet: 'any',
      workoutTime: '18:30',
      trainDays: [1, 3, 5],
      equipment: 'gym',
      theme: 'dark',
      reminders: { checkin: false, checkinTime: '08:00', lunch: false, lunchTime: '14:00', water: false },
      aiKey: '',
      kcal: 2000,
      protein: 100,
      carbs: 230,
      fat: 65,
      water: 2500,
      onboarded: false,
    },
    days: {},      // "YYYY-MM-DD" -> { checkin, foods, water, habits, plan }
    sessions: [],  // finished workouts
    active: null,  // the workout in progress, if any
    weights: [],   // { date, kg }
    habits: DEFAULT_HABITS,
    favorites: [],     // food ids starred for quick logging
    mealPlans: {},     // "YYYY-MM-DD" -> { Breakfast: recipeId, ... }
    grocery: {},       // food id -> true when ticked off
    measurements: [],  // { date, waist, chest, hips, arm, thigh }
    coachChat: [],     // recent AI coach messages
  }
}

export function emptyDay() {
  return { checkin: null, foods: [], water: 0, habits: {}, plan: {} }
}

// Read-only access to one day (never undefined).
export function getDay(state, key) {
  return state.days[key] ?? emptyDay()
}

// Inside an update: get a day you can change, creating it if needed.
export function editDay(draft, key) {
  if (!draft.days[key]) draft.days[key] = emptyDay()
  return draft.days[key]
}

// Fill in anything missing from saved data (older saves, cloud copies).
// The AI key always stays on this device, so it's carried over from `keepFrom`.
export function mergeLoaded(saved, keepFrom) {
  const base = initialState()
  return { ...base, ...saved, profile: { ...base.profile, ...saved.profile, aiKey: keepFrom?.profile?.aiKey ?? saved.profile?.aiKey ?? '' } }
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialState()
    return mergeLoaded(JSON.parse(raw))
  } catch {
    return initialState()
  }
}

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [state, setState] = useState(load)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(t)
  }, [toast])

  // update((draft) => { draft.something = 1 }) — change a copy, then save it.
  const update = useCallback((change) => {
    setState((prev) => {
      const draft = structuredClone(prev)
      change(draft)
      return draft
    })
  }, [])

  const reset = useCallback(() => setState(initialState()), [])

  // Swap in a whole saved copy (e.g. the cloud backup).
  const replace = useCallback((data) => setState((prev) => mergeLoaded(data, prev)), [])

  return (
    <StoreContext.Provider value={{ state, update, notify: setToast, reset, replace }}>
      {children}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </StoreContext.Provider>
  )
}

export function useStore() {
  return useContext(StoreContext)
}

export const newId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : String(Date.now()) + Math.random().toString(16).slice(2)
