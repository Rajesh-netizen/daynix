import { useState, useEffect, useCallback } from 'react'
import { getTrackers, createTracker, deleteTracker, updateTracker, toggleArchiveTracker } from '../lib/api'
import useAuth from './useAuth'

export function useTrackers() {
  const { user } = useAuth()
  const [trackers, setTrackers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchTrackers = useCallback(async () => {
    if (!user) return
    try {
      setLoading(true)
      const data = await getTrackers(user.id)
      setTrackers(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    fetchTrackers()
  }, [fetchTrackers])

  const addTracker = async (title, description) => {
    try {
      const newTracker = await createTracker(user.id, title, description)
      setTrackers((prev) => [...prev, newTracker])
      return newTracker
    } catch (err) {
      throw new Error(err.message)
    }
  }

  const editTracker = async (id, title, description) => {
    try {
      const updated = await updateTracker(id, title, description)
      setTrackers((prev) => prev.map((t) => (t.id === id ? updated : t)))
      return updated
    } catch (err) {
      throw new Error(err.message)
    }
  }

  const removeTracker = async (id) => {
    try {
      await deleteTracker(id)
      setTrackers((prev) => prev.filter((t) => t.id !== id))
    } catch (err) {
      throw new Error(err.message)
    }
  }

  const archiveTracker = async (id, isArchived) => {
    try {
      await toggleArchiveTracker(id, isArchived)
      // Update local state to reflect archive status
      setTrackers((prev) => prev.map(t => 
        t.id === id ? { ...t, archived_at: isArchived ? new Date().toISOString() : null } : t
      ))
    } catch (err) {
      throw new Error(err.message)
    }
  }

  return { 
    trackers, 
    loading, 
    error, 
    addTracker, 
    editTracker, 
    removeTracker, 
    archiveTracker,
    refresh: fetchTrackers 
  }
}