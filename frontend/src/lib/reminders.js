// Gentle reminders. They run while FitFlow is open (in a tab or installed).
// Each reminder fires at most once per day (water: once per 2-hour slot),
// and only when it is still useful — e.g. no check-in reminder if you checked in.

import { useEffect } from 'react'
import { dayKey, hoursOf } from './dates.js'
import { getDay } from './store.jsx'

export async function requestNotifyPermission() {
  if (typeof Notification === 'undefined') return 'unsupported'
  if (Notification.permission === 'default') return Notification.requestPermission()
  return Notification.permission
}

function alreadySent(id) {
  const k = `fitflow:reminded:${id}`
  if (localStorage.getItem(k)) return true
  localStorage.setItem(k, '1')
  return false
}

function send(title, body, fallback) {
  if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    try {
      new Notification(title, { body, icon: '/icon-192.png', tag: title })
      return
    } catch {
      /* some browsers only allow notifications from a service worker */
    }
  }
  fallback(`${title} — ${body}`)
}

export function useReminders(state, notify) {
  useEffect(() => {
    const check = () => {
      const r = state.profile.reminders ?? {}
      const now = new Date()
      const h = now.getHours() + now.getMinutes() / 60
      const key = dayKey(now)
      const day = getDay(state, key)

      if (r.checkin && r.checkinTime && h >= hoursOf(r.checkinTime) && h < 12 && !day.checkin && !alreadySent(`${key}:checkin`)) {
        send('Morning check-in', 'Three taps and today’s session adapts to how you feel.', notify)
      }
      if (r.lunch && r.lunchTime && h >= hoursOf(r.lunchTime) && h < 17 && !day.foods.some((f) => f.meal === 'Lunch') && !alreadySent(`${key}:lunch`)) {
        send('Log lunch?', 'Takes ten seconds — or tap “I ate this” on the suggestion.', notify)
      }
      if (r.water && h >= 9 && h < 19) {
        const slot = Math.floor((h - 9) / 2)
        const expected = (state.profile.water * (h - 8)) / 12
        if (day.water < expected * 0.7 && !alreadySent(`${key}:water:${slot}`)) {
          send('Water break', `You’re at ${(day.water / 1000).toFixed(1)} L so far today.`, notify)
        }
      }
    }
    check()
    const t = setInterval(check, 60000)
    return () => clearInterval(t)
  }, [state, notify])
}
