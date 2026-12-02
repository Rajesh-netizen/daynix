
import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Award,
  Check,
  Clock3,
  Crown,
  LoaderCircle,
  ShieldCheck,
  Trophy,
  UserPlus,
  Users,
  Zap,
  AlertCircle
} from 'lucide-react'

import { supabase } from '../lib/supabaseClient'
import useAuth from '../hooks/useAuth'

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl border border-[#ff5c7c]/15 bg-[#10070e]/80 p-3 sm:p-4">
      <div className="flex items-center gap-2 text-[#ff8ca5]">
        <Icon size={17} />
        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#a58c98]">
          {label}
        </span>
      </div>
      <p className="mt-2 text-xl font-black text-white sm:text-2xl">
        {Number(value || 0).toLocaleString()}
      </p>
    </div>
  )
}

export default function PublicPlayerProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [profile, setProfile] = useState(null)
  const [trophies, setTrophies] = useState([])
  const [friendship, setFriendship] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const isOwnProfile = user?.id === id

  const loadProfile = useCallback(async () => {
    if (!user?.id || !id) return

    setLoading(true)
    setError('')

    try {
      const { data: profileData, error: profileError } =
        await supabase.rpc('get_player_profile', {
          target_user_id: id
        })

      if (profileError) throw profileError

      const player = Array.isArray(profileData)
        ? profileData[0]
        : profileData

      if (!player) {
        setProfile(null)
        setTrophies([])
        setFriendship(null)
        return
      }

      setProfile(player)

      if (player.stats_visible) {
        const { data: trophyData, error: trophyError } =
          await supabase.rpc('get_player_profile_trophies', {
            target_user_id: id
          })

        if (trophyError) throw trophyError
        setTrophies(trophyData || [])
      } else {
        setTrophies([])
      }

      if (!isOwnProfile) {
        const { data: relation, error: relationError } = await supabase
          .from('friendships')
          .select('id, requester_id, addressee_id, status')
          .or(
            `and(requester_id.eq.${user.id},addressee_id.eq.${id}),and(requester_id.eq.${id},addressee_id.eq.${user.id})`
          )
          .maybeSingle()

        if (relationError) throw relationError
        setFriendship(relation || null)
      } else {
        setFriendship(null)
      }
    } catch (err) {
      console.error('Public profile loading failed:', err)
      setError(err.message || 'Could not load this profile.')
    } finally {
      setLoading(false)
    }
  }, [user?.id, id, isOwnProfile])

  useEffect(() => {
    loadProfile()
  }, [loadProfile])

  const handleAddFriend = async () => {
    if (!user?.id || !profile?.user_id || sending) return

    setSending(true)
    setError('')
    setNotice('')

    try {
      const { data: existing, error: checkError } = await supabase
        .from('friendships')
        .select('id, requester_id, addressee_id, status')
        .or(
          `and(requester_id.eq.${user.id},addressee_id.eq.${id}),and(requester_id.eq.${id},addressee_id.eq.${user.id})`
        )
        .maybeSingle()

      if (checkError) throw checkError

      if (existing) {
        setFriendship(existing)

        if (existing.status === 'accepted') {
          setNotice('You are already friends.')
        } else if (existing.status === 'pending') {
          setNotice(
            existing.requester_id === user.id
              ? 'Your friend request is already pending.'
              : 'This person has already sent you a request. Check Friend Requests.'
          )
        } else {
          setNotice('A previous request exists. Please resolve it first.')
        }

        return
      }

      const { error: insertError } = await supabase
        .from('friendships')
        .insert({
          requester_id: user.id,
          addressee_id: id,
          status: 'pending'
        })

      if (insertError) throw insertError

      setFriendship({
        requester_id: user.id,
        addressee_id: id,
        status: 'pending'
      })

      setNotice('Friend request sent.')
    } catch (err) {
      console.error('Could not send friend request:', err)
      setError(err.message || 'Could not send friend request.')
    } finally {
      setSending(false)
    }
  }

  const username = profile?.username || 'DAYNIX User'
  const profileName = profile?.profile_name || username
  const initial = username.charAt(0).toUpperCase()

  const getFriendButton = () => {
    if (friendship?.status === 'accepted') {
      return {
        label: 'Friends',
        icon: Check,
        disabled: true
      }
    }

    if (friendship?.status === 'pending') {
      const outgoing = friendship.requester_id === user?.id

      return {
        label: outgoing ? 'Request Sent' : 'Respond in Requests',
        icon: Clock3,
        disabled: true
      }
    }

    return {
      label: 'Add Friend',
      icon: UserPlus,
      disabled: false
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 px-4 py-8">
        <div className="h-8 w-40 animate-pulse rounded-lg bg-white/5" />
        <div className="h-64 animate-pulse rounded-3xl border border-white/5 bg-white/[0.035]" />
        <div className="h-32 animate-pulse rounded-3xl border border-white/5 bg-white/[0.035]" />
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ff5c7c]/10">
          <Users size={25} className="text-[#ff8ca5]" />
        </div>
        <h1 className="mt-5 text-xl font-bold text-white">
          Profile not found
        </h1>
        <p className="mt-2 text-sm text-[#a58c98]">
          This player may no longer be available.
        </p>
        <button
          onClick={() => navigate(-1)}
          className="mt-6 rounded-xl bg-[#ff5c7c] px-5 py-3 text-sm font-semibold text-white"
        >
          Go back
        </button>
      </div>
    )
  }

  const friendButton = getFriendButton()
  const FriendIcon = friendButton.icon

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 pb-28 pt-5 md:px-8 md:pb-12 md:pt-8">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#39202d] bg-[#160b12] text-[#c5aab6] transition hover:text-white"
        >
          <ArrowLeft size={18} />
        </button>

        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#ff5c7c]">
            DAYNIX COMMUNITY
          </p>
          <h1 className="text-xl font-bold text-white">
            Player profile
          </h1>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <section className="relative overflow-hidden rounded-3xl border border-[#ff5c7c]/20 bg-[#10070e] shadow-[0_20px_70px_rgba(0,0,0,0.3)]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,92,124,0.15),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(140,41,72,0.13),transparent_55%)]" />

        <div className="relative p-5 sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="mx-auto h-24 w-24 shrink-0 overflow-hidden rounded-full border-[3px] border-[#ff5c7c]/70 bg-gradient-to-br from-[#ff5c7c] to-[#70263f] shadow-[0_0_30px_rgba(255,92,124,0.22)] sm:mx-0 sm:h-28 sm:w-28">
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={`${username}'s avatar`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-4xl font-black text-white">
                  {initial}
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1 text-center sm:text-left">
              <h2 className="break-words text-2xl font-black text-white sm:text-3xl">
                {username}
              </h2>
              <p className="mt-1 truncate text-sm text-[#a58c98]">
                {profileName}
              </p>

              <div className="mt-3 flex items-center justify-center gap-2 text-[10px] font-semibold text-[#ff8ca5] sm:justify-start">
                <ShieldCheck size={13} />
                DAYNIX PLAYER
              </div>

              {!isOwnProfile && (
                <button
                  type="button"
                  onClick={handleAddFriend}
                  disabled={friendButton.disabled || sending}
                  className={`mt-4 inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition disabled:cursor-not-allowed ${
                    friendship?.status === 'accepted'
                      ? 'border border-[#ff5c7c]/25 bg-[#ff5c7c]/10 text-[#ff8ca5]'
                      : friendship?.status === 'pending'
                        ? 'border border-white/10 bg-white/5 text-white/60'
                        : 'bg-[#ff5c7c] text-white hover:bg-[#ff7795]'
                  }`}
                >
                  {sending ? (
                    <LoaderCircle size={15} className="animate-spin" />
                  ) : (
                    <FriendIcon size={15} />
                  )}
                  {sending ? 'Sending...' : friendButton.label}
                </button>
              )}
            </div>

            {profile.stats_visible && (
              <div className="grid grid-cols-3 gap-2 sm:w-[48%]">
                <StatCard
                  icon={Users}
                  label="Friends"
                  value={profile.friend_count}
                />
                <StatCard
                  icon={Trophy}
                  label="Trophies"
                  value={profile.trophy_count}
                />
                <StatCard
                  icon={Crown}
                  label="Level"
                  value={profile.level}
                />
              </div>
            )}
          </div>

          {notice && (
            <p className="mt-4 rounded-xl border border-[#ff5c7c]/20 bg-[#ff5c7c]/10 px-3 py-2 text-xs text-[#ffb0c0]">
              {notice}
            </p>
          )}

          {!profile.stats_visible && (
            <div className="mt-5 flex items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-xs text-[#a58c98]">
              <ShieldCheck size={15} className="shrink-0 text-[#ff8ca5]" />
              This player shares their statistics with friends only.
            </div>
          )}
        </div>
      </section>

      {profile.stats_visible && (
        <>
          <section>
            <div className="mb-4 flex items-center gap-2">
              <Zap size={18} className="text-[#ff8ca5]" />
              <h2 className="text-lg font-bold text-white">
                Player statistics
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <StatCard
                icon={Zap}
                label="Total XP"
                value={profile.xp_total}
              />
              <StatCard
                icon={Crown}
                label="Level"
                value={profile.level}
              />
              <StatCard
                icon={Trophy}
                label="Trophies"
                value={profile.trophy_count}
              />
            </div>
          </section>

          <section className="overflow-hidden rounded-3xl border border-[#39202d] bg-[#0e080e]">
            <div className="flex items-center justify-between border-b border-[#39202d] p-5">
              <div>
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff5c7c]">
                  <Award size={14} />
                  Hall of achievements
                </div>
                <h2 className="mt-2 text-lg font-bold text-white">
                  Trophy collection
                </h2>
              </div>
              <Trophy size={23} className="text-[#ff8ca5]" />
            </div>

            {trophies.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
                {trophies.map((trophy, index) => (
                  <div
                    key={`${trophy.trophy_key}-${index}`}
                    className="flex items-start gap-3 rounded-2xl border border-[#ff5c7c]/20 bg-gradient-to-br from-[#ff5c7c]/10 to-[#10070e] p-4"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#ff5c7c]/25 bg-[#ff5c7c]/10">
                      <Trophy size={23} className="text-[#ff8ca5]" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-white">
                        {trophy.name || 'Achievement'}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#a58c98]">
                        {trophy.description || 'A DAYNIX achievement.'}
                      </p>
                      {trophy.earned_date && (
                        <p className="mt-2 text-[10px] text-[#765565]">
                          Earned {new Date(`${trophy.earned_date}T00:00:00`).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-5 py-12 text-center">
                <Award size={27} className="mx-auto text-[#765565]" />
                <p className="mt-3 text-sm text-[#a58c98]">
                  No trophies earned yet.
                </p>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}
