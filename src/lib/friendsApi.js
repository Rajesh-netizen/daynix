
import { supabase } from './supabaseClient'

function isUUID(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
}

async function ensureAuthenticated() {
  const {
    data: { user },
    error
  } = await supabase.auth.getUser()

  if (error) throw error

  if (!user) {
    throw new Error('Please log in to use Find Friends.')
  }

  return user
}

export async function searchUsers(query) {
  const value = query?.trim()

  if (!value || (value.length < 2 && !isUUID(value))) {
    return []
  }

  await ensureAuthenticated()

  const { data, error } = await supabase.rpc(
    'daynix_search_users',
    { p_query: value }
  )

  if (error) throw error

  return data || []
}

export async function getSuggestedUsers(limit = 10) {
  await ensureAuthenticated()

  const { data, error } = await supabase.rpc(
    'daynix_suggest_users',
    { p_limit: limit }
  )

  if (error) throw error

  return data || []
}
