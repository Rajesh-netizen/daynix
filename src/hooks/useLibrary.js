import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabaseClient'
import useAuth from './useAuth'
import { getCollections, createCollection, deleteCollection } from '../lib/libraryApi'

export function useLibrary() {
  const { user } = useAuth()
  const [collections, setCollections] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchCollections = useCallback(async () => {
    if (!user) return
    try {
      setLoading(true)
      const data = await getCollections(user.id)
      setCollections(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    fetchCollections()
  }, [fetchCollections])

  const addCollection = async (name, description, icon) => {
    const newCol = await createCollection(user.id, name, description, icon)
    setCollections((prev) => [newCol, ...prev])
    return newCol
  }

  const removeCollection = async (id) => {
    await deleteCollection(id)
    setCollections((prev) => prev.filter((c) => c.id !== id))
  }

  return { collections, loading, addCollection, removeCollection, refresh: fetchCollections }
}