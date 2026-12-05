
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Trophy, Sparkles, Camera, LoaderCircle, Trash2, ShieldCheck,
  ArrowUpRight, Award, UserRound, Users, Search, ChevronRight, X,
  Share2, Grid3X3, CirclePlay, ChartNoAxesColumnIncreasing, Archive,
  ImagePlus, Gem, Pencil, Zap, Star, Orbit, Settings2, Flame, Crown, Plus
} from 'lucide-react'

import { supabase } from '../lib/supabaseClient'
import useAuth from '../hooks/useAuth'
import { useUserStats } from '../hooks/useUserStats'
import { Skeleton } from '../components/ui/Skeleton'
import FriendRequestBadge from '../components/FriendRequestBadge'

const MAX_FILE_SIZE = 2 * 1024 * 1024
const MAX_MEDIA_FILE_SIZE = 50 * 1024 * 1024

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

const ALLOWED_MEDIA_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'video/webm',
  'video/quicktime'
]

const MEDIA_ACCEPT =
  'image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime'

const ACHIEVEMENTS = [
  {
    key: 'daily_3',
    name: 'Getting Started',
    description: 'Complete your daily goals for 3 days.',
    icon: Flame
  },
  {
    key: 'daily_5',
    name: 'Consistency Builder',
    description: 'Complete your daily goals for 5 days.',
    icon: Crown
  }
]

const TABS = [
  { id: 'posts', label: 'Posts', icon: Grid3X3 },
  { id: 'stories', label: 'Stories', icon: CirclePlay },
  { id: 'awards', label: 'Awards', icon: Trophy },
  { id: 'stats', label: 'Stats', icon: ChartNoAxesColumnIncreasing }
]

const glassPanel =
  'border border-white/[0.09] bg-[#170d18]/75 shadow-[0_12px_45px_rgba(0,0,0,0.22)] backdrop-blur-xl'

const softButton =
  'border border-white/10 bg-white/[0.045] text-[#e8dce5] transition hover:border-[#ff8ca5]/35 hover:bg-[#ff5c7c]/[0.09]'

function getStoragePath(url, bucket = 'avatars') {
  if (!url) return null

  const marker = `/storage/v1/object/public/${bucket}/`
  const path = url.split(marker)[1]

  return path ? decodeURIComponent(path.split('?')[0]) : null
}

function OrbitDecoration() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full border border-[#ff8ca5]/[0.12]" />
      <div className="absolute -right-8 -top-16 h-56 w-56 rounded-full border border-[#ff8ca5]/[0.10]" />
      <div className="absolute right-8 -top-7 h-40 w-40 rounded-full border border-[#ff8ca5]/[0.10]" />
      <div className="absolute right-[18%] top-12 h-2 w-2 rounded-full bg-[#ff91aa] shadow-[0_0_15px_#ff527a]" />
      <div className="absolute right-[8%] top-32 h-1.5 w-1.5 rounded-full bg-white/70" />
      <div className="absolute right-[31%] top-28 h-1 w-1 rounded-full bg-[#ff91aa]" />
      <div className="absolute -left-24 bottom-[-140px] h-72 w-72 rounded-full bg-[#a52c65]/[0.14] blur-3xl" />
      <div className="absolute right-[-80px] bottom-[-120px] h-64 w-64 rounded-full bg-[#ff527a]/[0.10] blur-3xl" />
    </div>
  )
}

function OrbitEmblem({ size = 'large' }) {
  const large = size === 'large'

  return (
    <div className={`relative flex shrink-0 items-center justify-center ${large ? 'h-12 w-12' : 'h-9 w-9'}`}>
      <div className="absolute inset-0 rotate-45 rounded-[30%] border border-[#ff8ca5]/50" />
      <div className="absolute inset-[5px] -rotate-12 rounded-full border border-[#ff8ca5]/30" />
      <div className="absolute inset-[10px] rounded-full bg-gradient-to-br from-[#ff91aa]/25 to-[#7b244d]/20" />
      <Orbit size={large ? 23 : 17} className="relative z-10 text-[#ff9bb0]" strokeWidth={1.5} />
      <span className="absolute -right-0.5 top-1 h-1.5 w-1.5 rounded-full bg-[#ff91aa] shadow-[0_0_8px_#ff527a]" />
    </div>
  )
}

function GlassCard({ children, className = '', ...props }) {
  return (
    <section {...props} className={`relative overflow-hidden rounded-[24px] ${glassPanel} ${className}`}>
      {children}
    </section>
  )
}

function SectionHeading({ icon: Icon, title, description, action }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#ff8ca5]/20 bg-[#ff5c7c]/[0.09]">
          <Icon size={17} className="text-[#ff91aa]" />
        </div>
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-white">{title}</h2>
          {description && <p className="mt-0.5 text-[11px] text-[#a995a2]">{description}</p>}
        </div>
      </div>
      {action}
    </div>
  )
}

function AchievementEmblem({ achievement, earned }) {
  const Icon = achievement.icon

  return (
    <div className={`relative flex min-w-0 flex-col items-center overflow-hidden rounded-2xl border p-4 text-center backdrop-blur-lg ${
      earned
        ? 'border-[#ff8ca5]/25 bg-gradient-to-b from-[#ff5c7c]/[0.12] to-white/[0.025]'
        : 'border-white/[0.06] bg-white/[0.02] opacity-45 grayscale'
    }`}>
      {earned && <div className="absolute -right-5 -top-5 h-16 w-16 rounded-full bg-[#ff5c7c]/10 blur-2xl" />}
      <div className={`relative mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border ${
        earned ? 'border-[#ff8ca5]/20 bg-[#ff5c7c]/15' : 'border-white/5 bg-white/5'
      }`}>
        <Icon size={23} className={earned ? 'text-[#ff8ca5]' : 'text-white/40'} />
      </div>
      <h3 className="relative text-sm font-semibold text-white">{achievement.name}</h3>
      <p className="relative mt-1 text-xs leading-relaxed text-[#a995a2]">{achievement.description}</p>
      <span className={`relative mt-3 text-[10px] font-semibold uppercase tracking-wider ${
        earned ? 'text-[#ff8ca5]' : 'text-white/30'
      }`}>
        {earned ? 'Earned' : 'Locked'}
      </span>
    </div>
  )
}

function FriendsSection({
  friends,
  closeFriends,
  closeFriendsSaving,
  onToggleCloseFriend,
  onClose
}) {
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  const filteredFriends = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return friends

    return friends.filter((friend) =>
      `${friend.username || ''} ${friend.profile_name || ''}`.toLowerCase().includes(query)
    )
  }, [friends, search])

  return (
    <GlassCard id="profile-friends-list" className="p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-white">Your friends</h2>
          <p className="mt-1 text-xs text-[#a995a2]">
            {friends.length} accepted {friends.length === 1 ? 'friend' : 'friends'}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close friends list"
          className={`rounded-xl p-2 ${softButton}`}
        >
          <X size={18} />
        </button>
      </div>

      <div className="relative mt-4">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#806f7b]" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search friends..."
          className="h-11 w-full rounded-xl border border-white/10 bg-black/20 pl-9 pr-3 text-sm text-white outline-none placeholder:text-[#806f7b] focus:border-[#ff8ca5]/50"
        />
      </div>

      {filteredFriends.length > 0 ? (
        <div className="mt-3 divide-y divide-white/[0.05]">
          {filteredFriends.map((friend) => {
            const friendId = friend.friend_user_id
            const username = friend.username || 'DAYNIX User'
            const isCloseFriend = closeFriends.includes(friendId)

            return (
              <div
                key={friendId}
                className="flex items-center gap-2 rounded-xl p-3 transition hover:bg-white/[0.035] sm:gap-3"
              >
                <button
                  type="button"
                  onClick={() => navigate(`/user/${friendId}`)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-[#ff8ca5]/30 bg-[#281622]">
                    {friend.avatar_url ? (
                      <img src={friend.avatar_url} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center font-bold text-[#ff8ca5]">
                        {username.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">{username}</p>
                    <p className="truncate text-xs text-[#a995a2]">
                      {friend.profile_name || username}
                    </p>
                  </div>

                  <ChevronRight size={17} className="shrink-0 text-[#806f7b]" />
                </button>

                <button
                  type="button"
                  disabled={closeFriendsSaving}
                  onClick={() => onToggleCloseFriend(friendId)}
                  aria-label={
                    isCloseFriend
                      ? `Remove ${username} from Close Friends`
                      : `Add ${username} to Close Friends`
                  }
                  title={isCloseFriend ? 'Remove from Close Friends' : 'Add to Close Friends'}
                  className={`flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-2 text-[10px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 sm:px-3 ${
                    isCloseFriend
                      ? 'border-[#ff8ca5]/30 bg-[#ff5c7c]/15 text-[#ffb0c0]'
                      : 'border-white/10 bg-white/[0.04] text-[#cbb9c5] hover:border-[#ff8ca5]/30 hover:bg-[#ff5c7c]/10'
                  }`}
                >
                  {closeFriendsSaving ? (
                    <LoaderCircle size={12} className="animate-spin" />
                  ) : (
                    <Users size={12} />
                  )}

                  <span>{isCloseFriend ? 'Added' : 'Add'}</span>
                </button>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="px-5 py-8 text-center">
          <Users size={25} className="mx-auto text-[#ff8ca5]" />
          <p className="mt-3 text-sm font-semibold text-white">
            {friends.length ? 'No matching friends' : 'Your friends list is empty'}
          </p>
          <p className="mt-1 text-xs text-[#a995a2]">
            {friends.length
              ? 'Try another name.'
              : 'Connect with other DAYNIX players to see them here.'}
          </p>

          {!friends.length && (
            <Link
              to="/find-friends"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#ff5c7c] px-4 py-2 text-xs font-semibold text-white"
            >
              Find friends <ArrowUpRight size={14} />
            </Link>
          )}
        </div>
      )}

      <div className="mt-3 border-t border-white/[0.06] pt-3">
        <p className="text-[10px] leading-relaxed text-[#a995a2]">
          <ShieldCheck size={13} className="mr-1 inline text-[#ff8ca5]" />
          Your accepted friends are visible only to you. Use Add or Added to manage your private Close Friends list.
        </p>

        <p className="mt-2 text-[10px] text-[#806f7b]">
          {closeFriends.length} {closeFriends.length === 1 ? 'person' : 'people'} in your Close Friends list.
        </p>
      </div>
    </GlassCard>
  )
}

function AudiencePicker({ value, onChange }) {
  const options = [
    { value: 'public', label: 'Public' },
    { value: 'friends', label: 'Friends' },
    { value: 'close_friends', label: 'Close Friends' }
  ]

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={`rounded-full border px-3 py-2 text-[11px] font-semibold transition ${
            value === option.value
              ? 'border-[#ff8ca5]/50 bg-[#ff5c7c]/20 text-[#ffb0c0]'
              : 'border-white/10 bg-white/[0.035] text-[#a995a2] hover:border-[#ff8ca5]/30'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

function MediaTile({ item, onOpen, onDelete, deleting }) {
  return (
    <div className="group relative aspect-square overflow-hidden rounded-xl border border-white/10 bg-black/20">
      <button type="button" onClick={() => onOpen(item)} className="absolute inset-0 h-full w-full">
        {item.media_type === 'video' ? (
          <div className="relative h-full w-full">
            <video src={item.signedUrl} className="h-full w-full object-cover" muted playsInline preload="metadata" />
            <span className="absolute inset-0 flex items-center justify-center bg-black/15">
              <CirclePlay size={30} className="text-white drop-shadow" />
            </span>
          </div>
        ) : (
          <img src={item.signedUrl} alt={item.caption || 'DAYNIX post'} className="h-full w-full object-cover transition duration-200 group-hover:scale-[1.03]" loading="lazy" />
        )}
      </button>

      <button
        type="button"
        onClick={() => onDelete(item)}
        disabled={deleting}
        aria-label="Delete media"
        className="absolute right-2 top-2 rounded-lg border border-white/15 bg-black/60 p-2 text-white opacity-100 backdrop-blur sm:opacity-0 sm:group-hover:opacity-100"
      >
        {deleting ? <LoaderCircle size={14} className="animate-spin" /> : <Trash2 size={14} />}
      </button>

      <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2 py-1 text-[9px] capitalize text-white/90 backdrop-blur">
        {item.audience === 'close_friends' ? 'Close Friends' : item.audience}
      </span>
    </div>
  )
}

function EmptyContent({ icon: Icon, title, description, action }) {
  return (
    <div className="relative flex min-h-56 flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-white/10 bg-white/[0.018] px-5 py-9 text-center">
      <div className="absolute -top-12 h-32 w-32 rounded-full bg-[#ff5c7c]/[0.07] blur-3xl" />
      <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-[#ff8ca5]/20 bg-[#ff5c7c]/10">
        <Icon size={25} className="text-[#ff8ca5]" />
      </div>
      <h3 className="relative mt-4 text-sm font-semibold text-white">{title}</h3>
      <p className="relative mt-1 max-w-sm text-xs leading-relaxed text-[#a995a2]">{description}</p>
      {action && (
        <span className="relative mt-4 rounded-full border border-[#ff8ca5]/20 bg-[#ff5c7c]/[0.05] px-3 py-1.5 text-[10px] font-semibold text-[#ff8ca5]">
          {action}
        </span>
      )}
    </div>
  )
}

function StatItem({ icon: Icon, value, label, onClick }) {
  const content = (
    <>
      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#ff8ca5]/15 bg-[#ff5c7c]/[0.08]">
        <Icon size={17} className="text-[#ff91aa]" />
      </div>
      <div className="min-w-0">
        <strong className="block text-base font-bold leading-none text-white">{value}</strong>
        <span className="mt-1 block text-[10px] text-[#a995a2]">{label}</span>
      </div>
    </>
  )

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="flex min-w-0 items-center gap-2 rounded-xl p-2 text-left transition hover:bg-white/[0.035] sm:gap-3"
      >
        {content}
      </button>
    )
  }

  return <div className="flex min-w-0 items-center gap-2 rounded-xl p-2 sm:gap-3">{content}</div>
}

export default function Profile() {
  const { user } = useAuth()

  const {
    xp,
    level,
    trophyCount,
    loading: statsLoading
  } = useUserStats()

  const avatarInputRef = useRef(null)
  const bannerInputRef = useRef(null)
  const postInputRef = useRef(null)
  const storyInputRef = useRef(null)
  const selectedMediaUrlRef = useRef(null)

  const [profile, setProfile] = useState(null)
  const [trophies, setTrophies] = useState([])
  const [friends, setFriends] = useState([])

  const [fetching, setFetching] = useState(true)
  const [friendsLoading, setFriendsLoading] = useState(true)
  const [friendsError, setFriendsError] = useState('')
  const [friendsOpen, setFriendsOpen] = useState(false)

  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [uploadingBanner, setUploadingBanner] = useState(false)
  const [removingAvatar, setRemovingAvatar] = useState(false)

  const [avatarPreview, setAvatarPreview] = useState(null)
  const [bannerPreview, setBannerPreview] = useState(null)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('posts')

  const [posts, setPosts] = useState([])
  const [stories, setStories] = useState([])
  const [closeFriends, setCloseFriends] = useState([])
  const [mediaVisibility, setMediaVisibility] = useState('public')
  const [mediaLoading, setMediaLoading] = useState(true)
  const [mediaError, setMediaError] = useState('')
  const [uploadingMedia, setUploadingMedia] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [selectedMediaKind, setSelectedMediaKind] = useState('post')
  const [selectedAudience, setSelectedAudience] = useState('public')
  const [postCaption, setPostCaption] = useState('')
  const [storyView, setStoryView] = useState('active')
  const [storyNow, setStoryNow] = useState(() => Date.now())
  const [mediaViewer, setMediaViewer] = useState(null)
  const [deletingMediaId, setDeletingMediaId] = useState(null)
  const [closeFriendsSaving, setCloseFriendsSaving] = useState(false)

  // LOAD PROFILE, TROPHIES AND FRIENDS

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
            .select('profile_name, username, avatar_url, banner_url')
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
          setError('Unable to load your profile. Check your database setup and refresh.')
        }
      } finally {
        if (active) setFetching(false)
      }

      try {
        const { data, error: friendsLoadError } = await supabase.rpc(
          'get_player_friends',
          { target_user_id: user.id }
        )

        if (friendsLoadError) throw friendsLoadError
        if (active) setFriends(data || [])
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
    return () => { active = false }
  }, [user])

  // LOAD POSTS, STORIES, SETTINGS VISIBILITY AND CLOSE FRIENDS

  useEffect(() => {
    let active = true

    async function loadProfileMedia() {
      if (!user) {
        setMediaLoading(false)
        return
      }

      setMediaLoading(true)
      setMediaError('')

      try {
        const [
          { data: postRows, error: postsError },
          { data: storyRows, error: storiesError },
          { data: settingsRow, error: settingsError },
          { data: closeRows, error: closeError }
        ] = await Promise.all([
          supabase.from('profile_posts').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
          supabase.from('profile_stories').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
          supabase.from('profile_media_settings').select('visibility').eq('user_id', user.id).maybeSingle(),
          supabase.from('close_friends').select('friend_user_id, created_at').eq('user_id', user.id)
        ])

        if (postsError) throw postsError
        if (storiesError) throw storiesError
        if (settingsError) throw settingsError
        if (closeError) throw closeError

        const signRows = async (rows) => Promise.all((rows || []).map(async (item) => {
          const { data, error: signError } = await supabase.storage
            .from('profile-media')
            .createSignedUrl(item.object_path, 60 * 60)

          if (signError) {
            console.warn('Unable to sign media:', signError)
            return { ...item, signedUrl: null }
          }

          return { ...item, signedUrl: data.signedUrl }
        }))

        const [signedPosts, signedStories] = await Promise.all([
          signRows(postRows),
          signRows(storyRows)
        ])

        if (!active) return

        setPosts(signedPosts)
        setStories(signedStories)

        // Read the setting configured in the Settings page.
        // Profile does not provide a second control for this setting.
        setMediaVisibility(settingsRow?.visibility || 'public')

        setCloseFriends((closeRows || []).map((row) => row.friend_user_id))
      } catch (err) {
        console.error('Profile media loading error:', err)
        if (active) setMediaError(err.message || 'Unable to load your posts and stories.')
      } finally {
        if (active) setMediaLoading(false)
      }
    }

    loadProfileMedia()
    return () => { active = false }
  }, [user])

  useEffect(() => () => {
    if (selectedMediaUrlRef.current) URL.revokeObjectURL(selectedMediaUrlRef.current)
  }, [])

  useEffect(() => {
    const intervalId = window.setInterval(() => setStoryNow(Date.now()), 60 * 1000)
    return () => window.clearInterval(intervalId)
  }, [])

  const openMediaPicker = (kind) => {
    setSelectedMediaKind(kind)
    setSelectedFile(null)
    setPostCaption('')
    setSelectedAudience('public')

    if (selectedMediaUrlRef.current) {
      URL.revokeObjectURL(selectedMediaUrlRef.current)
      selectedMediaUrlRef.current = null
    }

    if (kind === 'post') postInputRef.current?.click()
    else storyInputRef.current?.click()
  }

  const handleMediaSelected = (event, kind) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!ALLOWED_MEDIA_TYPES.includes(file.type)) {
      setMediaError('Choose a JPG, PNG, WEBP, MP4, WEBM or MOV file.')
      return
    }

    if (file.size > MAX_MEDIA_FILE_SIZE) {
      setMediaError('Media must be 50 MB or smaller.')
      return
    }

    if (selectedMediaUrlRef.current) URL.revokeObjectURL(selectedMediaUrlRef.current)

    selectedMediaUrlRef.current = URL.createObjectURL(file)
    setMediaError('')
    setSelectedMediaKind(kind)
    setSelectedFile(file)
    setSelectedAudience('public')
    setPostCaption('')
  }

  const publishSelectedMedia = async () => {
    if (!user || !selectedFile || uploadingMedia) return

    setUploadingMedia(true)
    setMediaError('')

    const table = selectedMediaKind === 'post' ? 'profile_posts' : 'profile_stories'
    const folder = selectedMediaKind === 'post' ? 'posts' : 'stories'
    const extension = selectedFile.name.split('.').pop()?.toLowerCase() || 'bin'
    const objectPath = `${user.id}/${folder}/${crypto.randomUUID()}.${extension}`

    let uploaded = false
    let insertedRowId = null

    try {
      const { error: uploadError } = await supabase.storage
        .from('profile-media')
        .upload(objectPath, selectedFile, {
          cacheControl: '3600',
          upsert: false,
          contentType: selectedFile.type
        })

      if (uploadError) throw uploadError
      uploaded = true

      const row = {
        user_id: user.id,
        object_path: objectPath,
        media_type: selectedFile.type.startsWith('video/') ? 'video' : 'image',
        audience: selectedAudience,
        ...(selectedMediaKind === 'post'
          ? { caption: postCaption.trim() || null }
          : {})
      }

      const { data: inserted, error: insertError } = await supabase
        .from(table)
        .insert(row)
        .select('*')
        .single()

      if (insertError) throw insertError
      insertedRowId = inserted.id

      const { data: signed, error: signedError } = await supabase.storage
        .from('profile-media')
        .createSignedUrl(objectPath, 60 * 60)

      if (signedError) throw signedError

      const savedItem = { ...inserted, signedUrl: signed.signedUrl }

      if (selectedMediaKind === 'post') {
        setPosts((previous) => [savedItem, ...previous])
        setActiveTab('posts')
      } else {
        setStories((previous) => [savedItem, ...previous])
        setActiveTab('stories')
        setStoryView('active')
      }

      setSelectedFile(null)
      setPostCaption('')

      if (selectedMediaUrlRef.current) URL.revokeObjectURL(selectedMediaUrlRef.current)
      selectedMediaUrlRef.current = null
    } catch (err) {
      console.error('Media publishing error:', err)

      if (insertedRowId) {
        const { error: rowCleanupError } = await supabase
          .from(table)
          .delete()
          .eq('id', insertedRowId)
          .eq('user_id', user.id)

        if (rowCleanupError) console.warn('Media row rollback failed:', rowCleanupError)
      }

      if (uploaded) {
        const { error: cleanupError } = await supabase.storage
          .from('profile-media')
          .remove([objectPath])

        if (cleanupError) console.warn('Uploaded media cleanup failed:', cleanupError)
      }

      setMediaError(err.message || 'Unable to publish this media. Please try again.')
    } finally {
      setUploadingMedia(false)
    }
  }

  const deleteProfileMedia = async (item, kind) => {
    if (!item || deletingMediaId) return
    if (!window.confirm('Delete this media permanently?')) return

    setDeletingMediaId(item.id)
    setMediaError('')

    const table = kind === 'post' ? 'profile_posts' : 'profile_stories'

    try {
      const { error: rowError } = await supabase
        .from(table)
        .delete()
        .eq('id', item.id)
        .eq('user_id', user.id)

      if (rowError) throw rowError

      const { error: storageError } = await supabase.storage
        .from('profile-media')
        .remove([item.object_path])

      if (storageError) console.warn('Media object cleanup failed:', storageError)

      if (kind === 'post') {
        setPosts((previous) => previous.filter((post) => post.id !== item.id))
      } else {
        setStories((previous) => previous.filter((story) => story.id !== item.id))
      }

      if (mediaViewer?.id === item.id) setMediaViewer(null)
    } catch (err) {
      console.error('Media deletion error:', err)
      setMediaError(err.message || 'Unable to delete this media.')
    } finally {
      setDeletingMediaId(null)
    }
  }

  const toggleCloseFriend = async (friendId) => {
    if (!user || closeFriendsSaving || !friendId) return

    setCloseFriendsSaving(true)
    setMediaError('')

    const alreadyAdded = closeFriends.includes(friendId)

    try {
      if (alreadyAdded) {
        const { error: deleteError } = await supabase
          .from('close_friends')
          .delete()
          .eq('user_id', user.id)
          .eq('friend_user_id', friendId)

        if (deleteError) throw deleteError

        setCloseFriends((previous) => previous.filter((id) => id !== friendId))
      } else {
        const { error: insertError } = await supabase
          .from('close_friends')
          .insert({ user_id: user.id, friend_user_id: friendId })

        if (insertError) throw insertError

        setCloseFriends((previous) => [...previous, friendId])
      }
    } catch (err) {
      console.error('Close Friends update error:', err)
      setMediaError(err.message || 'Unable to update Close Friends.')
    } finally {
      setCloseFriendsSaving(false)
    }
  }

  const activeStories = stories.filter(
    (story) => new Date(story.expires_at).getTime() > storyNow
  )

  const archivedStories = stories.filter(
    (story) => new Date(story.expires_at).getTime() <= storyNow
  )

  // AVATAR AND BANNER UPLOADS (EXISTING FUNCTIONALITY)

  const validateImage = (file) => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      throw new Error('Please select a JPG, PNG or WEBP image.')
    }

    if (file.size > MAX_FILE_SIZE) {
      throw new Error('Please choose an image smaller than 2 MB.')
    }
  }

  const uploadProfileImage = async (file, type) => {
    if (!file || !user) return

    try {
      validateImage(file)
    } catch (validationError) {
      setError(validationError.message)
      return
    }

    setError('')

    const isBanner = type === 'banner'
    const setUploading = isBanner ? setUploadingBanner : setUploadingAvatar
    const setPreview = isBanner ? setBannerPreview : setAvatarPreview
    const column = isBanner ? 'banner_url' : 'avatar_url'
    const oldUrl = isBanner ? profile?.banner_url : profile?.avatar_url
    const previewUrl = URL.createObjectURL(file)

    setPreview(previewUrl)
    setUploading(true)

    try {
      const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
      const filePath = `${user.id}/${type}-${Date.now()}.${extension}`

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
          contentType: file.type
        })

      if (uploadError) throw uploadError

      const { data } = supabase.storage.from('avatars').getPublicUrl(filePath)
      const newUrl = data.publicUrl

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ [column]: newUrl })
        .eq('id', user.id)

      if (updateError) {
        await supabase.storage.from('avatars').remove([filePath])
        throw updateError
      }

      setProfile((previous) => ({ ...previous, [column]: newUrl }))
      setPreview(null)
      URL.revokeObjectURL(previewUrl)

      const oldPath = getStoragePath(oldUrl)

      if (oldPath) {
        const { error: cleanupError } = await supabase.storage
          .from('avatars')
          .remove([oldPath])

        if (cleanupError) console.warn('Old image cleanup failed:', cleanupError)
      }
    } catch (err) {
      console.error(`${type} upload error:`, err)
      setPreview(null)
      URL.revokeObjectURL(previewUrl)
      setError(err.message || `Unable to upload your ${type}.`)
    } finally {
      setUploading(false)
    }
  }

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file) await uploadProfileImage(file, 'avatar')
  }

  const handleBannerChange = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file) await uploadProfileImage(file, 'banner')
  }

  const handleRemoveAvatar = async () => {
    if (!user || !profile?.avatar_url || removingAvatar) return

    if (!window.confirm('Are you sure you want to remove your profile picture?')) return

    setRemovingAvatar(true)
    setError('')

    try {
      const oldPath = getStoragePath(profile.avatar_url)

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: null })
        .eq('id', user.id)

      if (updateError) throw updateError

      setProfile((previous) => ({ ...previous, avatar_url: null }))

      if (oldPath) {
        const { error: storageError } = await supabase.storage
          .from('avatars')
          .remove([oldPath])

        if (storageError) console.warn('Avatar cleanup failed:', storageError)
      }
    } catch (err) {
      console.error('Avatar removal error:', err)
      setError(err.message || 'Unable to remove your profile picture.')
    } finally {
      setRemovingAvatar(false)
    }
  }

  const handleShare = async () => {
    const url = window.location.origin + `/user/${user?.id}`

    try {
      if (navigator.share) {
        await navigator.share({
          title: 'My DAYNIX Profile',
          text: 'Check out my DAYNIX profile!',
          url
        })
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url)
        window.alert('Profile link copied!')
      } else {
        window.prompt('Copy your profile link:', url)
      }
    } catch (err) {
      if (err.name !== 'AbortError') console.error('Share error:', err)
    }
  }

  const earnedTrophyKeys = new Set(trophies.map((item) => item.trophy_key))
  const displayProfileName = profile?.profile_name || 'Profile Name'
  const displayUsername = profile?.username || 'Your Username'
  const currentAvatar = avatarPreview || profile?.avatar_url || null
  const currentBanner = bannerPreview || profile?.banner_url || null

  const currentLevel = Number(level || 1)
  const totalXp = Number(xp || 0)
  const currentLevelXp = 100 * Math.pow(currentLevel - 1, 2)
  const nextLevelXp = 100 * Math.pow(currentLevel, 2)
  const levelRange = Math.max(1, nextLevelXp - currentLevelXp)

  const levelProgress = Math.min(
    100,
    Math.max(0, ((totalXp - currentLevelXp) / levelRange) * 100)
  )

  const earnedEmblems = ACHIEVEMENTS.filter(
    (item) => earnedTrophyKeys.has(item.key)
  ).length

  if (fetching) {
    return (
      <div className="mx-auto max-w-7xl space-y-5 p-4 pb-28 md:p-8">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64 w-full rounded-3xl" />
        <Skeleton className="h-14 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    )
  }

  return (
    <div className="relative mx-auto max-w-7xl space-y-4 overflow-hidden px-3 pb-28 pt-3 sm:px-5 md:space-y-5 md:px-8">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-40 top-32 h-96 w-96 rounded-full bg-[#8f2456]/[0.08] blur-[100px]" />
        <div className="absolute -right-40 top-1/3 h-96 w-96 rounded-full bg-[#ff527a]/[0.055] blur-[100px]" />
      </div>

      {/* TOP BAR */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <OrbitEmblem size="small" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#ff91aa]">
              Your personal universe
            </p>
          </div>
          <h1 className="mt-1 text-2xl font-display font-bold tracking-tight text-white md:text-3xl">
            Profile
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <FriendRequestBadge />
          <Link to="/settings" aria-label="Settings" className={`flex h-10 w-10 items-center justify-center rounded-xl ${softButton}`}>
            <Settings2 size={19} />
          </Link>
        </div>
      </div>

      {/* PROFILE COVER AND IDENTITY */}
      <GlassCard className="rounded-[26px]">
        <div className="relative">
          <div className="group relative h-36 overflow-hidden sm:h-44 md:h-56">
            {currentBanner ? (
              <img src={currentBanner} alt="Profile cover" className="h-full w-full object-cover" />
            ) : (
              <div className="relative h-full w-full overflow-hidden bg-[radial-gradient(ellipse_at_78%_18%,rgba(255,92,124,0.35),transparent_34%),linear-gradient(120deg,#10070e,#321326_50%,#10070e)]">
                <OrbitDecoration />
                <div className="absolute bottom-5 left-5 flex items-center gap-2">
                  <OrbitEmblem />
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#ffb0c0]">DAYNIX</p>
                    <p className="mt-0.5 text-[9px] tracking-[0.18em] text-white/40">YOUR JOURNEY · YOUR ORBIT</p>
                  </div>
                </div>
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-[#170d18] via-transparent to-black/10" />

            <button
              type="button"
              onClick={() => bannerInputRef.current?.click()}
              disabled={uploadingBanner}
              className="absolute right-3 top-3 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-[11px] font-semibold text-white backdrop-blur-xl transition hover:border-[#ff8ca5]/50 hover:bg-black/60 disabled:opacity-50"
            >
              {uploadingBanner ? <LoaderCircle size={14} className="animate-spin" /> : <Camera size={14} />}
              <span className="hidden sm:inline">Edit cover</span>
              <span className="sm:hidden">Cover</span>
            </button>

            <input ref={bannerInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleBannerChange} className="hidden" />

            {uploadingBanner && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-xs text-white">
                <LoaderCircle size={18} className="mr-2 animate-spin" />
                Uploading cover...
              </div>
            )}
          </div>

          <div className="relative px-4 pb-5 sm:px-6 md:px-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="-mt-12 flex shrink-0 items-end sm:-mt-16 md:-mt-[72px]">
                <div className="relative flex h-28 w-28 items-center justify-center sm:h-32 sm:w-32 md:h-40 md:w-40">
                  <div className="absolute inset-0 rotate-[-25deg] rounded-[34%] border border-[#ff8ca5]/70 shadow-[0_0_18px_rgba(255,92,124,0.13)]" />
                  <div className="absolute inset-[5px] rotate-[18deg] rounded-[34%] border border-[#ff8ca5]/35" />
                  <div className="absolute -right-0.5 top-5 h-2 w-2 rounded-full bg-[#ff91aa] shadow-[0_0_12px_#ff527a]" />
                  <div className="absolute -left-0.5 bottom-5 h-1.5 w-1.5 rounded-full bg-white/70" />

                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    disabled={uploadingAvatar || removingAvatar}
                    aria-label="Change profile picture"
                    className="group relative h-[84px] w-[84px] overflow-hidden rounded-full border-[4px] border-[#170d18] bg-[#281622] shadow-[0_0_0_2px_#ff8ca5,0_0_25px_rgba(255,82,122,0.22)] sm:h-24 sm:w-24 md:h-32 md:w-32"
                  >
                    {currentAvatar ? (
                      <img src={currentAvatar} alt="Your profile picture" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <UserRound size={42} className="text-[#ff8ca5]" />
                      </div>
                    )}
                    <span className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition group-hover:opacity-100">
                      <Camera size={23} className="text-white" />
                    </span>
                    {uploadingAvatar && (
                      <span className="absolute inset-0 flex items-center justify-center bg-black/60">
                        <LoaderCircle size={23} className="animate-spin text-white" />
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    aria-label="Upload avatar"
                    disabled={uploadingAvatar || removingAvatar}
                    className="absolute bottom-1 right-0 flex h-8 w-8 items-center justify-center rounded-full border-[3px] border-[#170d18] bg-gradient-to-br from-[#ff7897] to-[#d93668] text-white shadow-lg"
                  >
                    <Camera size={13} />
                  </button>

                  <input ref={avatarInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAvatarChange} className="hidden" />
                </div>
              </div>

              <div className="min-w-0 flex-1 pb-1 pt-1 sm:pb-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="break-all text-xl font-display font-bold text-white md:text-2xl">{displayUsername}</h2>
                  <ShieldCheck size={17} className="shrink-0 text-[#ff8ca5]" />
                </div>
                <p className="mt-1 truncate text-xs text-[#b9a8b3] sm:text-sm">{displayProfileName}</p>
                <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#ff8ca5]/20 bg-[#ff5c7c]/[0.07] px-2.5 py-1">
                  <Star size={10} className="text-[#ff91aa]" />
                  <span className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#ffb0c0]">
                    Level {currentLevel} explorer
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2 pb-1 sm:pb-2">
                <Link to="/settings" className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#ff8ca5]/30 bg-[#ff5c7c]/[0.10] px-3 text-[11px] font-semibold text-[#ffb0c0] transition hover:bg-[#ff5c7c]/20">
                  <Pencil size={13} /> Edit Profile
                </Link>
                <button type="button" onClick={handleShare} className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-[11px] font-semibold ${softButton}`}>
                  <Share2 size={13} /> Share
                </button>
              </div>
            </div>

            {profile?.avatar_url && (
              <button
                type="button"
                onClick={handleRemoveAvatar}
                disabled={removingAvatar || uploadingAvatar}
                className="mt-2 inline-flex items-center gap-1 text-[10px] text-[#806f7b] transition hover:text-red-400 disabled:opacity-50"
              >
                {removingAvatar ? <LoaderCircle size={11} className="animate-spin" /> : <Trash2 size={11} />}
                Remove profile picture
              </button>
            )}

            {error && (
              <div className="mt-3 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                {error}
              </div>
            )}

            <div className="mt-5 grid grid-cols-2 gap-2 border-t border-white/[0.07] pt-4 sm:grid-cols-4 sm:gap-3">
              <StatItem
                icon={Users}
                value={friendsLoading ? '—' : friends.length}
                label="Friends"
                onClick={() => {
                  if (!friendsLoading && !friendsError) setFriendsOpen((value) => !value)
                }}
              />
              <StatItem icon={Trophy} value={trophyCount ?? trophies.length} label="Trophies" />
              <StatItem icon={Star} value={currentLevel} label="Level" />
              <StatItem icon={Gem} value={earnedEmblems} label="Emblems" />
            </div>

            <div className="mt-4 rounded-2xl border border-[#ff8ca5]/15 bg-gradient-to-r from-[#ff5c7c]/[0.07] to-transparent p-3.5 sm:p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#ff5c7c]/15">
                    <Zap size={16} className="text-[#ff91aa]" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">Your level journey</p>
                    <p className="text-[10px] text-[#a995a2]">Personal progress</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-[#ff91aa]">LV {currentLevel}</span>
              </div>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#321725]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#ff527a] via-[#ff7897] to-[#ffb0c0] shadow-[0_0_12px_rgba(255,82,122,0.3)] transition-all duration-700"
                  style={{ width: `${levelProgress}%` }}
                />
              </div>

              <div className="mt-2 flex items-center justify-between text-[10px] text-[#a995a2]">
                <span>{statsLoading ? 'Calculating...' : `${Math.round(levelProgress)}% completed`}</span>
                <span>{Math.max(0, nextLevelXp - totalXp).toLocaleString()} XP to next level</span>
              </div>
              <p className="mt-2 text-[10px] text-[#806f7b]">{totalXp.toLocaleString()} total XP earned</p>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* FRIENDS PANEL */}
      {friendsOpen && !friendsLoading && !friendsError && (
        <FriendsSection
          friends={friends}
          closeFriends={closeFriends}
          closeFriendsSaving={closeFriendsSaving}
          onToggleCloseFriend={toggleCloseFriend}
          onClose={() => setFriendsOpen(false)}
        />
      )}

      {friendsError && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {friendsError}
        </div>
      )}

      {mediaError && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {mediaError}
        </div>
      )}

      {/* STORIES STRIP */}
      <GlassCard className="p-4 sm:p-5">
        <SectionHeading
          icon={CirclePlay}
          title="Stories"
          description="Your moments, collected in one place"
          action={
            <button
              type="button"
              onClick={() => setActiveTab('stories')}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#ff91aa] hover:text-white"
            >
              View <ArrowUpRight size={13} />
            </button>
          }
        />

        <input
          ref={storyInputRef}
          type="file"
          accept={MEDIA_ACCEPT}
          onChange={(event) => handleMediaSelected(event, 'story')}
          className="hidden"
        />

        <div className="flex items-center gap-3 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => openMediaPicker('story')}
            className="flex w-[76px] shrink-0 flex-col items-center gap-2 text-center"
          >
            <span className="flex h-[66px] w-[66px] items-center justify-center rounded-full border-2 border-dashed border-[#ff8ca5]/55 bg-[#ff5c7c]/[0.09] text-[#ff91aa]">
              <Plus size={23} />
            </span>
            <span className="text-[10px] font-semibold text-white">Add story</span>
          </button>

          {activeStories.slice(0, 12).map((story) => (
            <button
              key={story.id}
              type="button"
              onClick={() => setMediaViewer({ ...story, mediaKind: 'story' })}
              className="flex w-[76px] shrink-0 flex-col items-center gap-2 text-center"
            >
              <span className="h-[66px] w-[66px] overflow-hidden rounded-full border-2 border-[#ff8ca5] p-0.5">
                <span className="block h-full w-full overflow-hidden rounded-full bg-[#281622]">
                  {story.signedUrl && (
                    story.media_type === 'video'
                      ? <video src={story.signedUrl} className="h-full w-full object-cover" muted />
                      : <img src={story.signedUrl} alt="Story" className="h-full w-full object-cover" />
                  )}
                </span>
              </span>
              <span className="max-w-full truncate text-[10px] text-[#cbb9c5]">Your story</span>
            </button>
          ))}

          {!activeStories.length && (
            <p className="py-3 text-xs text-[#a995a2]">No active stories yet. Add your first moment.</p>
          )}
        </div>
      </GlassCard>

      {/* CONTENT TABS */}
      <GlassCard className="rounded-[24px]">
        <div className="grid grid-cols-4 border-b border-white/[0.07]">
          {TABS.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex min-w-0 items-center justify-center gap-1.5 px-1 py-4 text-[11px] font-semibold transition sm:gap-2 sm:text-xs ${
                  active
                    ? 'bg-gradient-to-b from-[#ff5c7c]/[0.13] to-transparent text-[#ff91aa]'
                    : 'text-[#a995a2] hover:bg-white/[0.025] hover:text-white'
                }`}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
                {active && (
                  <span className="absolute bottom-0 left-1/4 right-1/4 h-0.5 rounded-full bg-gradient-to-r from-[#ff527a] to-[#ffb0c0]" />
                )}
              </button>
            )
          })}
        </div>

        <div className="p-4 sm:p-5">
          {/* POSTS */}
          {activeTab === 'posts' && (
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-white">Your posts</h3>
                  <p className="mt-1 text-[11px] text-[#a995a2]">A collection of moments from your journey</p>
                </div>
                <button
                  type="button"
                  onClick={() => openMediaPicker('post')}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#ff527a] to-[#d93668] px-3.5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-[#ff527a]/10"
                >
                  <Plus size={15} /> Create post
                </button>
              </div>

              <input
                ref={postInputRef}
                type="file"
                accept={MEDIA_ACCEPT}
                onChange={(event) => handleMediaSelected(event, 'post')}
                className="hidden"
              />

              {mediaLoading ? (
                <div className="py-12 text-center text-xs text-[#a995a2]">Loading posts...</div>
              ) : posts.length ? (
                <div className="grid grid-cols-3 gap-1.5 sm:gap-3">
                  {posts.map((post) => (
                    <MediaTile
                      key={post.id}
                      item={post}
                      onOpen={(item) => setMediaViewer({ ...item, mediaKind: 'post' })}
                      onDelete={(item) => deleteProfileMedia(item, 'post')}
                      deleting={deletingMediaId === post.id}
                    />
                  ))}
                </div>
              ) : (
                <EmptyContent
                  icon={ImagePlus}
                  title="Your gallery is waiting"
                  description="Share a photo or video from your DAYNIX journey. Your published posts will appear here."
                  action="No posts yet"
                />
              )}
            </div>
          )}

          {/* STORIES */}
          {activeTab === 'stories' && (
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-white">Stories & archive</h3>
                  <p className="mt-1 text-[11px] text-[#a995a2]">
                    Stories expire after 24 hours and remain in your private archive
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openMediaPicker('story')}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#ff527a] to-[#d93668] px-3.5 py-2.5 text-xs font-semibold text-white"
                >
                  <Plus size={15} /> Add story
                </button>
              </div>

              <div className="mb-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setStoryView('active')}
                  className={`rounded-full px-3 py-2 text-[11px] font-semibold ${
                    storyView === 'active' ? 'bg-[#ff5c7c]/20 text-[#ffb0c0]' : 'bg-white/[0.04] text-[#a995a2]'
                  }`}
                >
                  Active ({activeStories.length})
                </button>
                <button
                  type="button"
                  onClick={() => setStoryView('archive')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-semibold ${
                    storyView === 'archive' ? 'bg-[#ff5c7c]/20 text-[#ffb0c0]' : 'bg-white/[0.04] text-[#a995a2]'
                  }`}
                >
                  <Archive size={12} /> Archive ({archivedStories.length})
                </button>
              </div>

              {mediaLoading ? (
                <div className="py-12 text-center text-xs text-[#a995a2]">Loading stories...</div>
              ) : (storyView === 'active' ? activeStories : archivedStories).length ? (
                <div className="grid grid-cols-3 gap-1.5 sm:gap-3">
                  {(storyView === 'active' ? activeStories : archivedStories).map((story) => (
                    <MediaTile
                      key={story.id}
                      item={story}
                      onOpen={(item) => setMediaViewer({ ...item, mediaKind: 'story' })}
                      onDelete={(item) => deleteProfileMedia(item, 'story')}
                      deleting={deletingMediaId === story.id}
                    />
                  ))}
                </div>
              ) : (
                <EmptyContent
                  icon={storyView === 'active' ? CirclePlay : Archive}
                  title={storyView === 'active' ? 'No active stories' : 'Your archive is empty'}
                  description={
                    storyView === 'active'
                      ? 'Add a photo or video to share a moment for the next 24 hours.'
                      : 'Expired stories stay here privately so you can revisit them.'
                  }
                />
              )}
            </div>
          )}

          {/* AWARDS */}
          {activeTab === 'awards' && (
            <div className="space-y-5">
              <div>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-white">Trophy collection</h3>
                    <p className="mt-1 text-xs text-[#a995a2]">Milestones earned along your journey.</p>
                  </div>
                  <span className="shrink-0 rounded-full border border-[#ff8ca5]/20 bg-[#ff5c7c]/10 px-2.5 py-1 text-[10px] font-semibold text-[#ff91aa]">
                    {trophies.length} earned
                  </span>
                </div>

                {trophies.length > 0 ? (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {trophies.map((item, index) => (
                      <div
                        key={`${item.trophy_key}-${index}`}
                        className="relative flex min-w-0 flex-col items-center overflow-hidden rounded-2xl border border-[#ff8ca5]/15 bg-white/[0.025] p-3 text-center backdrop-blur-lg"
                      >
                        <div className="absolute -right-5 -top-5 h-16 w-16 rounded-full bg-[#ff5c7c]/[0.08] blur-2xl" />
                        <div className="relative mb-2 flex h-11 w-11 items-center justify-center rounded-xl border border-[#ff8ca5]/15 bg-[#ff5c7c]/10">
                          <Award size={21} className="text-[#ff8ca5]" />
                        </div>
                        <h4 className="relative break-words text-xs font-semibold text-white">
                          {item.trophies?.name || item.trophy_key}
                        </h4>
                        <p className="relative mt-1 line-clamp-2 text-[10px] text-[#a995a2]">
                          {item.trophies?.description || 'Achievement unlocked'}
                        </p>
                        {item.earned_date && (
                          <p className="relative mt-2 text-[9px] text-[#806f7b]">
                            {new Date(item.earned_date).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyContent
                    icon={Trophy}
                    title="Your trophy shelf is waiting"
                    description="Keep completing your tracks to earn your first trophy."
                  />
                )}
              </div>

              <div>
                <h3 className="mb-1 text-sm font-semibold text-white">Achievement emblems</h3>
                <p className="mb-3 text-xs text-[#a995a2]">Small wins deserve recognition.</p>
                <div className="grid grid-cols-2 gap-3">
                  {ACHIEVEMENTS.map((achievement) => (
                    <AchievementEmblem
                      key={achievement.key}
                      achievement={achievement}
                      earned={earnedTrophyKeys.has(achievement.key)}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STATS */}
          {activeTab === 'stats' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  { label: 'Total XP', value: totalXp.toLocaleString(), icon: Zap },
                  { label: 'Level', value: currentLevel, icon: ShieldCheck },
                  { label: 'Trophies', value: trophyCount ?? trophies.length, icon: Trophy },
                  { label: 'Friends', value: friendsLoading ? '—' : friends.length, icon: Users },
                  { label: 'Emblems', value: earnedEmblems, icon: Gem }
                ].map((stat) => {
                  const Icon = stat.icon

                  return (
                    <div key={stat.label} className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 backdrop-blur-lg">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ff5c7c]/10">
                        <Icon size={18} className="text-[#ff8ca5]" />
                      </div>
                      <p className="mt-3 text-xl font-bold text-white">{stat.value}</p>
                      <p className="mt-1 text-[11px] text-[#a995a2]">{stat.label}</p>
                    </div>
                  )
                })}
              </div>

              <div className="rounded-2xl border border-[#ff8ca5]/15 bg-gradient-to-r from-[#ff5c7c]/[0.08] to-transparent p-4">
                <div className="flex items-center gap-2">
                  <Zap size={17} className="text-[#ff8ca5]" />
                  <p className="text-sm font-semibold text-white">Level {currentLevel} progress</p>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#321725]">
                  <div className="h-full rounded-full bg-gradient-to-r from-[#ff527a] to-[#ffb0c0]" style={{ width: `${levelProgress}%` }} />
                </div>
                <p className="mt-2 text-xs text-[#a995a2]">
                  {Math.round(levelProgress)}% completed toward your next level.
                </p>
              </div>
            </div>
          )}
        </div>
      </GlassCard>

      {/* MEDIA COMPOSER */}
      {selectedFile && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Create ${selectedMediaKind}`}
        >
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#ff8ca5]/20 bg-[#170d18] p-4 shadow-2xl sm:p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white">
                  Create {selectedMediaKind === 'post' ? 'post' : 'story'}
                </h2>
                <p className="mt-1 text-[11px] text-[#a995a2]">
                  Choose who can view this {selectedMediaKind}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (uploadingMedia) return
                  setSelectedFile(null)
                  if (selectedMediaUrlRef.current) URL.revokeObjectURL(selectedMediaUrlRef.current)
                  selectedMediaUrlRef.current = null
                }}
                disabled={uploadingMedia}
                className="rounded-xl p-2 text-[#a995a2] hover:bg-white/5 disabled:opacity-50"
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            <div className="mb-4 max-h-[48vh] overflow-hidden rounded-2xl bg-black/30">
              {selectedFile.type.startsWith('video/') ? (
                <video src={selectedMediaUrlRef.current || ''} controls className="max-h-[48vh] w-full object-contain" />
              ) : (
                <img src={selectedMediaUrlRef.current || ''} alt="Selected media preview" className="max-h-[48vh] w-full object-contain" />
              )}
            </div>

            {selectedMediaKind === 'post' && (
              <textarea
                value={postCaption}
                onChange={(event) => setPostCaption(event.target.value)}
                maxLength={1000}
                rows={3}
                placeholder="Write a caption..."
                className="mb-4 w-full resize-none rounded-xl border border-white/10 bg-black/20 p-3 text-sm text-white outline-none placeholder:text-[#806f7b] focus:border-[#ff8ca5]/40"
              />
            )}

            <p className="mb-2 text-xs font-semibold text-white">Audience</p>
            <AudiencePicker value={selectedAudience} onChange={setSelectedAudience} />

            <p className="mt-2 text-[10px] text-[#806f7b]">
              Your global media setting is currently {mediaVisibility}. It may further restrict the audience selected here.
            </p>

            {mediaError && <p className="mt-3 text-xs text-red-300">{mediaError}</p>}

            <button
              type="button"
              onClick={publishSelectedMedia}
              disabled={uploadingMedia}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#ff527a] to-[#d93668] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
            >
              {uploadingMedia ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" /> Publishing...
                </>
              ) : (
                <>
                  <ImagePlus size={16} /> Publish {selectedMediaKind}
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* MEDIA VIEWER */}
      {mediaViewer && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-3"
          role="dialog"
          aria-modal="true"
          aria-label="View media"
          onClick={() => setMediaViewer(null)}
        >
          <div className="relative w-full max-w-3xl" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              onClick={() => setMediaViewer(null)}
              className="absolute -top-11 right-0 rounded-xl bg-white/10 p-2 text-white"
              aria-label="Close viewer"
            >
              <X size={20} />
            </button>

            <div className="max-h-[78vh] overflow-hidden rounded-2xl bg-black">
              {mediaViewer.media_type === 'video' ? (
                <video src={mediaViewer.signedUrl} controls autoPlay className="max-h-[78vh] w-full object-contain" />
              ) : (
                <img src={mediaViewer.signedUrl} alt={mediaViewer.caption || 'DAYNIX media'} className="max-h-[78vh] w-full object-contain" />
              )}
            </div>

            {mediaViewer.caption && <p className="mt-3 text-sm text-white">{mediaViewer.caption}</p>}
            <p className="mt-1 text-[10px] text-[#a995a2]">
              {mediaViewer.audience === 'close_friends' ? 'Close Friends' : mediaViewer.audience}
              {' · '}
              {new Date(mediaViewer.created_at).toLocaleString()}
            </p>
          </div>
        </div>
      )}

      {/* MOTIVATION */}
      <div className="relative flex items-center gap-3 overflow-hidden rounded-2xl border border-[#ff8ca5]/15 bg-gradient-to-r from-[#21101e]/90 to-[#120a15]/90 p-4 shadow-[0_10px_35px_rgba(0,0,0,0.18)] backdrop-blur-xl">
        <div className="absolute -right-8 -top-12 h-28 w-28 rounded-full bg-[#ff5c7c]/[0.10] blur-3xl" />
        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#ff8ca5]/15 bg-[#ff5c7c]/10">
          <Sparkles size={20} className="text-[#ff8ca5]" />
        </div>
        <div className="relative min-w-0 flex-1">
          <p className="text-sm font-semibold text-white">Progress is built one day at a time.</p>
          <p className="mt-1 text-xs text-[#a995a2]">Keep showing up. Every consistent day counts.</p>
        </div>
        <Link
          to="/dashboard"
          aria-label="Continue your journey"
          className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#ff8ca5]/20 text-[#ff8ca5] transition hover:bg-[#ff5c7c]/10"
        >
          <ArrowUpRight size={17} />
        </Link>
      </div>
    </div>
  )
}
