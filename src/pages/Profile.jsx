
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Trophy,
  Medal,
  Settings2,
  Sparkles,
  Camera,
  LoaderCircle,
  Trash2,
  Zap,
  Crown,
  ShieldCheck,
  LockKeyhole,
  Flame,
  Target,
  ArrowUpRight,
  Award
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
    name: 'Triple Achievement',
    description: 'Complete 3 trackers in one day.',
    requirement: 'Complete 3 trackers',
    icon: Flame,
    tier: 'RARE',
    color: 'pink'
  },
  {
    key: 'daily_5',
    name: 'Unstoppable',
    description: 'Complete 5 trackers in one day.',
    requirement: 'Complete 5 trackers',
    icon: Crown,
    tier: 'EPIC',
    color: 'pink'
  }
]

function formatDate(date) {
  if (!date) return ''

  return new Date(`${date}T00:00:00`).toLocaleDateString(
    undefined,
    {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }
  )
}

function AchievementEmblem({ achievement, earned, earnedDate }) {
  const Icon = achievement.icon
  const isEpic = achievement.tier === 'EPIC'

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border p-4 transition-all duration-300 ${
        earned
          ? isEpic
            ? 'border-[#ff5c7c]/30 bg-gradient-to-br from-[#ff5c7c]/[0.13] via-[#160912] to-[#0a0104] hover:border-[#ff5c7c]/60'
            : 'border-[#ff8ca5]/25 bg-gradient-to-br from-[#ff8ca5]/[0.09] via-[#160912] to-[#0a0104] hover:border-[#ff8ca5]/50'
          : 'border-[#39202d] bg-[#10070e]/70 hover:border-[#593041]'
      }`}
    >
      {earned && (
        <div
          className={`pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full blur-3xl ${
            isEpic ? 'bg-[#ff5c7c]/20' : 'bg-[#ff8ca5]/15'
          }`}
        />
      )}

      <div className="relative flex items-start gap-4">
        <div className="relative shrink-0">
          <div
            className={`relative flex h-[76px] w-[76px] items-center justify-center rounded-[22px] border transition-transform duration-300 group-hover:scale-105 ${
              earned
                ? isEpic
                  ? 'border-[#ff5c7c]/50 bg-gradient-to-br from-[#ff5c7c]/30 via-[#8c2948]/20 to-[#10070e] shadow-[0_0_24px_rgba(255,92,124,0.16)]'
                  : 'border-[#ff8ca5]/40 bg-gradient-to-br from-[#ff8ca5]/25 via-[#9c3855]/15 to-[#10070e] shadow-[0_0_20px_rgba(255,140,165,0.12)]'
                : 'border-[#39202d] bg-[#160b12]'
            }`}
          >
            <div
              className={`absolute inset-[5px] rounded-[17px] border ${
                earned ? 'border-[#ff8ca5]/20' : 'border-[#39202d]'
              }`}
            />

            <Icon
              size={31}
              strokeWidth={1.7}
              className={
                earned
                  ? isEpic
                    ? 'text-[#ff5c7c] drop-shadow-[0_0_8px_rgba(255,92,124,0.65)]'
                    : 'text-[#ff8ca5] drop-shadow-[0_0_8px_rgba(255,140,165,0.6)]'
                  : 'text-[#65404f]'
              }
            />

            {!earned && (
              <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#0a0104] bg-[#28131e]">
                <LockKeyhole size={11} className="text-[#a77b8c]" />
              </div>
            )}
          </div>
        </div>

        <div className="relative min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span
              className={`text-[9px] font-bold tracking-[0.18em] ${
                earned ? 'text-[#ff8ca5]' : 'text-[#765565]'
              }`}
            >
              {achievement.tier}
            </span>

            {earned && (
              <span className="rounded-full border border-[#ff5c7c]/25 bg-[#ff5c7c]/10 px-2 py-0.5 text-[9px] font-semibold text-[#ff8ca5]">
                UNLOCKED
              </span>
            )}
          </div>

          <h3 className={`text-sm font-bold ${earned ? 'text-white' : 'text-[#a58c98]'}`}>
            {achievement.name}
          </h3>

          <p className="mt-1 text-xs leading-relaxed text-[#a58c98]">
            {achievement.description}
          </p>

          <p className="mt-3 text-[10px] text-[#765565]">
            {earned
              ? `Earned ${formatDate(earnedDate)}`
              : achievement.requirement}
          </p>
        </div>
      </div>
    </div>
  )
}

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
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)
  const [preview, setPreview] = useState(null)

  // LOAD PROFILE AND TROPHIES
  useEffect(() => {
    let active = true

    async function loadProfile() {
      if (!user?.id) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError(null)

        const [profileResult, trophyResult] = await Promise.all([
          supabase
            .from('profiles')
            .select('username, avatar_url')
            .eq('id', user.id)
            .maybeSingle(),

          supabase
            .from('user_trophies')
            .select(`
              earned_date,
              trophy:trophies (
                trophy_key,
                name,
                description,
                icon
              )
            `)
            .eq('user_id', user.id)
            .order('earned_date', { ascending: false })
        ])

        if (profileResult.error) throw profileResult.error
        if (trophyResult.error) throw trophyResult.error

        if (active) {
          setProfile(profileResult.data)
          setTrophies(
            (trophyResult.data || []).filter((item) => item.trophy)
          )
        }
      } catch (err) {
        if (active) setError(err.message)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadProfile()

    return () => {
      active = false
    }
  }, [user?.id])

  // CLEANUP AVATAR PREVIEW
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  const username =
    profile?.username ||
    user?.email?.split('@')[0] ||
    'User'

  const initial = username.charAt(0).toUpperCase()

  const safeXp = Math.max(0, Number(xp) || 0)
  const safeLevel = Math.max(1, Number(level) || 1)

  const currentLevelXp = 100 * Math.pow(safeLevel - 1, 2)
  const nextLevelXp = 100 * Math.pow(safeLevel, 2)

  const levelProgress = Math.min(
    100,
    Math.max(
      0,
      ((safeXp - currentLevelXp) /
        (nextLevelXp - currentLevelXp)) * 100
    )
  )

  const xpRemaining = Math.max(0, nextLevelXp - safeXp)

  const earnedAchievements = ACHIEVEMENTS.map((achievement) => {
    const matching = trophies
      .filter((item) => item.trophy.trophy_key === achievement.key)
      .sort((a, b) => b.earned_date.localeCompare(a.earned_date))

    return {
      ...achievement,
      earned: matching.length > 0,
      earnedDate: matching[0]?.earned_date || null
    }
  })

  const openFilePicker = () => {
    fileInputRef.current?.click()
  }

  const getAvatarPath = (url) => {
    if (!url) return null

    try {
      const marker = '/storage/v1/object/public/avatars/'
      const index = url.indexOf(marker)

      if (index === -1) return null

      return decodeURIComponent(
        url.substring(index + marker.length).split('?')[0]
      )
    } catch {
      return null
    }
  }

  // UPLOAD PROFILE PHOTO
  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0]

    event.target.value = ''

    if (!file || !user?.id) return

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Please select a JPG, PNG or WebP image.')
      return
    }

    if (file.size > MAX_FILE_SIZE) {
      setError('Image size must be less than 2 MB.')
      return
    }

    const objectUrl = URL.createObjectURL(file)

    setPreview(objectUrl)
    setUploading(true)
    setError(null)

    try {
      const extension = {
        'image/jpeg': 'jpg',
        'image/png': 'png',
        'image/webp': 'webp'
      }[file.type]

      const filePath =
        `${user.id}/avatar-${Date.now()}.${extension}`

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, {
          contentType: file.type,
          cacheControl: '3600',
          upsert: false
        })

      if (uploadError) throw uploadError

      const { data: publicData } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath)

      const avatarUrl = publicData.publicUrl

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: avatarUrl })
        .eq('id', user.id)

      if (updateError) {
        await supabase.storage
          .from('avatars')
          .remove([filePath])

        throw updateError
      }

      setProfile((prev) => ({
        ...prev,
        avatar_url: avatarUrl
      }))

      const oldPath = getAvatarPath(profile?.avatar_url)

      if (oldPath && oldPath !== filePath) {
        const { error: removeError } = await supabase.storage
          .from('avatars')
          .remove([oldPath])

        if (removeError) {
          console.error('Old avatar cleanup failed:', removeError)
        }
      }

      setPreview(null)
    } catch (err) {
      console.error('Avatar upload error:', err)
      setError(err.message || 'Could not upload profile photo.')
      setPreview(null)
    } finally {
      setUploading(false)
    }
  }

  // REMOVE PROFILE PHOTO
  const handleRemoveAvatar = async () => {
    if (!user?.id || uploading) return

    setUploading(true)
    setError(null)

    try {
      const oldPath = getAvatarPath(profile?.avatar_url)

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: null })
        .eq('id', user.id)

      if (updateError) throw updateError

      setProfile((prev) => ({
        ...prev,
        avatar_url: null
      }))

      if (oldPath) {
        const { error: deleteError } = await supabase.storage
          .from('avatars')
          .remove([oldPath])

        if (deleteError) {
          console.error('Avatar cleanup failed:', deleteError)
        }
      }
    } catch (err) {
      setError(err.message || 'Could not remove profile photo.')
    } finally {
      setUploading(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl space-y-5 p-4 md:p-8">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-56 w-full rounded-3xl" />
        <Skeleton className="h-36 w-full rounded-3xl" />
        <Skeleton className="h-52 w-full rounded-3xl" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 pb-28 pt-5 md:px-8 md:pb-12 md:pt-8">

      {/* PAGE HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-[#ff5c7c]">
            <Sparkles size={13} />
            Player identity
          </div>

          <h1 className="mt-2 text-3xl font-display font-bold text-white">
            Profile
          </h1>

          <p className="mt-1 text-sm text-[#a58c98]">
            Every day you show up, you level up.
          </p>
        </div>

        {/* FRIEND REQUESTS + SETTINGS */}
        <div className="flex items-center gap-3">
          <FriendRequestBadge />

          <Link
            to="/settings"
            aria-label="Profile settings"
            title="Profile settings"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#39202d] bg-[#160b12] text-[#c5aab6] transition hover:border-[#ff5c7c]/40 hover:text-[#ff8ca5]"
          >
            <Settings2 size={19} />
          </Link>
        </div>
      </div>

      {/* PROFILE HERO */}
      <section className="relative isolate overflow-hidden rounded-3xl border border-[#ff5c7c]/20 bg-[#10070e] shadow-[0_20px_70px_rgba(0,0,0,0.3)]">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(255,92,124,0.15),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(140,41,72,0.13),transparent_55%)]" />

        <div className="pointer-events-none absolute right-0 top-0 h-48 w-48 rounded-full bg-[#ff5c7c]/10 blur-[90px]" />

        <div className="relative p-5 md:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">

            {/* AVATAR */}
            <div className="relative mx-auto shrink-0 sm:mx-0">
              <div className="absolute -inset-2 animate-pulse rounded-full border border-[#ff5c7c]/20" />
              <div className="absolute -inset-1 rounded-full border border-dashed border-[#ff8ca5]/40" />

              <div className="relative h-28 w-28 overflow-hidden rounded-full border-[3px] border-[#ff5c7c]/70 bg-gradient-to-br from-[#ff5c7c] to-[#70263f] shadow-[0_0_30px_rgba(255,92,124,0.22)] md:h-32 md:w-32">
                {preview || profile?.avatar_url ? (
                  <img
                    src={preview || profile.avatar_url}
                    alt={`${username}'s avatar`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <span className="text-5xl font-black text-white">
                      {initial}
                    </span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={openFilePicker}
                disabled={uploading}
                title="Change profile photo"
                aria-label="Change profile photo"
                className="absolute bottom-1 right-0 flex h-9 w-9 items-center justify-center rounded-full border-[3px] border-[#10070e] bg-[#ff5c7c] text-white shadow-lg transition hover:scale-110 hover:bg-[#ff7891] disabled:opacity-60"
              >
                {uploading ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : (
                  <Camera size={15} />
                )}
              </button>

              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#ff5c7c]/30 bg-[#210d1b] px-3 py-1 text-[9px] font-bold tracking-wider text-[#ff8ca5]">
                LVL {safeLevel}
              </div>
            </div>

            {/* PLAYER IDENTITY */}
            <div className="min-w-0 flex-1 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff5c7c]">
                  DAYNIX PLAYER
                </span>

                <span className="flex items-center gap-1 rounded-full border border-[#ff5c7c]/20 bg-[#ff5c7c]/10 px-2 py-1 text-[9px] font-bold text-[#ff8ca5]">
                  <ShieldCheck size={11} />
                  ACTIVE MEMBER
                </span>
              </div>

              <h2 className="mt-2 truncate text-2xl font-black tracking-tight text-white md:text-3xl">
                {username}
              </h2>

              <p className="mt-1 truncate text-sm text-[#a58c98]">
                {user?.email}
              </p>

              <button
                type="button"
                onClick={openFilePicker}
                disabled={uploading}
                className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-[#ff8ca5] transition hover:text-[#ffb0bf] disabled:opacity-50"
              >
                <Camera size={13} />
                {uploading
                  ? 'Uploading photo...'
                  : profile?.avatar_url
                    ? 'Change avatar'
                    : 'Upload avatar'}
              </button>

              {profile?.avatar_url && !uploading && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  className="ml-4 inline-flex items-center gap-1.5 text-xs text-[#a58c98] transition hover:text-[#ff7891]"
                >
                  <Trash2 size={12} />
                  Remove
                </button>
              )}
            </div>

            {/* LEVEL EMBLEM */}
            <div className="hidden shrink-0 flex-col items-center rounded-2xl border border-[#ff5c7c]/20 bg-[#0a0104]/40 px-5 py-4 sm:flex">
              <div className="relative flex h-14 w-14 items-center justify-center rounded-full border border-[#ff5c7c]/30 bg-gradient-to-br from-[#ff5c7c]/20 to-[#8c2948]/20">
                <Crown size={27} className="text-[#ff8ca5] drop-shadow-[0_0_8px_rgba(255,140,165,0.6)]" />
              </div>

              <p className="mt-2 text-[9px] font-bold tracking-[0.2em] text-[#a58c98]">
                CURRENT LEVEL
              </p>

              <p className="text-xl font-black text-white">
                {safeLevel}
              </p>
            </div>
          </div>

          {/* XP PROGRESS */}
          <div className="mt-9 border-t border-white/[0.07] pt-6">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Zap size={16} className="text-[#ff5c7c]" />
                <span className="text-sm font-bold text-white">
                  Level progression
                </span>
              </div>

              <span className="text-xs font-bold text-[#ff8ca5]">
                {statsLoading ? '...' : `${Math.round(levelProgress)}%`}
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full border border-white/[0.06] bg-[#0a0104]/70 p-[2px]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#c83259] via-[#ff5c7c] to-[#ff9eae] shadow-[0_0_15px_rgba(255,92,124,0.4)] transition-all duration-700"
                style={{
                  width: `${statsLoading ? 0 : levelProgress}%`
                }}
              />
            </div>

            <div className="mt-3 flex items-center justify-between gap-3 text-[10px] text-[#a58c98]">
              <span>{safeXp.toLocaleString()} XP earned</span>

              <span className="text-right">
                {statsLoading
                  ? 'Loading...'
                  : `${xpRemaining.toLocaleString()} XP to Level ${safeLevel + 1}`}
              </span>
            </div>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleAvatarChange}
          className="hidden"
        />

        {uploading && (
          <div className="border-t border-[#ff5c7c]/10 bg-[#ff5c7c]/[0.05] px-5 py-3 text-xs text-[#ff8ca5]">
            <span className="inline-flex items-center gap-2">
              <LoaderCircle size={14} className="animate-spin" />
              Uploading your profile photo...
            </span>
          </div>
        )}

        {error && (
          <div className="border-t border-[#ff5c7c]/10 bg-[#ff5c7c]/[0.05] px-5 py-3 text-xs text-[#ff8ca5]">
            {error}
          </div>
        )}

        <div className="border-t border-white/[0.06] px-5 py-2.5 text-[10px] text-[#765565] md:px-8">
          JPG, PNG or WebP · Maximum 2 MB
        </div>
      </section>

      {/* PLAYER STATISTICS */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">
              Player statistics
            </h2>
            <p className="mt-1 text-xs text-[#a58c98]">
              Your achievements so far.
            </p>
          </div>

          <Sparkles size={19} className="text-[#ff5c7c]" />
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">

          {/* XP */}
          <div className="group relative overflow-hidden rounded-2xl border border-[#ff5c7c]/15 bg-gradient-to-br from-[#ff5c7c]/[0.10] to-[#10070e] p-4 transition duration-300 hover:-translate-y-1 hover:border-[#ff5c7c]/35 md:p-5">
            <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-[#ff5c7c]/10 blur-2xl" />

            <div className="relative flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#ff5c7c]/20 bg-[#ff5c7c]/10">
                <Zap size={20} className="text-[#ff8ca5]" />
              </div>

              <ArrowUpRight size={17} className="text-[#765565] transition group-hover:text-[#ff8ca5]" />
            </div>

            <p className="relative mt-5 text-2xl font-black text-white">
              {statsLoading ? '—' : safeXp.toLocaleString()}
            </p>

            <p className="relative mt-1 text-xs text-[#a58c98]">
              Total XP
            </p>
          </div>

          {/* LEVEL */}
          <div className="group relative overflow-hidden rounded-2xl border border-[#ff8ca5]/15 bg-gradient-to-br from-[#ff8ca5]/[0.08] to-[#10070e] p-4 transition duration-300 hover:-translate-y-1 hover:border-[#ff8ca5]/35 md:p-5">
            <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-[#ff8ca5]/10 blur-2xl" />

            <div className="relative flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#ff8ca5]/20 bg-[#ff8ca5]/10">
                <Medal size={20} className="text-[#ff8ca5]" />
              </div>

              <ArrowUpRight size={17} className="text-[#765565] transition group-hover:text-[#ff8ca5]" />
            </div>

            <p className="relative mt-5 text-2xl font-black text-white">
              {statsLoading ? '—' : safeLevel}
            </p>

            <p className="relative mt-1 text-xs text-[#a58c98]">
              Current level
            </p>
          </div>

          {/* TROPHIES */}
          <div className="group relative col-span-2 overflow-hidden rounded-2xl border border-[#ff5c7c]/15 bg-gradient-to-br from-[#8c2948]/[0.13] to-[#10070e] p-4 transition duration-300 hover:-translate-y-1 hover:border-[#ff5c7c]/35 md:col-span-1 md:p-5">
            <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-[#ff5c7c]/10 blur-2xl" />

            <div className="relative flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#ff5c7c]/20 bg-[#ff5c7c]/10">
                <Trophy size={20} className="text-[#ff8ca5]" />
              </div>

              <ArrowUpRight size={17} className="text-[#765565] transition group-hover:text-[#ff8ca5]" />
            </div>

            <p className="relative mt-5 text-2xl font-black text-white">
              {statsLoading ? '—' : trophyCount}
            </p>

            <p className="relative mt-1 text-xs text-[#a58c98]">
              Trophies earned
            </p>
          </div>
        </div>
      </section>

      {/* ACHIEVEMENT COLLECTION */}
      <section className="overflow-hidden rounded-3xl border border-[#39202d] bg-[#0e080e]">
        <div className="relative overflow-hidden border-b border-[#39202d] p-5 md:p-7">
          <div className="pointer-events-none absolute right-0 top-0 h-32 w-32 rounded-full bg-[#ff5c7c]/10 blur-3xl" />

          <div className="relative flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff5c7c]">
                <Award size={14} />
                Hall of achievements
              </div>

              <h2 className="mt-2 text-xl font-bold text-white">
                Trophy collection
              </h2>

              <p className="mt-1 text-xs text-[#a58c98]">
                Unlock emblems through consistency.
              </p>
            </div>

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#ff5c7c]/20 bg-[#ff5c7c]/10">
              <Trophy size={23} className="text-[#ff8ca5]" />
            </div>
          </div>

          <div className="relative mt-5 flex items-center justify-between rounded-xl border border-[#39202d] bg-[#0a0104]/50 px-4 py-3">
            <span className="text-xs text-[#a58c98]">
              Collection progress
            </span>

            <span className="text-xs font-bold text-[#ff8ca5]">
              {earnedAchievements.filter((item) => item.earned).length} / {ACHIEVEMENTS.length} unlocked
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2 md:p-5">
          {earnedAchievements.map((achievement) => (
            <AchievementEmblem
              key={achievement.key}
              achievement={achievement}
              earned={achievement.earned}
              earnedDate={achievement.earnedDate}
            />
          ))}
        </div>

        <div className="border-t border-[#39202d] px-5 py-4">
          <p className="text-center text-[10px] leading-relaxed text-[#765565]">
            More achievements can be added as your DAYNIX journey grows.
          </p>
        </div>
      </section>

      {/* ACHIEVEMENT MOTIVATION */}
      <section className="relative overflow-hidden rounded-2xl border border-[#ff5c7c]/15 bg-gradient-to-r from-[#240d18] via-[#10070e] to-[#1c0912] p-5 md:p-6">
        <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[#ff5c7c]/10 blur-3xl" />

        <div className="relative flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#ff5c7c]/20 bg-[#ff5c7c]/10">
            <Target size={23} className="text-[#ff8ca5]" />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-bold text-white">
              Your next achievement awaits.
            </h3>

            <p className="mt-1 text-xs leading-relaxed text-[#a58c98]">
              Keep showing up. Every completed tracker takes you closer to your next milestone.
            </p>
          </div>

          <Sparkles size={19} className="shrink-0 text-[#ff8ca5]" />
        </div>
      </section>
    </div>
  )
}
