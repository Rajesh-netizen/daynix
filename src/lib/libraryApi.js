import { supabase } from './supabaseClient'

// --- COLLECTIONS ---
export async function getCollections(userId) {
  const { data, error } = await supabase
    .from('collections')
    .select('*, collection_trackers(tracker_id)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function createCollection(userId, name, description, icon) {
  const { data, error } = await supabase
    .from('collections')
    .insert([{ user_id: userId, name, description, icon }])
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteCollection(id) {
  const { error } = await supabase.from('collections').delete().eq('id', id)
  if (error) throw error
}

// --- COLLECTION TRACKERS ---
export async function addTrackerToCollection(collectionId, trackerId) {
  const { error } = await supabase
    .from('collection_trackers')
    .insert([{ collection_id: collectionId, tracker_id: trackerId }])
  if (error) throw error
}

export async function removeTrackerFromCollection(collectionId, trackerId) {
  const { error } = await supabase
    .from('collection_trackers')
    .delete()
    .match({ collection_id: collectionId, tracker_id: trackerId })
  if (error) throw error
}