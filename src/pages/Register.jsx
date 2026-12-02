
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { BrandLogo } from '../components/ui/BrandLogo'
import {
  Mail,
  Lock,
  User,
  CheckCircle2,
  AlertCircle,
  Dumbbell,
  BookOpen,
  Footprints,
  Home,
  AtSign
} from 'lucide-react'
import { toast } from '../components/ui/Toast'
import { supabase } from '../lib/supabaseClient'

const CATEGORIES = [
  { id: 'workout', label: 'Workout', icon: Dumbbell },
  { id: 'studying', label: 'Studying', icon: BookOpen },
  { id: 'walking', label: 'Walking', icon: Footprints }
]

export default function Register() {
  const [email, setEmail] = useState('')
  const [profileName, setProfileName] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [selectedCategories, setSelectedCategories] = useState([])
  const [language, setLanguage] = useState('english')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  const toggleCategory = (catId) => {
    setSelectedCategories((previous) =>
      previous.includes(catId)
        ? previous.filter((id) => id !== catId)
        : [...previous, catId]
    )
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError(null)

    const cleanProfileName = profileName.trim()
    const cleanUsername = username.trim()

    if (cleanProfileName.length < 2) {
      setError('Profile Name must contain at least 2 characters.')
      return
    }

    if (cleanUsername.length < 2) {
      setError('Username must contain at least 2 characters.')
      return
    }

    if (cleanProfileName.length > 32 || cleanUsername.length > 32) {
      setError('Both names must be 32 characters or fewer.')
      return
    }

    if (selectedCategories.length === 0) {
      setError('Please select at least one focus category.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const { error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            profile_name: cleanProfileName,
            username: cleanUsername,
            categories: selectedCategories,
            quote_language: language
          }
        }
      })

      if (signUpError) throw signUpError

      toast('Account created successfully!')
      navigate('/dashboard?welcome=true')
    } catch (err) {
      console.error('Registration failed:', err)
      setError(
        err.code === '23505'
          ? 'That Username is already taken. Please choose another.'
          : err.message || 'Could not create your account.'
      )
    } finally {
      setLoading(false)
    }
  }

  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword

  const passwordsMismatch =
    confirmPassword.length > 0 && password !== confirmPassword

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden p-4 py-12">
      <Link
        to="/"
        className="absolute left-6 top-6 z-20 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-white/50 transition-all hover:bg-white/10 hover:text-white md:left-8 md:top-8"
      >
        <Home size={18} />
        <span className="hidden text-sm font-medium md:block">
          Back to Home
        </span>
      </Link>

      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ff5c7c]/5 blur-3xl" />

      <div className="card relative z-10 my-8 w-full max-w-md border border-white/10 bg-white/5 p-8 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.8)] backdrop-blur-xl md:p-10">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 shadow-[0_0_20px_rgba(255,92,124,0.15)]">
            <BrandLogo className="h-8 w-8" />
          </div>

          <h1 className="mb-2 font-display text-3xl font-bold text-white">
            Create an account
          </h1>

          <p className="text-sm text-white/50">
            Start building your consistency today.
          </p>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* PROFILE NAME */}
          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-white/60">
              Profile Name
            </label>

            <div className="relative">
              <User className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/30" />
              <input
                type="text"
                required
                minLength={2}
                maxLength={32}
                autoComplete="name"
                className="w-full rounded-xl border border-white/10 bg-black/20 py-3 pl-12 pr-4 text-sm text-white placeholder-white/30 transition-all focus:border-[#ff5c7c] focus:outline-none"
                placeholder="Your searchable name"
                value={profileName}
                onChange={(event) => setProfileName(event.target.value)}
              />
            </div>

            <p className="mt-1.5 text-[11px] text-white/35">
              A simple name people can search for.
            </p>
          </div>

          {/* USERNAME */}
          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-white/60">
              Username
            </label>

            <div className="relative">
              <AtSign className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/30" />
              <input
                type="text"
                required
                minLength={2}
                maxLength={32}
                autoComplete="nickname"
                className="w-full rounded-xl border border-white/10 bg-black/20 py-3 pl-12 pr-4 text-sm text-white placeholder-white/30 transition-all focus:border-[#ff5c7c] focus:outline-none"
                placeholder="Your stylish username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
              />
            </div>

            <p className="mt-1.5 text-[11px] text-white/35">
              Your unique display name on DAYNIX.
            </p>
          </div>

          {/* EMAIL */}
          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-white/60">
              Email
            </label>

            <div className="relative">
              <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/30" />
              <input
                type="email"
                required
                autoComplete="email"
                className="w-full rounded-xl border border-white/10 bg-black/20 py-3 pl-12 pr-4 text-sm text-white placeholder-white/30 transition-all focus:border-[#ff5c7c] focus:outline-none"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
          </div>

          {/* PASSWORDS */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-white/60">
                Password
              </label>

              <div className="relative">
                <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/30" />
                <input
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-white/10 bg-black/20 py-3 pl-12 pr-3 text-sm text-white placeholder-white/30 transition-all focus:border-[#ff5c7c] focus:outline-none"
                  placeholder="••••••••"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-white/60">
                Confirm
              </label>

              <div className="relative">
                {passwordsMatch ? (
                  <CheckCircle2 className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-emerald-400" />
                ) : (
                  <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/30" />
                )}

                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  className={`w-full rounded-xl border bg-black/20 py-3 pl-12 pr-3 text-sm text-white placeholder-white/30 transition-all focus:outline-none ${
                    passwordsMismatch
                      ? 'border-red-500/50'
                      : passwordsMatch
                        ? 'border-emerald-500/50'
                        : 'border-white/10 focus:border-[#ff5c7c]'
                  }`}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                />
              </div>
            </div>
          </div>

          {/* CATEGORIES */}
          <div className="border-t border-white/10 pt-4">
            <label className="mb-3 block text-xs font-medium uppercase tracking-wider text-white/60">
              What are you focusing on?
            </label>

            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((category) => {
                const Icon = category.icon
                const selected = selectedCategories.includes(category.id)

                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => toggleCategory(category.id)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm transition-all ${
                      selected
                        ? 'border-[#ff5c7c] bg-[#ff5c7c]/20 text-[#ff5c7c]'
                        : 'border-white/10 bg-white/5 text-white/50 hover:bg-white/10'
                    }`}
                  >
                    <Icon size={16} />
                    {category.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* QUOTE LANGUAGE */}
          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-white/60">
              Quote Language
            </label>

            <div className="flex rounded-xl border border-white/5 bg-black/20 p-1">
              {['english', 'hindi', 'hinglish'].map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`flex-1 rounded-lg py-2 text-xs font-medium capitalize transition-all ${
                    language === lang
                      ? 'bg-white/10 text-white shadow-sm'
                      : 'text-white/40 hover:text-white'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          <Button
            type="submit"
            className="mt-6 w-full py-3"
            disabled={loading}
          >
            {loading ? 'Creating account...' : 'Sign Up'}
          </Button>
        </form>

        <p className="mt-8 text-center text-sm text-white/50">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-medium text-[#ff5c7c] transition-colors hover:text-[#ff8ca5]"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
