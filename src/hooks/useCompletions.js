import { useState, useEffect, useCallback } from 'react'
import { getCompletions, toggleCompletion } from '../lib/api'
import  useAuth from './useAuth'

export function useCompletions(trackerId) {
  const { user } = useAuth()
  const [completedDates, setCompletedDates] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchCompletions = useCallback(async () => {
    if (!trackerId) return
    try {
      setLoading(true)
      const data = await getCompletions(trackerId)
      setCompletedDates(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [trackerId])

  useEffect(() => {
    fetchCompletions()
  }, [fetchCompletions])

  const toggleDate = async (dateKey) => {
    const isCompleted = completedDates.includes(dateKey)
    
    // Optimistic UI update (makes it feel instant)
    setCompletedDates((prev) =>
      isCompleted ? prev.filter((d) => d !== dateKey) : [...prev, dateKey]
    )

    try {
      await toggleCompletion(user.id, trackerId, dateKey, isCompleted)
    } catch (err) {
      // Revert if database fails
      setError(err.message)
      setCompletedDates((prev) =>
        !isCompleted ? prev.filter((d) => d !== dateKey) : [...prev, dateKey]
      )
    }
  }

  return { completedDates, loading, error, toggleDate }
}