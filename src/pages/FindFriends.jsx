
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  Users,
  UserPlus,
  Check,
  Loader2,
  ArrowLeft,
  RefreshCw,
  AlertCircle,
  UserRound,
} from 'lucide-react'

import useAuth from '../hooks/useAuth'
import { supabase } from '../lib/supabaseClient'
import {
  searchUsers,
  getSuggestedUsers,
} from '../lib/friendsApi'

export default function FindFriends() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [query, setQuery] = useState('')
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)
  const [sendingId, setSendingId] = useState(null)
  const [sentIds, setSentIds] = useState([])
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadSuggestions = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const data = await getSuggestedUsers(10)
      setUsers(data || [])
    } catch (err) {
      console.error('Could not load suggested users:', err)
      setError(err.message || 'Could not load suggested users.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadSuggestions()
  }, [loadSuggestions])

  const handleSearch = async (value) => {
    setQuery(value)
    setNotice('')
    setError('')

    if (!value.trim()) {
      setSearching(false)
      loadSuggestions()
      return
    }

    if (value.trim().length < 2 &&
        !/^[0-9a-f-]{36}$/i.test(value.trim())) {
      setUsers([])
      setSearching(false)
      return
    }

    setSearching(true)

    try {
      const results = await searchUsers(value)
      setUsers(results || [])
    } catch (err) {
      console.error('Search failed:', err)
      setError(err.message || 'Search failed.')
      setUsers([])
    } finally {
      setSearching(false)
    }
  }

  const handleSendRequest = async (targetUser) => {
    if (!user || sendingId) return

    setSendingId(targetUser.user_id)
    setError('')
    setNotice('')

    try {
      // Check both directions to prevent duplicate requests.
      const { data: existing, error: checkError } = await supabase
        .from('friendships')
        .select('id, requester_id, addressee_id, status')
        .or(
          `and(requester_id.eq.${user.id},addressee_id.eq.${targetUser.user_id}),and(requester_id.eq.${targetUser.user_id},addressee_id.eq.${user.id})`
        )
        .maybeSingle()

      if (checkError) throw checkError

      if (existing) {
        if (existing.status === 'accepted') {
          setNotice('You are already friends.')
        } else if (existing.status === 'pending') {
          setNotice(
            existing.requester_id === user.id
              ? 'Friend request already sent.'
              : 'This user has already sent you a request. Check Friend Requests.'
          )
        } else {
          setNotice('A previous request exists. Please resolve it before sending another.')
        }
        return
      }

      const { error: insertError } = await supabase
        .from('friendships')
        .insert({
          requester_id: user.id,
          addressee_id: targetUser.user_id,
          status: 'pending',
        })

      if (insertError) throw insertError

      setSentIds((previous) => [...previous, targetUser.user_id])
      setNotice(`Friend request sent to ${targetUser.username}.`)
    } catch (err) {
      console.error('Friend request failed:', err)
      setError(err.message || 'Could not send friend request.')
    } finally {
      setSendingId(null)
    }
  }

  const getInitial = (name) => name?.charAt(0)?.toUpperCase() || '?'

  return (
    <div className="min-h-screen bg-[#0a0104] text-white px-4 sm:px-6 lg:px-8 py-6 pb-32">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between gap-3 mb-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/dashboard')}
              className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 transition"
              aria-label="Back to dashboard"
            >
              <ArrowLeft size={19} />
            </button>

            <div>
              <h1 className="text-xl sm:text-2xl font-bold">
                Find Friends
              </h1>
              <p className="text-xs sm:text-sm text-white/40 mt-1">
                Connect with people on DAYNIX
              </p>
            </div>
          </div>

          <button
            onClick={loadSuggestions}
            disabled={loading}
            className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/5 border border-white/10 text-white/60 hover:text-white transition"
            aria-label="Refresh suggestions"
          >
            <RefreshCw
              size={17}
              className={loading ? 'animate-spin' : ''}
            />
          </button>
        </div>

        {/* Search */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-4 sm:p-5 mb-7">
          <h2 className="font-semibold text-base mb-1">
            Search for people
          </h2>
          <p className="text-xs text-white/40 mb-4">
            Search using a username or a user's unique UUID.
          </p>

          <div className="relative">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
            />

            <input
              type="text"
              value={query}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Enter username or user UID..."
              className="w-full h-12 pl-11 pr-4 rounded-xl bg-black/30 border border-white/10 text-white placeholder:text-white/30 outline-none focus:border-[#ff5c7c]/60 focus:ring-2 focus:ring-[#ff5c7c]/10 transition"
            />

            {searching && (
              <Loader2
                size={18}
                className="absolute right-4 top-1/2 -translate-y-1/2 animate-spin text-[#ff8ca5]"
              />
            )}
          </div>
        </div>

        {/* Messages */}
        {error && (
          <div className="flex items-start gap-3 p-4 mb-5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm">
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        {notice && (
          <div className="flex items-start gap-3 p-4 mb-5 rounded-xl bg-[#ff5c7c]/10 border border-[#ff5c7c]/20 text-[#ffb0c0] text-sm">
            <Check size={18} className="shrink-0 mt-0.5" />
            <p>{notice}</p>
          </div>
        )}

        {/* User list heading */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-semibold text-lg">
              {query.trim() ? 'Search Results' : 'People You May Know'}
            </h2>
            <p className="text-xs text-white/40 mt-1">
              {query.trim()
                ? 'Matching DAYNIX users'
                : 'Discover new people and connect'}
            </p>
          </div>

          <div className="text-xs text-white/40">
            {users.length} {users.length === 1 ? 'person' : 'people'}
          </div>
        </div>

        {/* Loading */}
        {loading && !query.trim() && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-28 rounded-2xl bg-white/[0.04] border border-white/5 animate-pulse"
              />
            ))}
          </div>
        )}

        {/* User cards */}
        {!loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {users.map((person) => {
              const sent = sentIds.includes(person.user_id)
              const isSending = sendingId === person.user_id

              return (
                <div
                  key={person.user_id}
                  className="flex items-center gap-3 p-4 rounded-2xl bg-white/[0.035] border border-white/10 hover:border-[#ff5c7c]/30 transition-all"
                >
                  {/* Avatar */}
                  <div className="w-12 h-12 shrink-0 rounded-full overflow-hidden bg-[#ff5c7c]/15 border border-[#ff5c7c]/20 flex items-center justify-center">
                    {person.avatar_url ? (
                      <img
                        src={person.avatar_url}
                        alt={person.username}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-lg font-bold text-[#ff8ca5]">
                        {getInitial(person.username)}
                      </span>
                    )}
                  </div>

                  {/* User details */}
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm truncate">
                      {person.username || 'DAYNIX User'}
                    </p>

                    <div className="flex items-center gap-2 mt-1 text-[11px] text-white/40">
                      <span>Level {person.level || 1}</span>
                      <span>·</span>
                      <span>{person.xp_total || 0} XP</span>
                    </div>

                    <p className="text-[10px] text-white/30 mt-1">
                      {person.trophy_count || 0} trophies
                    </p>
                  </div>

                  {/* Add friend */}
                  <button
                    onClick={() => handleSendRequest(person)}
                    disabled={sent || isSending || !!sendingId}
                    className={`shrink-0 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                      sent
                        ? 'bg-white/5 text-white/40 border border-white/10'
                        : 'bg-[#ff5c7c] text-white hover:bg-[#ff7795] disabled:opacity-50'
                    }`}
                  >
                    {isSending ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : sent ? (
                      <Check size={15} />
                    ) : (
                      <UserPlus size={15} />
                    )}
                    <span>{sent ? 'Sent' : 'Add'}</span>
                  </button>
                </div>
              )
            })}
          </div>
        )}

        {/* Empty state */}
        {!loading && !searching && users.length === 0 && (
          <div className="text-center py-16 px-5 rounded-2xl border border-white/10 bg-white/[0.025]">
            <div className="w-14 h-14 rounded-2xl mx-auto mb-4 bg-[#ff5c7c]/10 flex items-center justify-center">
              {query.trim() ? (
                <Search size={24} className="text-[#ff8ca5]" />
              ) : (
                <Users size={24} className="text-[#ff8ca5]" />
              )}
            </div>

            <h3 className="font-semibold text-white/90">
              {query.trim()
                ? 'No users found'
                : 'No suggestions available'}
            </h3>

            <p className="text-sm text-white/40 mt-2 max-w-sm mx-auto">
              {query.trim()
                ? 'Try another username or check the UUID.'
                : 'There are no suggested users to show right now. Try searching for someone.'}
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 text-center text-xs text-white/25">
          <UserRound size={14} className="inline mr-1" />
          Build your DAYNIX community.
        </div>
      </div>
    </div>
  )
}
