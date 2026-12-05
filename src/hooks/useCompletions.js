
import {
  useState,
  useEffect,
  useCallback,
  useRef
} from 'react'

import {
  getCompletions,
  toggleCompletion,
  completeCompletion
} from '../lib/api'

import useAuth from './useAuth'

export function useCompletions(trackerId) {
  const { user } = useAuth()

  const [completedDates, setCompletedDates] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Keep a current copy available to async callbacks.
  const completedDatesRef = useRef([])

  // Prevent repeated automatic requests for the same date.
  const automaticRequestsRef = useRef(new Map())

  const updateCompletedDates = useCallback((updater) => {
    setCompletedDates((previous) => {
      const next =
        typeof updater === 'function'
          ? updater(previous)
          : updater

      completedDatesRef.current = next

      return next
    })
  }, [])

  // ------------------------------------------
  // Fetch completions
  // ------------------------------------------

  const fetchCompletions = useCallback(async () => {
    if (!trackerId || !user?.id) {
      completedDatesRef.current = []
      setCompletedDates([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      const data = await getCompletions(trackerId)

      completedDatesRef.current = data
      setCompletedDates(data)
    } catch (err) {
      setError(err.message || 'Unable to load completions.')
    } finally {
      setLoading(false)
    }
  }, [trackerId, user?.id])

  useEffect(() => {
    fetchCompletions()
  }, [fetchCompletions])

  // ------------------------------------------
  // Manual calendar toggle
  // ------------------------------------------

  const toggleDate = useCallback(async (dateKey) => {
    if (!user?.id || !trackerId) return false

    const previousDates = completedDatesRef.current
    const isCurrentlyCompleted = previousDates.includes(dateKey)

    const nextDates = isCurrentlyCompleted
      ? previousDates.filter((date) => date !== dateKey)
      : [...previousDates, dateKey]

    updateCompletedDates(nextDates)

    try {
      await toggleCompletion(
        user.id,
        trackerId,
        dateKey,
        isCurrentlyCompleted
      )

      if (!isCurrentlyCompleted) {
        window.dispatchEvent(new Event('daynix:stats-updated'))
      }

      setError(null)
      return true
    } catch (err) {
      updateCompletedDates(previousDates)
      setError(err.message || 'Unable to update completion.')

      return false
    }
  }, [user?.id, trackerId, updateCompletedDates])

  // ------------------------------------------
  // Automatic timer completion
  // ------------------------------------------

  const completeDate = useCallback(async (dateKey) => {
    if (!user?.id || !trackerId || !dateKey) {
      return false
    }

    // Already completed locally: no additional request.
    if (completedDatesRef.current.includes(dateKey)) {
      return true
    }

    // If a request for this date is already running,
    // reuse that same promise instead of sending another.
    const existingRequest =
      automaticRequestsRef.current.get(dateKey)

    if (existingRequest) {
      return existingRequest
    }

    const previousDates = completedDatesRef.current

    // Optimistically update the calendar.
    updateCompletedDates((previous) => {
      if (previous.includes(dateKey)) return previous
      return [...previous, dateKey]
    })

    const request = (async () => {
      try {
        await completeCompletion(
          user.id,
          trackerId,
          dateKey
        )

        setError(null)

        window.dispatchEvent(
          new Event('daynix:stats-updated')
        )

        return true
      } catch (err) {
        // Roll back only this date. Preserve any other
        // completion updates that happened in the meantime.
        updateCompletedDates((current) => {
          if (previousDates.includes(dateKey)) {
            return current
          }

          return current.filter((date) => date !== dateKey)
        })

        setError(
          err.message || 'Automatic completion failed.'
        )

        console.error(
          'DAYNIX automatic completion failed:',
          err
        )

        return false
      } finally {
        automaticRequestsRef.current.delete(dateKey)
      }
    })()

    automaticRequestsRef.current.set(dateKey, request)

    return request
  }, [user?.id, trackerId, updateCompletedDates])

  return {
    completedDates,
    loading,
    error,
    toggleDate,
    completeDate,
    refreshCompletions: fetchCompletions
  }
}
