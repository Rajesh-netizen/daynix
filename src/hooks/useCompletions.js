
import { useState, useEffect, useCallback } from 'react'
import { getCompletions, toggleCompletion } from '../lib/api'
import useAuth from './useAuth'

export function useCompletions(trackerId) {
  const { user } = useAuth()

  const [completedDates, setCompletedDates] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchCompletions = useCallback(async () => {
    if (!trackerId || !user?.id) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      const data = await getCompletions(trackerId)
      setCompletedDates(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [trackerId, user?.id])

  useEffect(() => {
    fetchCompletions()
  }, [fetchCompletions])

  const toggleDate = async (dateKey) => {
    if (!user?.id || !trackerId) return

    const isCompleted = completedDates.includes(dateKey)

    // Optimistic UI update
    setCompletedDates((prev) =>
      isCompleted
        ? prev.filter((d) => d !== dateKey)
        : [...prev, dateKey]
    )

    try {
      await toggleCompletion(
        user.id,
        trackerId,
        dateKey,
        isCompleted
      )

      // Notify the app after a successful new completion.
      // Supabase has already processed XP and trophy rewards.
      if (!isCompleted) {
        window.dispatchEvent(
          new Event('daynix:stats-updated')
        )
      }
    } catch (err) {
      // Roll back optimistic update if database operation fails
      setError(err.message)

      setCompletedDates((prev) =>
        !isCompleted
          ? prev.filter((d) => d !== dateKey)
          : [...prev, dateKey]
      )
    }
  }

  return {
    completedDates,
    loading,
    error,
    toggleDate,
    refreshCompletions: fetchCompletions
  }
}
