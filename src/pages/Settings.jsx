import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  UserRound,
  AtSign,
  ShieldCheck,
  LoaderCircle,
  ArrowLeft,
  Globe2,
  Users,
  Save,
  CheckCircle2,
  Mail,
  LockKeyhole,
  Sparkles,
  ChevronRight,
  Settings2,
  Crown,
  Eye,
  X
} from 'lucide-react'

import { supabase } from '../lib/supabaseClient'
import useAuth from '../hooks/useAuth'
import { toast } from '../components/ui/Toast'

// ======================================================
// GLASS CARD
// ======================================================

function GlassCard({ children, className = '' }) {
  return (
    <section
      className={`
        relative isolate overflow-hidden rounded-3xl
        border border-white/[0.13]
        bg-[rgba(30,13,29,0.37)]
        shadow-[0_20px_70px_rgba(0,0,0,0.30)]
        backdrop-blur-2xl
        ${className}
      `}
    >
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-white/[0.10] via-white/[0.025] to-[#ff5c7c]/[0.065]" />

      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent" />

      {children}
    </section>
  )
}

// ======================================================
// SECTION HEADER
// ======================================================

function SectionHeader({ icon: Icon, title, description }) {
  return (
    <div className="mb-7 flex items-center gap-4">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#ff8ca5]/25 bg-[#ff5c7c]/10 shadow-[0_0_25px_rgba(255,92,124,0.10)]">
        <Icon size={21} className="text-[#ff91aa]" />
      </div>

      <div className="min-w-0 flex-1">
        <h2 className="font-display text-lg font-semibold text-white md:text-xl">
          {title}
        </h2>

        <p className="mt-1 text-xs leading-relaxed text-[#c0adba]">
          {description}
        </p>
      </div>
    </div>
  )
}

// ======================================================
// GLASS INPUT
// ======================================================

function GlassInput({
  label,
  icon: Icon,
  value,
  onChange,
  placeholder,
  type = 'text',
  disabled = false,
  readOnly = false,
  maxLength
}) {
  return (
    <div className="min-w-0">
      <label className="mb-2 block text-sm font-medium text-[#e8d9e1]">
        {label}
      </label>

      <div className="group relative">
        <Icon
          size={17}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a995a2] transition-colors group-focus-within:text-[#ff91aa]"
        />

        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          readOnly={readOnly}
          maxLength={maxLength}
          className={`
            h-12 w-full rounded-xl
            border border-white/[0.12]
            bg-[rgba(7,4,10,0.34)]
            pl-11 pr-4
            text-sm text-white outline-none
            placeholder:text-[#8c7887]
            transition-all duration-200
            focus:border-[#ff5c7c]/65
            focus:bg-[#ff5c7c]/[0.055]
            focus:ring-2 focus:ring-[#ff5c7c]/10
            ${disabled || readOnly ? 'cursor-not-allowed opacity-55' : ''}
          `}
        />
      </div>
    </div>
  )
}

// ======================================================
// VISIBILITY OPTION
// ======================================================

function VisibilityOption({
  selected,
  value,
  onChange,
  icon: Icon,
  title,
  description
}) {
  const active = selected === value

  return (
    <button
      type="button"
      onClick={() => onChange(value)}
      aria-pressed={active}
      className={`
        group relative flex w-full items-center gap-4
        rounded-2xl border p-4 text-left
        transition-all duration-200
        ${
          active
            ? 'border-[#ff5c7c]/65 bg-[#ff5c7c]/[0.12] shadow-[0_0_25px_rgba(255,92,124,0.08)]'
            : 'border-white/[0.09] bg-black/[0.15] hover:border-white/[0.19] hover:bg-white/[0.045]'
        }
      `}
    >
      <div
        className={`
          flex h-11 w-11 shrink-0 items-center justify-center rounded-xl
          border transition-colors
          ${
            active
              ? 'border-[#ff8ca5]/30 bg-[#ff5c7c]/20 text-[#ff91aa]'
              : 'border-white/[0.08] bg-white/[0.04] text-[#a995a2]'
          }
        `}
      >
        <Icon size={19} />
      </div>

      <div className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-white">
          {title}
        </span>

        <span className="mt-1 block text-xs leading-relaxed text-[#c0adba]">
          {description}
        </span>
      </div>

      <div
        className={`
          flex h-5 w-5 shrink-0 items-center justify-center rounded-full border
          ${
            active
              ? 'border-[#ff8ca5] bg-[#ff5c7c] text-white'
              : 'border-white/25 text-transparent'
          }
        `}
      >
        {active && <CheckCircle2 size={13} />}
      </div>
    </button>
  )
}

// ======================================================
// SAVE BUTTON
// ======================================================

function SaveButton({ loading, children }) {
  return (
    <div className="flex justify-end border-t border-white/[0.09] pt-6">
      <button
        type="submit"
        disabled={loading}
        className="
          inline-flex items-center justify-center
          rounded-xl border border-[#ff91aa]/30
          bg-gradient-to-r from-[#ff527a] to-[#dc3e70]
          px-6 py-3 text-sm font-semibold text-white
          shadow-[0_7px_28px_rgba(255,65,115,0.19)]
          transition-all duration-200
          hover:brightness-110
          disabled:cursor-not-allowed disabled:opacity-60
        "
      >
        {loading ? (
          <>
            <LoaderCircle size={16} className="mr-2 animate-spin" />
            Saving...
          </>
        ) : (
          <>
            <Save size={16} className="mr-2" />
            {children}
          </>
        )}
      </button>
    </div>
  )
}

// ======================================================
// CROWN BACKGROUND ARTWORK
// ======================================================

function CrownBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Ambient light */}

      <div className="absolute -right-20 top-0 h-[420px] w-[420px] rounded-full bg-[#a52d68]/20 blur-[110px]" />

      <div className="absolute right-[15%] top-[20%] h-[300px] w-[300px] rounded-full bg-[#ff527a]/10 blur-[100px]" />

      <div className="absolute -left-32 top-[35%] h-[350px] w-[350px] rounded-full bg-[#6c285f]/20 blur-[110px]" />

      {/* Crown illustration */}

      <div className="absolute -right-8 top-16 w-[300px] opacity-[0.17] blur-[1px] sm:right-[4%] sm:top-8 sm:w-[390px] md:w-[470px]">
        <svg
          viewBox="0 0 500 390"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-auto w-full"
        >
          <defs>
            <linearGradient id="crownPink" x1="50" y1="40" x2="420" y2="340">
              <stop stopColor="#FFB2D0" />
              <stop offset=".45" stopColor="#FF5C9C" />
              <stop offset="1" stopColor="#8B287B" />
            </linearGradient>

            <linearGradient id="crownBase" x1="100" y1="250" x2="400" y2="340">
              <stop stopColor="#FF8CAD" />
              <stop offset=".5" stopColor="#B63B86" />
              <stop offset="1" stopColor="#6C245D" />
            </linearGradient>

            <filter id="crownGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="9" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          <g
            stroke="url(#crownPink)"
            strokeWidth="5"
            strokeLinejoin="round"
            strokeLinecap="round"
            filter="url(#crownGlow)"
          >
            <path d="M95 235 L55 95 L170 175 L250 30 L330 175 L445 95 L405 235 Z" />
            <path d="M95 235 L405 235 L385 295 L115 295 Z" fill="url(#crownBase)" fillOpacity=".22" />
            <path d="M55 95 L105 225 L170 175" />
            <path d="M170 175 L250 30 L330 175" />
            <path d="M330 175 L395 225 L445 95" />
            <path d="M115 295 L385 295" />
            <path d="M135 315 Q250 350 365 315" />
          </g>

          <g fill="#FFB4D1" filter="url(#crownGlow)">
            <circle cx="55" cy="95" r="8" />
            <circle cx="170" cy="175" r="7" />
            <circle cx="250" cy="30" r="10" />
            <circle cx="330" cy="175" r="7" />
            <circle cx="445" cy="95" r="8" />
          </g>

          <path
            d="M250 70 L280 140 L250 175 L220 140 Z"
            fill="#FF9EC2"
            fillOpacity=".35"
            stroke="#FFD1E2"
            strokeWidth="3"
          />

          <path
            d="M250 175 L250 260"
            stroke="#FFD1E2"
            strokeOpacity=".5"
            strokeWidth="2"
          />
        </svg>
      </div>

      {/* Dark cinematic overlay */}

      <div className="absolute inset-0 bg-gradient-to-b from-[#08050b]/20 via-[#08050b]/35 to-[#08050b]/85" />

      <div className="absolute inset-0 bg-gradient-to-r from-[#08050b]/35 via-transparent to-[#08050b]/25" />
    </div>
  )
}

// ======================================================
// SETTINGS PAGE
// ======================================================

export default function Settings() {
  const { user } = useAuth()
  const navigate = useNavigate()

  // null = show only the vertical menu.
  const [activeSection, setActiveSection] = useState(null)

  const [profileName, setProfileName] = useState('')
  const [username, setUsername] = useState('')

  const [visibility, setVisibility] = useState('friends')
  const [mediaVisibility, setMediaVisibility] = useState('public')

  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)

  // ----------------------------------------------------
  // LOAD SETTINGS
  // ----------------------------------------------------

  useEffect(() => {
    let active = true

    async function getSettings() {
      if (!user?.id) {
        setFetching(false)
        return
      }

      setFetching(true)

      try {
        const [
          profileResult,
          statsResult,
          mediaResult
        ] = await Promise.all([
          supabase
            .from('profiles')
            .select('profile_name, username')
            .eq('id', user.id)
            .single(),

          supabase
            .from('player_stats_visibility')
            .select('visibility')
            .eq('user_id', user.id)
            .maybeSingle(),

          supabase
            .from('profile_media_settings')
            .select('visibility')
            .eq('user_id', user.id)
            .maybeSingle()
        ])

        if (profileResult.error) throw profileResult.error
        if (statsResult.error) throw statsResult.error
        if (mediaResult.error) throw mediaResult.error

        if (!active) return

        setProfileName(profileResult.data.profile_name || '')
        setUsername(profileResult.data.username || '')

        setVisibility(statsResult.data?.visibility || 'friends')
        setMediaVisibility(mediaResult.data?.visibility || 'public')
      } catch (error) {
        console.error('Settings load failed:', error)

        if (active) {
          toast(error.message || 'Could not load settings.', 'error')
        }
      } finally {
        if (active) setFetching(false)
      }
    }

    getSettings()

    return () => {
      active = false
    }
  }, [user?.id])

  // ----------------------------------------------------
  // SAVE PROFILE
  // ----------------------------------------------------

  const saveProfile = async (event) => {
    event.preventDefault()

    if (!user?.id || loading) return

    const cleanProfileName = profileName.trim()
    const cleanUsername = username.trim()

    if (cleanProfileName.length < 2) {
      toast('Profile Name must contain at least 2 characters.', 'error')
      return
    }

    if (cleanUsername.length < 2) {
      toast('Username must contain at least 2 characters.', 'error')
      return
    }

    if (cleanProfileName.length > 32 || cleanUsername.length > 32) {
      toast('Both names must be 32 characters or fewer.', 'error')
      return
    }

    setLoading(true)

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          profile_name: cleanProfileName,
          username: cleanUsername
        })
        .eq('id', user.id)

      if (error) throw error

      toast('Profile information updated successfully!')
    } catch (error) {
      console.error('Profile update failed:', error)

      toast(
        error.code === '23505'
          ? 'That Username is already taken.'
          : error.message || 'Could not update profile.',
        'error'
      )
    } finally {
      setLoading(false)
    }
  }

  // ----------------------------------------------------
  // SAVE STATISTICS PRIVACY
  // ----------------------------------------------------

  const saveStatistics = async (event) => {
    event.preventDefault()

    if (!user?.id || loading) return

    setLoading(true)

    try {
      const { error } = await supabase
        .from('player_stats_visibility')
        .upsert(
          {
            user_id: user.id,
            visibility,
            updated_at: new Date().toISOString()
          },
          { onConflict: 'user_id' }
        )

      if (error) throw error

      toast('Statistics visibility updated!')
    } catch (error) {
      console.error('Statistics visibility update failed:', error)

      toast(
        error.message || 'Could not update statistics visibility.',
        'error'
      )
    } finally {
      setLoading(false)
    }
  }

  // ----------------------------------------------------
  // SAVE MEDIA PRIVACY
  // ----------------------------------------------------

  const saveMediaVisibility = async (event) => {
    event.preventDefault()

    if (!user?.id || loading) return

    setLoading(true)

    try {
      const { error } = await supabase
        .from('profile_media_settings')
        .upsert(
          {
            user_id: user.id,
            visibility: mediaVisibility,
            updated_at: new Date().toISOString()
          },
          { onConflict: 'user_id' }
        )

      if (error) throw error

      toast('Media visibility updated!')
    } catch (error) {
      console.error('Media visibility update failed:', error)

      toast(
        error.message || 'Could not update media visibility.',
        'error'
      )
    } finally {
      setLoading(false)
    }
  }

  // ----------------------------------------------------
  // MENU ITEMS
  // ----------------------------------------------------

  const sections = [
    {
      id: 'profile',
      title: 'Edit Profile Info',
      description: 'Manage your profile name and username.',
      icon: UserRound
    },
    {
      id: 'statistics',
      title: 'Statistics Visibility',
      description: 'Control who can see your achievements.',
      icon: ShieldCheck
    },
    {
      id: 'media',
      title: 'Media Visibility',
      description: 'Control who can see your posts and stories.',
      icon: Globe2
    }
  ]

  const currentSection = sections.find(
    (section) => section.id === activeSection
  )

  // ----------------------------------------------------
  // LOADING
  // ----------------------------------------------------

  if (fetching) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#08050b]">
        <div className="absolute h-80 w-80 rounded-full bg-[#ff5c7c]/15 blur-[110px]" />

        <div className="relative flex items-center gap-3 text-[#ff91aa]">
          <LoaderCircle size={22} className="animate-spin" />
          <span className="text-sm">Loading settings...</span>
        </div>
      </div>
    )
  }

  // ----------------------------------------------------
  // MAIN UI
  // ----------------------------------------------------

  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-[#08050b] px-4 pb-32 pt-5 md:px-8 md:pt-8">

      <CrownBackground />

      <div className="relative mx-auto max-w-3xl">

        {/* TOP BAR */}

        <div className="mb-10 flex items-center justify-between gap-3">

          <button
            type="button"
            onClick={() => navigate('/profile')}
            className="
              group inline-flex items-center gap-2
              rounded-full border border-white/[0.13]
              bg-white/[0.055] px-4 py-2.5
              text-sm font-medium text-[#ead8e2]
              shadow-lg backdrop-blur-xl
              transition-all duration-200
              hover:border-[#ff8ca5]/45
              hover:bg-[#ff5c7c]/10
              hover:text-white
            "
          >
            <ArrowLeft
              size={17}
              className="transition-transform group-hover:-translate-x-1"
            />

            Back to Profile
          </button>

          <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.25em] text-[#ff91aa]">
            <Sparkles size={15} />
            DAYNIX
          </div>
        </div>

        {/* PAGE TITLE */}

        <div className="relative mb-9">
          <div className="mb-3 flex items-center gap-2 text-[#ff91aa]">
            <Settings2 size={17} />
            <span className="text-xs font-semibold uppercase tracking-[0.2em]">
              Personal preferences
            </span>
          </div>

          <h1 className="font-display text-4xl font-bold tracking-tight text-white md:text-5xl">
            Settings
            <span className="ml-2 text-[#ff7898]">.</span>
          </h1>

          <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#c5b1bf]">
            Manage your account identity, achievements and privacy.
            Everything in one place.
          </p>
        </div>

        {/* VERTICAL SETTINGS MENU */}

        <div className="mb-6 flex flex-col gap-3">

          {sections.map((section) => {
            const Icon = section.icon
            const active = activeSection === section.id

            return (
              <button
                key={section.id}
                type="button"
                onClick={() => setActiveSection(section.id)}
                aria-pressed={active}
                className={`
                  group relative flex w-full items-center gap-4
                  overflow-hidden rounded-2xl border p-4 sm:p-5
                  text-left backdrop-blur-2xl
                  transition-all duration-200
                  ${
                    active
                      ? 'border-[#ff5c7c]/65 bg-[#ff5c7c]/[0.13] shadow-[0_8px_35px_rgba(255,92,124,0.13)]'
                      : 'border-white/[0.12] bg-[rgba(35,17,36,0.34)] hover:border-[#ff8ca5]/40 hover:bg-white/[0.075]'
                  }
                `}
              >
                {active && (
                  <div className="absolute inset-y-3 left-0 w-[3px] rounded-full bg-[#ff7898] shadow-[0_0_12px_#ff5c7c]" />
                )}

                <div
                  className={`
                    flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl
                    border transition-colors
                    ${
                      active
                        ? 'border-[#ff8ca5]/35 bg-[#ff5c7c]/20 text-[#ff91aa]'
                        : 'border-white/[0.09] bg-white/[0.045] text-[#b99eae] group-hover:text-[#ff91aa]'
                    }
                  `}
                >
                  <Icon size={21} />
                </div>

                <div className="min-w-0 flex-1">
                  <span
                    className={`
                      block text-sm font-semibold sm:text-base
                      ${active ? 'text-white' : 'text-[#e3d2dc]'}
                    `}
                  >
                    {section.title}
                  </span>

                  <span className="mt-1 block text-xs leading-relaxed text-[#b9a8b3]">
                    {section.description}
                  </span>
                </div>

                <ChevronRight
                  size={19}
                  className={`
                    shrink-0 transition-all duration-200
                    ${
                      active
                        ? 'translate-x-0 text-[#ff91aa]'
                        : '-translate-x-1 text-white/30 group-hover:translate-x-0 group-hover:text-[#ff91aa]'
                    }
                  `}
                />
              </button>
            )
          })}

        </div>

        {/* INITIAL EMPTY STATE */}

        {!activeSection && (
          <GlassCard className="flex flex-col items-center px-6 py-12 text-center sm:py-16">

            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-3xl border border-[#ff8ca5]/25 bg-[#ff5c7c]/10 shadow-[0_0_35px_rgba(255,92,124,0.12)]">
              <Crown size={29} className="text-[#ff91aa]" />
            </div>

            <h2 className="font-display text-lg font-semibold text-white">
              Your settings, your control.
            </h2>

            <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#b9a8b3]">
              Choose a section above to manage your profile,
              statistics privacy or media visibility.
            </p>

          </GlassCard>
        )}

        {/* =================================================
            PROFILE INFORMATION
        ================================================= */}

        {activeSection === 'profile' && (
          <GlassCard className="p-5 sm:p-7 md:p-9">

            <div className="mb-5 flex items-center justify-between gap-3">
              <SectionHeader
                icon={UserRound}
                title="Profile Information"
                description="Update your profile identity and display details."
              />

              <button
                type="button"
                onClick={() => setActiveSection(null)}
                aria-label="Close section"
                className="mb-7 rounded-full border border-white/10 bg-white/5 p-2 text-[#b9a8b3] hover:bg-white/10"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={saveProfile}>

              <div className="grid gap-6 md:grid-cols-2">

                <div className="md:col-span-2">
                  <GlassInput
                    label="Email Address"
                    icon={Mail}
                    type="email"
                    value={user?.email || ''}
                    readOnly
                    disabled
                  />

                  <p className="mt-2 flex items-center gap-2 text-xs text-[#a995a2]">
                    <LockKeyhole size={12} />
                    Your registered email cannot be changed here.
                  </p>
                </div>

                <div>
                  <GlassInput
                    label="Profile Name"
                    icon={UserRound}
                    value={profileName}
                    onChange={(event) => setProfileName(event.target.value)}
                    placeholder="Your searchable name"
                    maxLength={32}
                  />

                  <p className="mt-2 text-xs text-[#9c8795]">
                    A simple name people can use to find you.
                  </p>

                  <p className="mt-1 text-right text-[10px] text-[#806f7b]">
                    {profileName.length}/32
                  </p>
                </div>

                <div>
                  <GlassInput
                    label="Username"
                    icon={AtSign}
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    placeholder="Your display username"
                    maxLength={32}
                  />

                  <p className="mt-2 text-xs text-[#9c8795]">
                    Your stylish display name. It must be unique.
                  </p>

                  <p className="mt-1 text-right text-[10px] text-[#806f7b]">
                    {username.length}/32
                  </p>
                </div>

              </div>

              <SaveButton loading={loading}>
                Save Profile
              </SaveButton>

            </form>
          </GlassCard>
        )}

        {/* =================================================
            STATISTICS VISIBILITY
        ================================================= */}

        {activeSection === 'statistics' && (
          <GlassCard className="p-5 sm:p-7 md:p-9">

            <div className="mb-5 flex items-center justify-between gap-3">
              <SectionHeader
                icon={ShieldCheck}
                title="Statistics Visibility"
                description="Choose who can see your DAYNIX achievements."
              />

              <button
                type="button"
                onClick={() => setActiveSection(null)}
                aria-label="Close section"
                className="mb-7 rounded-full border border-white/10 bg-white/5 p-2 text-[#b9a8b3] hover:bg-white/10"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={saveStatistics}>

              <div className="mb-6 rounded-2xl border border-white/[0.08] bg-black/[0.17] p-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck
                    size={18}
                    className="mt-0.5 shrink-0 text-[#ff91aa]"
                  />

                  <p className="text-xs leading-relaxed text-[#c0adba]">
                    Control who can see your XP, level, friend count
                    and earned trophies on your public player profile.
                    Your private trackers and activity history remain separate.
                  </p>
                </div>
              </div>

              <div className="space-y-3">

                <VisibilityOption
                  selected={visibility}
                  value="public"
                  onChange={setVisibility}
                  icon={Globe2}
                  title="Public"
                  description="Any authenticated DAYNIX user can see your permitted statistics."
                />

                <VisibilityOption
                  selected={visibility}
                  value="friends"
                  onChange={setVisibility}
                  icon={Users}
                  title="Friends only"
                  description="Only your accepted DAYNIX friends can see your statistics."
                />

              </div>

              <SaveButton loading={loading}>
                Save Statistics Privacy
              </SaveButton>

            </form>
          </GlassCard>
        )}

        {/* =================================================
            MEDIA VISIBILITY
        ================================================= */}

        {activeSection === 'media' && (
          <GlassCard className="p-5 sm:p-7 md:p-9">

            <div className="mb-5 flex items-center justify-between gap-3">
              <SectionHeader
                icon={Globe2}
                title="Media Visibility"
                description="Manage the global audience for your posts and stories."
              />

              <button
                type="button"
                onClick={() => setActiveSection(null)}
                aria-label="Close section"
                className="mb-7 rounded-full border border-white/10 bg-white/5 p-2 text-[#b9a8b3] hover:bg-white/10"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={saveMediaVisibility}>

              <div className="mb-6 rounded-2xl border border-[#ff8ca5]/15 bg-[#ff5c7c]/[0.065] p-4">
                <div className="flex items-start gap-3">
                  <Sparkles
                    size={18}
                    className="mt-0.5 shrink-0 text-[#ff91aa]"
                  />

                  <div>
                    <p className="text-sm font-medium text-white">
                      Global media privacy
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-[#c0adba]">
                      This setting applies to existing and future posts
                      and stories. Individual uploads can still have
                      a more restrictive Friends or Close Friends audience.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">

                <VisibilityOption
                  selected={mediaVisibility}
                  value="public"
                  onChange={setMediaVisibility}
                  icon={Globe2}
                  title="Public"
                  description="Authenticated DAYNIX users can view media marked Public. Individual Friends and Close Friends restrictions remain in place."
                />

                <VisibilityOption
                  selected={mediaVisibility}
                  value="friends"
                  onChange={setMediaVisibility}
                  icon={Users}
                  title="Friends only"
                  description="Only accepted friends can view your media. Close Friends uploads remain restricted to your selected Close Friends."
                />

              </div>

              <div className="mt-5 flex items-start gap-2 rounded-xl border border-white/[0.08] bg-black/[0.17] p-3">
                <LockKeyhole
                  size={15}
                  className="mt-0.5 shrink-0 text-[#ff91aa]"
                />

                <p className="text-[11px] leading-relaxed text-[#a995a2]">
                  Your photos and videos are stored in private storage.
                  Access is checked by Supabase, not just by the interface.
                </p>
              </div>

              <SaveButton loading={loading}>
                Save Media Privacy
              </SaveButton>

            </form>
          </GlassCard>
        )}

        {/* FOOTER */}

        <div className="mt-7 flex items-center justify-center gap-2 text-[10px] tracking-wide text-[#806f7b]">
          <Sparkles size={12} className="text-[#ff7898]" />
          DAYNIX · Build better habits. Track your consistency.
        </div>

      </div>
    </div>
  )
}