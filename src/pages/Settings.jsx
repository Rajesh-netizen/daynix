
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import useAuth from '../hooks/useAuth'
import { Button } from '../components/ui/Button'
import { toast } from '../components/ui/Toast'
import { UserRound, AtSign, ShieldCheck, LoaderCircle } from 'lucide-react'

export default function Settings() {
  const { user } = useAuth()

  const [profileName, setProfileName] = useState('')
  const [username, setUsername] = useState('')
  const [visibility, setVisibility] = useState('friends')

  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)

  useEffect(() => {
    let active = true

    async function getProfile() {
      if (!user?.id) {
        setFetching(false)
        return
      }

      try {
        const [profileResult, visibilityResult] = await Promise.all([
          supabase
            .from('profiles')
            .select('profile_name, username')
            .eq('id', user.id)
            .single(),

          supabase
            .from('player_stats_visibility')
            .select('visibility')
            .eq('user_id', user.id)
            .maybeSingle()
        ])

        if (profileResult.error) throw profileResult.error
        if (visibilityResult.error) throw visibilityResult.error

        if (active) {
          setProfileName(profileResult.data.profile_name || '')
          setUsername(profileResult.data.username || '')
          setVisibility(visibilityResult.data?.visibility || 'friends')
        }
      } catch (error) {
        console.error('Settings profile load failed:', error)
        if (active) toast(error.message || 'Could not load profile settings.', 'error')
      } finally {
        if (active) setFetching(false)
      }
    }

    getProfile()

    return () => {
      active = false
    }
  }, [user?.id])

  const handleUpdate = async (event) => {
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
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          profile_name: cleanProfileName,
          username: cleanUsername
        })
        .eq('id', user.id)

      if (profileError) throw profileError

      const { error: visibilityError } = await supabase
        .from('player_stats_visibility')
        .upsert(
          {
            user_id: user.id,
            visibility,
            updated_at: new Date().toISOString()
          },
          { onConflict: 'user_id' }
        )

      if (visibilityError) throw visibilityError

      setProfileName(cleanProfileName)
      setUsername(cleanUsername)
      toast('Settings updated successfully!')
    } catch (error) {
      console.error('Settings update failed:', error)
      toast(
        error.code === '23505'
          ? 'That Username is already taken. Please choose another.'
          : error.message || 'Could not update settings.',
        'error'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl p-4 pb-28 md:p-8">
      <h1 className="mb-2 text-3xl font-display font-bold text-white">
        Settings
      </h1>
      <p className="mb-8 text-sm text-ink-400">
        Manage your account identity and privacy.
      </p>

      <div className="card p-6 md:p-8">
        <h2 className="mb-6 text-lg font-display font-semibold text-white">
          Profile Information
        </h2>

        <form onSubmit={handleUpdate} className="space-y-6">
          <div>
            <label className="label">Email Address</label>
            <input
              type="email"
              disabled
              className="input cursor-not-allowed opacity-50"
              value={user?.email || ''}
            />
            <p className="mt-2 text-xs text-ink-500">
              Email cannot be changed.
            </p>
          </div>

          <div>
            <label className="label">Profile Name</label>
            <div className="relative">
              <UserRound
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
              />
              <input
                type="text"
                required
                className="input pl-11"
                value={profileName}
                onChange={(event) => setProfileName(event.target.value)}
                placeholder="Your searchable name"
                maxLength={32}
                disabled={fetching}
              />
            </div>
            <p className="mt-2 text-xs text-ink-500">
              A simple name people can use to find you.
            </p>
          </div>

          <div>
            <label className="label">Username</label>
            <div className="relative">
              <AtSign
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
              />
              <input
                type="text"
                required
                className="input pl-11"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Your display username"
                maxLength={32}
                disabled={fetching}
              />
            </div>
            <p className="mt-2 text-xs text-ink-500">
              Your stylish display name. It must be unique.
            </p>
          </div>

          <div className="border-t border-ink-800 pt-6">
            <div className="mb-4 flex items-center gap-2">
              <ShieldCheck size={18} className="text-[#ff8ca5]" />
              <h2 className="text-lg font-display font-semibold text-white">
                Player Statistics Visibility
              </h2>
            </div>

            <p className="mb-4 text-xs leading-relaxed text-ink-400">
              Choose who can see your XP, level, friend count and earned trophies.
              Your email, trackers and activity history are not shown on your public profile.
            </p>

            <div className="space-y-3">
              <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                visibility === 'public'
                  ? 'border-[#ff5c7c]/50 bg-[#ff5c7c]/10'
                  : 'border-white/10 bg-black/10'
              }`}>
                <input
                  type="radio"
                  name="visibility"
                  value="public"
                  checked={visibility === 'public'}
                  onChange={() => setVisibility('public')}
                  className="mt-1 accent-[#ff5c7c]"
                />
                <span>
                  <span className="block text-sm font-semibold text-white">
                    Public
                  </span>
                  <span className="mt-1 block text-xs text-ink-400">
                    Any authenticated DAYNIX user can see your statistics.
                  </span>
                </span>
              </label>

              <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                visibility === 'friends'
                  ? 'border-[#ff5c7c]/50 bg-[#ff5c7c]/10'
                  : 'border-white/10 bg-black/10'
              }`}>
                <input
                  type="radio"
                  name="visibility"
                  value="friends"
                  checked={visibility === 'friends'}
                  onChange={() => setVisibility('friends')}
                  className="mt-1 accent-[#ff5c7c]"
                />
                <span>
                  <span className="block text-sm font-semibold text-white">
                    Friends only
                  </span>
                  <span className="mt-1 block text-xs text-ink-400">
                    Only people who are already your accepted friends can see your statistics.
                  </span>
                </span>
              </label>
            </div>
          </div>

          <div className="flex justify-end border-t border-ink-800 pt-4">
            <Button type="submit" disabled={loading || fetching}>
              {loading ? (
                <>
                  <LoaderCircle size={15} className="mr-2 animate-spin" />
                  Saving...
                </>
              ) : 'Save Changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
