import { supabase } from './supabaseClient'

// --- TRACKERS ---
export async function getTrackers(userId) {
  const { data, error } = await supabase
    .from('trackers')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })
  if (error) throw error
  return data
}

export async function createTracker(userId, title, description) {
  const { data, error } = await supabase
    .from('trackers')
    .insert([{ user_id: userId, title, description }])
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateTracker(trackerId, title, description) {
  const { data, error } = await supabase
    .from('trackers')
    .update({ title, description })
    .eq('id', trackerId)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteTracker(trackerId) {
  const { error } = await supabase
    .from('trackers')
    .delete()
    .eq('id', trackerId)
  if (error) throw error
}

// --- COMPLETIONS ---
export async function getCompletions(trackerId) {
  const { data, error } = await supabase
    .from('completions')
    .select('completion_date')
    .eq('tracker_id', trackerId)
  if (error) throw error
  return data.map((c) => c.completion_date)
}

export async function toggleCompletion(userId, trackerId, dateKey, isCurrentlyCompleted) {
  if (isCurrentlyCompleted) {
    // Unmark
    const { error } = await supabase
      .from('completions')
      .delete()
      .match({ tracker_id: trackerId, completion_date: dateKey })
    if (error) throw error
  } else {
    // Mark
    const { error } = await supabase
      .from('completions')
      .insert([{ user_id: userId, tracker_id: trackerId, completion_date: dateKey }])
    if (error) throw error
  }
}

// --- ARCHIVE ---
export async function toggleArchiveTracker(trackerId, isArchived) {
  const { error } = await supabase
    .from('trackers')
    .update({ archived_at: isArchived ? new Date().toISOString() : null })
    .eq('id', trackerId)
  if (error) throw error
}