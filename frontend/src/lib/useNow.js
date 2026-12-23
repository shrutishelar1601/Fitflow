import { useEffect, useState } from 'react'

// Re-renders the component every `ms` milliseconds with the current time,
// so clocks and countdowns stay live.
export function useNow(ms = 60000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), ms)
    return () => clearInterval(t)
  }, [ms])
  return now
}
