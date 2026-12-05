
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Trophy,
  Medal,
  Cog,
  Sparkles,
  Camera,
  LoaderCircle,
  Trash2,
  Zap,
  Crown,
  ShieldCheck,
  Flame,
  ArrowUpRight,
  Award,
  UserRound,
  Users,
  Search,
  ChevronRight
} from 'lucide-react'

import { supabase } from '../lib/supabaseClient'
import useAuth from '../hooks/useAuth'
import { useUserStats } from '../hooks/useUserStats'
import { Skeleton } from '../components/ui/Skeleton'
import FriendRequestBadge from '../components/FriendRequestBadge'

const MAX_FILE_SIZE = 2 * 1024 * 1024

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp'
]

const ACHIEVEMENTS = [
  {
    key: 'daily_3',
    name: 'Getting Started',
    description: 'Complete your daily goals for 3 days.',
    icon: Flame,
    color: 'text-orange-400',
    background: 'bg-orange-500/10',
    border: 'border-orange-500/20'
  },
  {
    key: 'daily_5',
    name: 'Consistency Builder',
    description: 'Complete your daily goals for 5 days.',
    icon: Crown,
    color: 'text-amber-400',
    background: 'bg-amber-500/10',
    border: 'border-amber-500/20'
  }
]

function AchievementEmblem({ achievement, earned }) {
  const Icon = achievement.icon

  return (
    <div
      className={`relative flex flex-col items-center justify-center rounded-2xl border p-4 text-center transition-all duration-300 ${
        earned
          ? `${achievement.background} ${achievement.border}`
          : 'border-white/5 bg-white/[0.02] opacity-45 grayscale'
      }`}
    >
      <div
        className={`mb-3 flex h-14 w-14 items-center justify-center rounded-2xl ${
          earned ? achievement.background : 'bg-white/5'
        }`}
      >
        <Icon
          size={27}
          className={earned ? achievement.color : 'text-ink-500'}
        />
      </div>

      <h3 className="text-sm font-semibold text-white">
        {achievement.name}
      </h3>

      <p className="mt-1 text-xs leading-relaxed text-ink-500">
        {achievement.description}
      </p>

      {earned && (
        <div className="mt-3 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
          <ShieldCheck size={12} />
          Earned
        </div>
      )}
    </div>
  )
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="card min-w-0 p-4">
      <div className="flex items-center gap-2">
        <Icon size={17} className={color} />
        <span className="text-xs text-ink-400">{label}</span>
      </div>

      <p className="mt-3 text-2xl font-display font-bold text-white">
        {value ?? 0}
      </p>
    </div>
  )
}

// ==========================================
// FRIENDS SECTION
// ==========================================

function FriendsSection({ friends }) {
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  const filteredFriends = useMemo(() => {
    const query = search.trim().toLowerCase()

    if (!query) return friends

    return friends.filter((friend) => {
      const username = friend.username || ''
      const profileName = friend.profile_name || ''

      return `${username} ${profileName}`
        .toLowerCase()
        .includes(query)
    })
  }, [friends, search])

  return (
    <section className="card overflow-hidden">
      {/* FRIENDS HEADER */}
      <div className="border-b border-white/[0.06] p-4 md:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Users size={18} className="text-primary-400" />

              <h2 className="text-lg font-display font-bold text-white">
                Friends
              </h2>
            </div>

            <p className="mt-1 text-xs text-ink-500">
              {friends.length} accepted {friends.length === 1 ? 'friend' : 'friends'}
            </p>
          </div>

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary-500/20 bg-primary-500/10">
            <Users size={20} className="text-primary-400" />
          </div>
        </div>

        {/* SEARCH */}
        {friends.length > 0 && (
          <div className="relative mt-4">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search friends by name..."
              aria-label="Search friends"
              className="h-11 w-full rounded-xl border border-white/10 bg-black/20 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-ink-500 focus:border-primary-500/50"
            />
          </div>
        )}
      </div>

      {/* FRIENDS LIST */}
      {filteredFriends.length > 0 ? (
        <div className="divide-y divide-white/[0.05]">
          {filteredFriends.map((friend) => {
            const username = friend.username || 'DAYNIX User'
            const profileName = friend.profile_name || username

            return (
              <button
                key={friend.friend_user_id}
                type="button"
                onClick={() => navigate(`/user/${friend.friend_user_id}`)}
                className="flex w-full items-center gap-3 p-4 text-left transition hover:bg-primary-500/[0.05] active:bg-primary-500/10"
              >
                {/* FRIEND AVATAR */}
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-primary-500/30 bg-gradient-to-br from-[#ff5c7c] to-[#70263f]">
                  {friend.avatar_url ? (
                    <img
                      src={friend.avatar_url}
                      alt={`${username}'s avatar`}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-lg font-bold text-white">
                      {username.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>

                {/* FRIEND IDENTITY */}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-white">
                    {username}
                  </p>

                  <p className="mt-1 truncate text-xs text-ink-400">
                    {profileName}
                  </p>
                </div>

                <ChevronRight
                  size={18}
                  className="shrink-0 text-ink-500"
                />
              </button>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center px-5 py-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-500/10">
            <UserRound size={23} className="text-primary-400" />
          </div>

          <h3 className="mt-3 text-sm font-semibold text-white">
            {friends.length === 0
              ? 'Your friends list is empty'
              : 'No matching friends'}
          </h3>

          <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink-500">
            {friends.length === 0
              ? 'When you connect with other DAYNIX players, they will appear here.'
              : 'Try searching with another username or profile name.'}
          </p>

          {friends.length === 0 && (
            <Link
              to="/find-friends"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-primary-400"
            >
              Find friends
              <ArrowUpRight size={14} />
            </Link>
          )}
        </div>
      )}

      {/* PRIVACY NOTE */}
      <div className="border-t border-white/[0.06] px-4 py-3">
        <div className="flex items-center gap-2 text-[10px] text-ink-500">
          <ShieldCheck size={13} className="shrink-0 text-primary-400" />
          Your friends list is visible only to you and your accepted friends.
        </div>
      </div>
    </section>
  )
}

// ==========================================
// MAIN PROFILE
// ==========================================

export default function Profile() {
  const { user } = useAuth()

  const {
    xp,
    level,
    trophyCount,
    loading: statsLoading
  } = useUserStats()

  const fileInputRef = useRef(null)

  const [profile, setProfile] = useState(null)
  const [trophies, setTrophies] = useState([])
  const [friends, setFriends] = useState([])

  const [fetching, setFetching] = useState(true)
  const [friendsLoading, setFriendsLoading] = useState(true)
  const [friendsError, setFriendsError] = useState('')

  const [uploading, setUploading] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [avatarPreview, setAvatarPreview] = useState(null)
  const [error, setError] = useState('')

  // ==========================================
  // LOAD PROFILE, TROPHIES AND FRIENDS
  // ==========================================

  useEffect(() => {
    let active = true

    async function loadProfile() {
      if (!user) {
        setFetching(false)
        setFriendsLoading(false)
        return
      }

      setFetching(true)
      setFriendsLoading(true)
      setError('')
      setFriendsError('')

      try {
        const [
          { data: profileData, error: profileError },
          { data: trophyData, error: trophyError }
        ] = await Promise.all([
          supabase
            .from('profiles')
            .select('profile_name, username, avatar_url')
            .eq('id', user.id)
            .single(),

          supabase
            .from('user_trophies')
            .select(`
              earned_date,
              trophy_key,
              trophies (
                name,
                description,
                icon
              )
            `)
            .eq('user_id', user.id)
            .order('earned_date', { ascending: false })
        ])

        if (profileError) throw profileError
        if (trophyError) throw trophyError

        if (!active) return

        setProfile(profileData)
        setTrophies(trophyData || [])

      } catch (err) {
        console.error('Profile loading error:', err)

        if (active) {
          setError(
            'Unable to load your profile. Please refresh and try again.'
          )
        }
      } finally {
        if (active) setFetching(false)
      }

      // Load friends independently so a friends-list issue
      // does not prevent the rest of the profile from loading.

      try {
        const { data: friendsData, error: friendsLoadError } =
          await supabase.rpc('get_player_friends', {
            target_user_id: user.id
          })

        if (friendsLoadError) throw friendsLoadError

        if (active) {
          setFriends(friendsData || [])
        }
      } catch (err) {
        console.error('Friends loading error:', err)

        if (active) {
          setFriends([])
          setFriendsError('Unable to load your friends list.')
        }
      } finally {
        if (active) setFriendsLoading(false)
      }
    }

    loadProfile()

    return () => {
      active = false
    }
  }, [user])

  // ==========================================
  // AVATAR UPLOAD
  // ==========================================

  const openFilePicker = () => {
    if (uploading || removing) return
    fileInputRef.current?.click()
  }

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0]

    event.target.value = ''

    if (!file || !user) return

    setError('')

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Please select a JPG, PNG or WEBP image.')
      return
    }

    if (file.size > MAX_FILE_SIZE) {
      setError('Your profile picture must be smaller than 2 MB.')
      return
    }

    const previewUrl = URL.createObjectURL(file)

    setAvatarPreview(previewUrl)
    setUploading(true)

    try {
      const extension =
        file.name.split('.').pop()?.toLowerCase() || 'jpg'

      const filePath =
        `${user.id}/avatar-${Date.now()}.${extension}`

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
          contentType: file.type
        })

      if (uploadError) throw uploadError

      const { data: publicUrlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath)

      const newAvatarUrl = publicUrlData.publicUrl

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: newAvatarUrl })
        .eq('id', user.id)

      if (updateError) {
        await supabase.storage
          .from('avatars')
          .remove([filePath])

        throw updateError
      }

      const oldAvatarUrl = profile?.avatar_url

      setProfile((previous) => ({
        ...previous,
        avatar_url: newAvatarUrl
      }))

      setAvatarPreview(null)
      URL.revokeObjectURL(previewUrl)

      if (oldAvatarUrl) {
        try {
          const marker = '/storage/v1/object/public/avatars/'
          const oldPath = oldAvatarUrl.split(marker)[1]

          if (oldPath) {
            await supabase.storage
              .from('avatars')
              .remove([
                decodeURIComponent(oldPath.split('?')[0])
              ])
          }
        } catch (cleanupError) {
          console.warn(
            'Previous avatar cleanup failed:',
            cleanupError
          )
        }
      }
    } catch (err) {
      console.error('Avatar upload error:', err)

      setAvatarPreview(null)
      URL.revokeObjectURL(previewUrl)

      setError(
        err.message || 'Unable to upload your profile picture.'
      )
    } finally {
      setUploading(false)
    }
  }

  // ==========================================
  // REMOVE AVATAR
  // ==========================================

  const handleRemoveAvatar = async () => {
    if (
      !user ||
      !profile?.avatar_url ||
      removing ||
      uploading
    ) return

    const confirmed = window.confirm(
      'Are you sure you want to remove your profile picture?'
    )

    if (!confirmed) return

    setRemoving(true)
    setError('')

    try {
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: null })
        .eq('id', user.id)

      if (updateError) throw updateError

      const marker = '/storage/v1/object/public/avatars/'
      const oldPath = profile.avatar_url.split(marker)[1]

      setProfile((previous) => ({
        ...previous,
        avatar_url: null
      }))

      if (oldPath) {
        const decodedPath = decodeURIComponent(
          oldPath.split('?')[0]
        )

        const { error: storageError } = await supabase.storage
          .from('avatars')
          .remove([decodedPath])

        if (storageError) {
          console.warn(
            'Avatar storage cleanup failed:',
            storageError
          )
        }
      }
    } catch (err) {
      console.error('Avatar removal error:', err)

      setError(
        err.message || 'Unable to remove your profile picture.'
      )
    } finally {
      setRemoving(false)
    }
  }

  // ==========================================
  // LOADING STATE
  // ==========================================

  if (fetching) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-40 w-full rounded-3xl" />
        <Skeleton className="h-28 w-full rounded-3xl" />
      </div>
    )
  }

  // ==========================================
  // PROFILE DISPLAY DATA
  // ==========================================

  const earnedTrophyKeys = new Set(
    trophies.map((item) => item.trophy_key)
  )

  const displayProfileName =
    profile?.profile_name ||
    profile?.username ||
    'DAYNIX Player'

  const displayUsername =
    profile?.username || 'player'

  const currentAvatar =
    avatarPreview || profile?.avatar_url || null

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 pb-28 md:p-8">

      {/* HEADER */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-primary-400">
            Your space
          </p>

          <h1 className="text-3xl font-display font-bold text-white">
            Profile
          </h1>

          <p className="mt-1 text-sm text-ink-400">
            Your identity and achievements.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <FriendRequestBadge />

          <Link
            to="/settings"
            aria-label="Profile settings"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-ink-300 transition hover:border-primary-500/40 hover:bg-primary-500/10 hover:text-primary-300"
          >
            <Cog size={20} />
          </Link>
        </div>
      </div>

      {/* PROFILE IDENTITY */}
      <section className="card relative overflow-hidden p-4 md:p-5">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-primary-500/10 blur-3xl" />

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">

          {/* AVATAR */}
          <div className="flex shrink-0 justify-center sm:justify-start">
            <div className="relative">
              <button
                type="button"
                onClick={openFilePicker}
                disabled={uploading || removing}
                aria-label="Change profile picture"
                className="group relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-primary-500/40 bg-[#190b12] shadow-lg shadow-primary-950/30 transition hover:border-primary-400 disabled:cursor-not-allowed"
              >
                {currentAvatar ? (
                  <img
                    src={currentAvatar}
                    alt="Your profile picture"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound
                    size={38}
                    className="text-primary-300"
                  />
                )}

                <span className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100">
                  <Camera size={22} className="text-white" />
                </span>

                {uploading && (
                  <span className="absolute inset-0 flex items-center justify-center bg-black/60">
                    <LoaderCircle
                      size={24}
                      className="animate-spin text-white"
                    />
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={openFilePicker}
                disabled={uploading || removing}
                aria-label="Upload profile picture"
                className="absolute bottom-0 right-0 z-10 flex h-8 w-8 items-center justify-center rounded-full border-[3px] border-[#13070d] bg-primary-500 text-white shadow-lg transition hover:bg-primary-400 disabled:opacity-50"
              >
                {uploading || removing ? (
                  <LoaderCircle
                    size={14}
                    className="animate-spin"
                  />
                ) : (
                  <Camera size={14} />
                )}
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>
          </div>

          {/* PROFILE NAME AND USERNAME */}
          <div className="min-w-0 flex-1 text-center sm:text-left">
            <h2 className="break-words text-xl font-display font-bold text-white md:text-2xl">
              {displayUsername}
            </h2>

            <p className="mt-0.5 break-words text-xs text-ink-400">
              {displayProfileName}
            </p>

            <p className="mt-2 text-[11px] text-ink-500">
              Tap your picture or camera icon to change your DP.
            </p>

            {profile?.avatar_url && (
              <button
                type="button"
                onClick={handleRemoveAvatar}
                disabled={removing || uploading}
                className="mt-2 inline-flex items-center gap-1 text-[11px] text-ink-500 transition hover:text-red-400 disabled:opacity-50"
              >
                {removing ? (
                  <LoaderCircle
                    size={12}
                    className="animate-spin"
                  />
                ) : (
                  <Trash2 size={12} />
                )}

                Remove profile picture
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="relative mt-4 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {error}
          </div>
        )}
      </section>

      {/* FRIENDS */}
      {friendsLoading ? (
        <section className="card p-5">
          <div className="flex items-center gap-3">
            <LoaderCircle
              size={18}
              className="animate-spin text-primary-400"
            />

            <p className="text-sm text-ink-400">
              Loading your friends...
            </p>
          </div>
        </section>
      ) : friendsError ? (
        <section className="card p-5">
          <div className="flex items-center gap-2 text-sm text-red-300">
            <ShieldCheck size={17} />
            {friendsError}
          </div>

          <p className="mt-2 text-xs text-ink-500">
            Your other profile information is still available.
          </p>
        </section>
      ) : (
        <FriendsSection friends={friends} />
      )}

      {/* YOUR CURRENT LEVEL */}
      <section className="card overflow-hidden p-4 md:p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary-500/20 bg-primary-500/10">
            <Zap size={22} className="text-primary-400" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">
              Your current level
            </p>

            <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
              <span className="text-xl font-display font-bold text-white">
                Level {level ?? 1}
              </span>

              <span className="text-xs text-ink-500">
                DAYNIX Player
              </span>
            </div>

            <p className="mt-1 text-xs text-ink-400">
              Keep showing up. Every consistent day counts.
            </p>
          </div>

          <div className="shrink-0 text-right">
            <p className="text-[11px] text-ink-500">
              Total XP
            </p>

            <p className="mt-0.5 text-lg font-display font-bold text-primary-300">
              {Number(xp || 0).toLocaleString()}
            </p>
          </div>
        </div>

        {!statsLoading && (
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-[10px] text-ink-500">
              <span>Level progress</span>
              <span>Keep going!</span>
            </div>

            <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary-600 to-primary-400 transition-all duration-700"
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(0, (Number(xp || 0) % 1000) / 10)
                  )}%`
                }}
              />
            </div>
          </div>
        )}
      </section>

      {/* STATISTICS */}
      <section>
        <div className="mb-4">
          <h2 className="text-xl font-display font-bold text-white">
            Your statistics
          </h2>

          <p className="mt-1 text-sm text-ink-500">
            A snapshot of your consistency journey.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <StatCard
            icon={Zap}
            label="Total XP"
            value={Number(xp || 0).toLocaleString()}
            color="text-primary-400"
          />

          <StatCard
            icon={ShieldCheck}
            label="Level"
            value={level ?? 1}
            color="text-emerald-400"
          />

          <StatCard
            icon={Trophy}
            label="Trophies"
            value={trophyCount ?? trophies.length}
            color="text-amber-400"
          />
        </div>
      </section>

      {/* TROPHY COLLECTION */}
      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-display font-bold text-white">
              Trophy collection
            </h2>

            <p className="mt-0.5 text-xs text-ink-500">
              Milestones earned along your journey.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300">
            <Medal size={12} />
            {trophies.length} earned
          </div>
        </div>

        {trophies.length > 0 ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {trophies.map((item, index) => (
              <div
                key={`${item.trophy_key}-${index}`}
                className="card flex min-w-0 flex-col items-center p-3 text-center"
              >
                <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10">
                  <Award size={21} className="text-amber-400" />
                </div>

                <h3 className="break-words text-xs font-semibold text-white">
                  {item.trophies?.name || item.trophy_key}
                </h3>

                <p className="mt-1 line-clamp-2 text-[10px] text-ink-500">
                  {item.trophies?.description || 'Achievement unlocked'}
                </p>

                {item.earned_date && (
                  <p className="mt-2 text-[9px] text-ink-600">
                    {new Date(item.earned_date).toLocaleDateString()}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="card flex flex-col items-center justify-center px-4 py-7 text-center">
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10">
              <Trophy size={22} className="text-amber-400" />
            </div>

            <h3 className="text-sm font-semibold text-white">
              Your trophy shelf is waiting
            </h3>

            <p className="mt-1 max-w-sm text-xs text-ink-500">
              Keep completing your tracks and building consistency to earn your first trophy.
            </p>
          </div>
        )}
      </section>

      {/* ACHIEVEMENT EMBLEMS */}
      <section>
        <div className="mb-4">
          <h2 className="text-xl font-display font-bold text-white">
            Achievement emblems
          </h2>

          <p className="mt-1 text-sm text-ink-500">
            Small wins deserve recognition.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {ACHIEVEMENTS.map((achievement) => (
            <AchievementEmblem
              key={achievement.key}
              achievement={achievement}
              earned={earnedTrophyKeys.has(achievement.key)}
            />
          ))}
        </div>
      </section>

      {/* MOTIVATION */}
      <section className="relative overflow-hidden rounded-2xl border border-primary-500/15 bg-gradient-to-br from-primary-500/10 via-[#190b12] to-[#10070c] p-5 md:p-7">
        <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-primary-500/10 blur-3xl" />

        <div className="relative flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-500/15">
            <Sparkles size={22} className="text-primary-300" />
          </div>

          <div>
            <h2 className="font-display font-bold text-white">
              Progress is built one day at a time.
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-ink-400">
              You don't need to be perfect. Just keep showing up, stay consistent, and let your small efforts become something meaningful.
            </p>
          </div>
        </div>

        <Link
          to="/dashboard"
          className="relative mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary-300 transition hover:text-primary-200"
        >
          Continue your journey
          <ArrowUpRight size={16} />
        </Link>
      </section>
    </div>
  )
}
