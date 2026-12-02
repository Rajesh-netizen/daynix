
import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  Users,
  UserPlus,
  Check,
  Clock,
  ArrowLeft,
  RefreshCw,
  AlertCircle,
  UserRound,
  Trophy,
  Zap,
  Medal,
  Loader2,
  LockKeyhole
} from 'lucide-react'

import useAuth from '../hooks/useAuth'
import { supabase } from '../lib/supabaseClient'
import {
  searchUsers,
  getSuggestedUsers
} from '../lib/friendsApi'

// ==========================================
// HELPERS
// ==========================================

function getInitial(name) {
  return name?.trim()?.charAt(0)?.toUpperCase() || '?'
}

function formatNumber(value) {
  if (value === null || value === undefined) return null

  const number = Number(value)

  if (!Number.isFinite(number)) return null

  return number.toLocaleString()
}

// ==========================================
// AVATAR
// ==========================================

function PlayerAvatar({ person, size = 'normal' }) {
  const [imageFailed, setImageFailed] = useState(false)

  const avatarSize =
    size === 'large'
      ? 'h-16 w-16 text-2xl'
      : 'h-14 w-14 text-xl'

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full border-2 border-[#ff5c7c]/40 bg-gradient-to-br from-[#ff5c7c] to-[#70263f] shadow-[0_0_18px_rgba(255,92,124,0.12)] ${avatarSize}`}
    >
      {person.avatar_url && !imageFailed ? (
        <img
          src={person.avatar_url}
          alt={`${person.username || 'Player'}'s avatar`}
          className="h-full w-full object-cover"
          loading="lazy"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center font-black text-white">
          {getInitial(person.username || person.profile_name)}
        </div>
      )}
    </div>
  )
}

// ==========================================
// PLAYER STATISTICS
// ==========================================

function PlayerStats({ person }) {
  const xp = formatNumber(person.xp_total)
  const level = formatNumber(person.level)
  const trophies = formatNumber(person.trophy_count)

  const hasStats =
    xp !== null ||
    level !== null ||
    trophies !== null

  if (!hasStats) {
    return (
      <div className="mt-3 flex items-center gap-1.5 text-[11px] text-[#765565]">
        <LockKeyhole size={12} />
        Statistics are private
      </div>
    )
  }

  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
      {level !== null && (
        <div className="flex items-center gap-1.5 text-xs text-[#c5aab6]">
          <Medal size={13} className="text-[#ff8ca5]" />
          <span>
            Level <strong className="text-white">{level}</strong>
          </span>
        </div>
      )}

      {xp !== null && (
        <div className="flex items-center gap-1.5 text-xs text-[#c5aab6]">
          <Zap size={13} className="text-[#ff8ca5]" />
          <span>
            <strong className="text-white">{xp}</strong> XP
          </span>
        </div>
      )}

      {trophies !== null && (
        <div className="flex items-center gap-1.5 text-xs text-[#c5aab6]">
          <Trophy size={13} className="text-[#ff8ca5]" />
          <span>
            <strong className="text-white">{trophies}</strong> trophies
          </span>
        </div>
      )}
    </div>
  )
}

// ==========================================
// FRIENDSHIP BUTTON
// ==========================================

function FriendshipButton({
  person,
  relationship,
  sending,
  onSend,
  onOpenRequests
}) {
  if (relationship?.status === 'accepted') {
    return (
      <button
        type="button"
        disabled
        className="inline-flex min-w-[112px] items-center justify-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.08] px-3 py-2.5 text-xs font-semibold text-emerald-300"
      >
        <Check size={14} />
        Friends
      </button>
    )
  }

  if (
    relationship?.status === 'pending' &&
    relationship.isOutgoing
  ) {
    return (
      <button
        type="button"
        disabled
        className="inline-flex min-w-[112px] items-center justify-center gap-2 rounded-xl border border-[#ff5c7c]/20 bg-[#ff5c7c]/[0.08] px-3 py-2.5 text-xs font-semibold text-[#ff8ca5]"
      >
        <Clock size={14} />
        Request Sent
      </button>
    )
  }

  if (
    relationship?.status === 'pending' &&
    !relationship.isOutgoing
  ) {
    return (
      <button
        type="button"
        onClick={onOpenRequests}
        className="inline-flex min-w-[112px] items-center justify-center gap-2 rounded-xl border border-[#ff5c7c]/30 bg-[#ff5c7c]/10 px-3 py-2.5 text-xs font-semibold text-[#ff8ca5] transition hover:bg-[#ff5c7c]/20"
      >
        <Clock size={14} />
        Respond
      </button>
    )
  }

  if (relationship?.status === 'rejected') {
    return (
      <button
        type="button"
        disabled
        className="inline-flex min-w-[112px] items-center justify-center gap-2 rounded-xl border border-[#39202d] bg-[#160b12] px-3 py-2.5 text-xs font-semibold text-[#765565]"
      >
        Unavailable
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={() => onSend(person)}
      disabled={sending}
      className="inline-flex min-w-[112px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#ff5c7c] to-[#e84368] px-3 py-2.5 text-xs font-bold text-white shadow-[0_5px_18px_rgba(255,92,124,0.16)] transition hover:-translate-y-0.5 hover:shadow-[0_7px_22px_rgba(255,92,124,0.25)] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {sending ? (
        <>
          <Loader2 size={14} className="animate-spin" />
          Sending
        </>
      ) : (
        <>
          <UserPlus size={14} />
          Add Friend
        </>
      )}
    </button>
  )
}

// ==========================================
// PLAYER CARD
// ==========================================

function PlayerCard({
  person,
  relationship,
  sending,
  onSend,
  onOpenProfile,
  onOpenRequests
}) {
  return (
    <article className="group relative min-w-0 overflow-hidden rounded-2xl border border-[#39202d] bg-gradient-to-br from-[#160b12] to-[#0e080e] p-4 transition-all duration-300 hover:-translate-y-1 hover:border-[#ff5c7c]/35 hover:shadow-[0_12px_35px_rgba(0,0,0,0.2)] sm:p-5">
      <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-[#ff5c7c]/[0.06] blur-3xl transition group-hover:bg-[#ff5c7c]/[0.12]" />

      <div className="relative flex min-w-0 items-start gap-3">
        {/* CLICKABLE AVATAR */}
        <button
          type="button"
          onClick={() => onOpenProfile(person.user_id)}
          aria-label={`Open ${person.username || 'player'} profile`}
          className="shrink-0 rounded-full transition hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[#ff5c7c]/60"
        >
          <PlayerAvatar person={person} />
        </button>

        <div className="min-w-0 flex-1">
          {/* CLICKABLE IDENTITY */}
          <button
            type="button"
            onClick={() => onOpenProfile(person.user_id)}
            className="block max-w-full text-left focus:outline-none"
          >
            <h3 className="truncate text-base font-bold text-white transition group-hover:text-[#ff8ca5]">
              {person.username || 'DAYNIX Player'}
            </h3>

            <p className="mt-0.5 truncate text-xs text-[#a58c98]">
              {person.profile_name || 'Profile name unavailable'}
            </p>
          </button>

          <PlayerStats person={person} />
        </div>
      </div>

      <div className="relative mt-5 flex items-center justify-between gap-3 border-t border-white/[0.06] pt-3">
        <button
          type="button"
          onClick={() => onOpenProfile(person.user_id)}
          className="text-xs font-semibold text-[#a58c98] transition hover:text-[#ff8ca5]"
        >
          View profile
          <span className="ml-1">→</span>
        </button>

        <FriendshipButton
          person={person}
          relationship={relationship}
          sending={sending}
          onSend={onSend}
          onOpenRequests={onOpenRequests}
        />
      </div>
    </article>
  )
}

// ==========================================
// MAIN PAGE
// ==========================================

export default function FindFriends() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [searchQuery, setSearchQuery] = useState('')
  const [players, setPlayers] = useState([])
  const [relationships, setRelationships] = useState({})
  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [sendingId, setSendingId] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const isSearching = searchQuery.trim().length >= 2

  // ========================================
  // LOAD FRIENDSHIPS
  // ========================================

  const loadRelationships = useCallback(async (people) => {
    if (!user?.id || !people?.length) {
      setRelationships({})
      return
    }

    try {
      const { data, error: relationshipError } = await supabase
        .from('friendships')
        .select('requester_id, addressee_id, status')
        .or(
          `requester_id.eq.${user.id},addressee_id.eq.${user.id}`
        )

      if (relationshipError) throw relationshipError

      const nextRelationships = {}

      for (const person of people) {
        const match = (data || []).find((item) => {
          return (
            item.requester_id === person.user_id ||
            item.addressee_id === person.user_id
          )
        })

        if (!match) continue

        nextRelationships[person.user_id] = {
          status: match.status,
          isOutgoing: match.requester_id === user.id
        }
      }

      setRelationships(nextRelationships)
    } catch (err) {
      console.error('Could not load friendship status:', err)
    }
  }, [user?.id])

  // ========================================
  // LOAD SUGGESTIONS
  // ========================================

  const loadSuggestions = useCallback(async (showRefresh = false) => {
    if (!user?.id) {
      setLoading(false)
      return
    }

    if (showRefresh) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }

    setError('')
    setNotice('')

    try {
      const results = await getSuggestedUsers(12)

      const filtered = (results || []).filter(
        (person) => person.user_id !== user.id
      )

      setPlayers(filtered)
      await loadRelationships(filtered)
    } catch (err) {
      console.error('Could not load suggested players:', err)
      setError(err.message || 'Could not load suggested players.')
      setPlayers([])
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [user?.id, loadRelationships])

  // ========================================
  // INITIAL LOAD
  // ========================================

  useEffect(() => {
    loadSuggestions()
  }, [loadSuggestions])

  // ========================================
  // SEARCH PLAYERS
  // ========================================

  useEffect(() => {
    const value = searchQuery.trim()

    if (value.length < 2) {
      setSearching(false)
      setError('')
      return
    }

    let active = true

    const timer = setTimeout(async () => {
      setSearching(true)
      setError('')
      setNotice('')

      try {
        const results = await searchUsers(value)

        if (!active) return

        const filtered = (results || []).filter(
          (person) => person.user_id !== user?.id
        )

        setPlayers(filtered)
        await loadRelationships(filtered)
      } catch (err) {
        if (!active) return

        console.error('Player search failed:', err)
        setError(err.message || 'Could not search players.')
        setPlayers([])
      } finally {
        if (active) setSearching(false)
      }
    }, 350)

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [searchQuery, user?.id, loadRelationships])

  // ========================================
  // SEND FRIEND REQUEST
  // ========================================

  const handleSendRequest = async (person) => {
    if (!user?.id || !person?.user_id || sendingId) return

    const existing = relationships[person.user_id]

    if (
      existing?.status === 'accepted' ||
      existing?.status === 'pending'
    ) {
      return
    }

    setSendingId(person.user_id)
    setError('')
    setNotice('')

    try {
      // Check again before inserting to avoid duplicate requests.
      const { data: existingRows, error: checkError } = await supabase
        .from('friendships')
        .select('requester_id, addressee_id, status')
        .or(
          `and(requester_id.eq.${user.id},addressee_id.eq.${person.user_id}),and(requester_id.eq.${person.user_id},addressee_id.eq.${user.id})`
        )

      if (checkError) throw checkError

      const existingRelationship = existingRows?.find(
        (item) =>
          item.status === 'pending' ||
          item.status === 'accepted'
      )

      if (existingRelationship) {
        setRelationships((prev) => ({
          ...prev,
          [person.user_id]: {
            status: existingRelationship.status,
            isOutgoing: existingRelationship.requester_id === user.id
          }
        }))

        if (existingRelationship.status === 'accepted') {
          setNotice('You are already friends with this player.')
        } else {
          setNotice('A friend request already exists.')
        }

        return
      }

      const { error: insertError } = await supabase
        .from('friendships')
        .insert({
          requester_id: user.id,
          addressee_id: person.user_id,
          status: 'pending'
        })

      if (insertError) throw insertError

      setRelationships((prev) => ({
        ...prev,
        [person.user_id]: {
          status: 'pending',
          isOutgoing: true
        }
      }))

      setNotice(`Friend request sent to ${person.username || 'player'}.`)
    } catch (err) {
      console.error('Friend request failed:', err)

      if (err.code === '23505') {
        setError('A friend request already exists.')
      } else {
        setError(err.message || 'Could not send friend request.')
      }
    } finally {
      setSendingId(null)
    }
  }

  // ========================================
  // NAVIGATION
  // ========================================

  const openProfile = (userId) => {
    if (!userId) return
    navigate(`/user/${userId}`)
  }

  const openFriendRequests = () => {
    navigate('/friend-requests')
  }

  // ========================================
  // SEARCH CLEAR
  // ========================================

  const clearSearch = () => {
    setSearchQuery('')
    setError('')
    setNotice('')
    loadSuggestions()
  }

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="mx-auto min-h-screen w-full max-w-6xl px-4 pb-32 pt-5 md:px-8 md:pb-12 md:pt-8">

      {/* HEADER */}
      <div className="mb-7 flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#39202d] bg-[#160b12] text-[#c5aab6] transition hover:border-[#ff5c7c]/40 hover:text-[#ff8ca5]"
          >
            <ArrowLeft size={18} />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#ff5c7c]">
              <Users size={13} />
              DAYNIX COMMUNITY
            </div>

            <h1 className="mt-1 truncate text-2xl font-display font-bold text-white md:text-3xl">
              Find Friends
            </h1>

            <p className="mt-1 text-xs text-[#a58c98]">
              Find players and grow together.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (isSearching) {
              clearSearch()
            } else {
              loadSuggestions(true)
            }
          }}
          disabled={refreshing}
          aria-label={isSearching ? 'Clear search' : 'Refresh suggestions'}
          title={isSearching ? 'Clear search' : 'Refresh suggestions'}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#39202d] bg-[#160b12] text-[#c5aab6] transition hover:border-[#ff5c7c]/40 hover:text-[#ff8ca5] disabled:opacity-50"
        >
          {refreshing ? (
            <Loader2 size={17} className="animate-spin" />
          ) : isSearching ? (
            <RefreshCw size={17} />
          ) : (
            <RefreshCw size={17} />
          )}
        </button>
      </div>

      {/* SEARCH */}
      <section className="mb-7">
        <div className="relative">
          <Search
            size={18}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#765565]"
          />

          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search by Profile Name or Username..."
            maxLength={80}
            className="h-14 w-full rounded-2xl border border-[#39202d] bg-[#10070e] pl-12 pr-12 text-sm text-white outline-none transition placeholder:text-[#765565] focus:border-[#ff5c7c]/50 focus:ring-2 focus:ring-[#ff5c7c]/10"
          />

          {searchQuery && (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#a58c98] transition hover:text-white"
            >
              Clear
            </button>
          )}
        </div>

        <p className="mt-2 px-1 text-[11px] text-[#765565]">
          Search using a person's simple Profile Name or their customizable Username.
        </p>
      </section>

      {/* NOTICES */}
      {error && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-[#ff5c7c]/20 bg-[#ff5c7c]/[0.07] p-4 text-sm text-[#ff9eae]">
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          <p className="min-w-0 break-words">{error}</p>
        </div>
      )}

      {notice && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-[#ff8ca5]/20 bg-[#ff8ca5]/[0.06] p-4 text-sm text-[#ffb0bf]">
          <Check size={17} className="mt-0.5 shrink-0" />
          <p className="min-w-0 break-words">{notice}</p>
        </div>
      )}

      {/* SECTION TITLE */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">
            {isSearching ? 'Search results' : 'Suggested players'}
          </h2>

          <p className="mt-1 text-xs text-[#a58c98]">
            {isSearching
              ? 'Players matching your search.'
              : 'Discover people in the DAYNIX community.'}
          </p>
        </div>

        {!loading && !searching && (
          <span className="rounded-full border border-[#39202d] bg-[#160b12] px-3 py-1 text-[10px] font-semibold text-[#a58c98]">
            {players.length} {players.length === 1 ? 'player' : 'players'}
          </span>
        )}
      </div>

      {/* LOADING */}
      {(loading || searching) && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse rounded-2xl border border-[#39202d] bg-[#10070e] p-5"
            >
              <div className="flex items-center gap-3">
                <div className="h-14 w-14 rounded-full bg-[#28131e]" />

                <div className="flex-1 space-y-2">
                  <div className="h-3 w-32 rounded bg-[#28131e]" />
                  <div className="h-3 w-24 rounded bg-[#28131e]" />
                </div>
              </div>

              <div className="mt-5 h-8 rounded bg-[#28131e]" />
            </div>
          ))}
        </div>
      )}

      {/* PLAYER GRID */}
      {!loading && !searching && players.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {players.map((person) => (
            <PlayerCard
              key={person.user_id}
              person={person}
              relationship={relationships[person.user_id]}
              sending={sendingId === person.user_id}
              onSend={handleSendRequest}
              onOpenProfile={openProfile}
              onOpenRequests={openFriendRequests}
            />
          ))}
        </div>
      )}

      {/* EMPTY SEARCH */}
      {!loading && !searching && players.length === 0 && !error && (
        <div className="rounded-3xl border border-[#39202d] bg-gradient-to-br from-[#160b12] to-[#0e080e] px-6 py-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#ff5c7c]/20 bg-[#ff5c7c]/[0.08]">
            {isSearching ? (
              <Search size={27} className="text-[#ff8ca5]" />
            ) : (
              <UserRound size={27} className="text-[#ff8ca5]" />
            )}
          </div>

          <h3 className="mt-5 text-lg font-bold text-white">
            {isSearching
              ? 'No players found'
              : 'No suggestions available'}
          </h3>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#a58c98]">
            {isSearching
              ? 'Try another Profile Name or Username. Check the spelling and search again.'
              : 'There are no new player suggestions right now. Try searching for someone by name.'}
          </p>

          {isSearching && (
            <button
              type="button"
              onClick={clearSearch}
              className="mt-6 rounded-xl border border-[#ff5c7c]/30 bg-[#ff5c7c]/10 px-5 py-2.5 text-xs font-bold text-[#ff8ca5] transition hover:bg-[#ff5c7c]/20"
            >
              Clear search
            </button>
          )}
        </div>
      )}

      {/* FOOTER NOTE */}
      <div className="mt-8 flex items-start gap-3 rounded-2xl border border-[#39202d] bg-[#10070e]/70 p-4">
        <LockKeyhole size={16} className="mt-0.5 shrink-0 text-[#ff8ca5]" />

        <p className="text-[11px] leading-relaxed text-[#765565]">
          Player statistics follow each person's privacy settings. Private statistics stay hidden from people who are not allowed to view them.
        </p>
      </div>
    </div>
  )
}
