
import { useState, useEffect, useCallback } from 'react'
import { getUserStats } from '../lib/api'
import useAuth from './useAuth'

export function useUserStats() {
  const { user } = useAuth()

  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refreshStats = useCallback(async () => {
    if (!user?.id) {
      setStats(null)
      setLoading(false)
      return
    }

    try {
      setError(null)

      const data = await getUserStats(user.id)
      setStats(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user?.id])

  useEffect(() => {
    setLoading(true)
    refreshStats()

    const handleStatsUpdate = () => {
      refreshStats()
    }

    window.addEventListener(
      'daynix:stats-updated',
      handleStatsUpdate
    )

    return () => {
      window.removeEventListener(
        'daynix:stats-updated',
        handleStatsUpdate
      )
    }
  }, [refreshStats])

  return {
    stats,
    loading,
    error,
    refreshStats,
    xp: Number(stats?.xp_total ?? 0),
    level: stats?.level ?? 1,
    trophyCount: stats?.trophy_count ?? 0
  }
}
