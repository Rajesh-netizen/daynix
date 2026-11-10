import { useState, useEffect } from 'react'

export function useRealtimeClock() {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    // Update immediately, then every second
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  return now
}