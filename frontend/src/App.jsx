import { useEffect, useState } from 'react'
import { CalendarCheck2, Dumbbell, Plus, Salad, Sun, TrendingUp } from 'lucide-react'
import { ConflictDialog } from './components/Account.jsx'
import { Logo } from './components/ui.jsx'
import Fuel from './pages/Fuel.jsx'
import Habits from './pages/Habits.jsx'
import { Onboarding, SettingsDialog } from './pages/Profile.jsx'
import Progress from './pages/Progress.jsx'
import Today from './pages/Today.jsx'
import Train from './pages/Train.jsx'
import { CloudProvider } from './lib/cloud.jsx'
import { StoreProvider, useStore } from './lib/store.jsx'
import { useReminders } from './lib/reminders.js'

const PAGES = [
  { id: 'today', label: 'Today', icon: Sun, Component: Today },
  { id: 'train', label: 'Train', icon: Dumbbell, Component: Train },
  { id: 'fuel', label: 'Fuel', icon: Salad, Component: Fuel },
  { id: 'progress', label: 'Progress', icon: TrendingUp, Component: Progress },
  { id: 'habits', label: 'Habits', icon: CalendarCheck2, Component: Habits },
]

export default function App() {
  return (
    <StoreProvider>
      <CloudProvider>
        <Shell />
        <ConflictDialog />
      </CloudProvider>
    </StoreProvider>
  )
}

// Apply dark / light / match-device to the whole page.
function useTheme(theme) {
  useEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: light)')
    const apply = () => {
      const light = theme === 'light' || (theme === 'system' && media?.matches)
      document.documentElement.dataset.theme = light ? 'light' : 'dark'
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#f3f1eb' : '#0e110f')
    }
    apply()
    if (theme !== 'system' || !media) return
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [theme])
}

function Shell() {
  const { state, notify } = useStore()
  useTheme(state.profile.theme ?? 'dark')
  useReminders(state, notify)
  const [page, setPage] = useState('today')
  const [settings, setSettings] = useState(false)

  if (!state.profile.onboarded) return <Onboarding />

  const go = (id) => {
    setPage(id)
    window.scrollTo(0, 0)
  }
  const Current = PAGES.find((p) => p.id === page).Component
  const initial = (state.profile.name || 'You').charAt(0).toUpperCase()

  return (
    <div className="app">
      <header className="topbar">
        <button className="brand" onClick={() => go('today')} aria-label="FitFlow, go to Today">
          <Logo />
          <span className="x">Fitflow</span>
        </button>
        <nav className="nav" aria-label="Main">
          {PAGES.map(({ id, label, icon: Icon }) => (
            <button key={id} aria-current={page === id ? 'page' : undefined} onClick={() => go(id)}>
              <Icon size={20} aria-hidden="true" />
              {label}
            </button>
          ))}
        </nav>
        <div className="row" style={{ gap: 10 }}>
          <button className="btn btn-primary" onClick={() => go('fuel')}>
            <Plus size={16} strokeWidth={2.6} /> Log
          </button>
          <button className="icon-btn" aria-label="Your profile and settings" onClick={() => setSettings(true)} style={{ background: 'var(--surface)', fontWeight: 700 }}>
            {initial}
          </button>
        </div>
      </header>

      <main>
        <Current go={go} />
      </main>

      {settings && <SettingsDialog onClose={() => setSettings(false)} />}
    </div>
  )
}
