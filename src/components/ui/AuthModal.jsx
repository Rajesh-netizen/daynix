
import { useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import {
  X,
  Mail,
  Lock,
  User,
  AlertCircle,
  Dumbbell,
  BookOpen,
  Footprints,
  Eye,
  EyeOff,
  CheckCircle2,
  ArrowRight,
  ArrowLeft
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '../../lib/supabaseClient'
import { BrandLogo } from './BrandLogo'
import { Button } from './Button'
import { toast } from './Toast'

const CATEGORIES = [
  { id: 'workout', label: 'Workout', icon: Dumbbell },
  { id: 'studying', label: 'Studying', icon: BookOpen },
  { id: 'walking', label: 'Walking', icon: Footprints }
]

export default function AuthModal() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const authMode = searchParams.get('auth')
  const isOpen = authMode === 'login' || authMode === 'register'

  // Form states
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [username, setUsername] = useState('')
  const [categories, setCategories] = useState([])
  const [language, setLanguage] = useState('english')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const resetForm = () => {
    setStep(1)
    setEmail('')
    setPassword('')
    setUsername('')
    setCategories([])
    setLanguage('english')
    setShowPassword(false)
    setError(null)
    setLoading(false)
  }

  // Close modal
  const closeModal = () => {
    const nextParams = new URLSearchParams(searchParams)
    nextParams.delete('auth')

    setSearchParams(nextParams, { replace: true })
    resetForm()
  }

  // Switch between login and registration
  const switchMode = (mode) => {
    setSearchParams(prev => {
      const nextParams = new URLSearchParams(prev)
      nextParams.set('auth', mode)
      return nextParams
    })

    setError(null)
    setStep(1)
    setPassword('')
    setShowPassword(false)
  }

  // Toggle focus categories
  const toggleCategory = (id) => {
    setCategories(prev =>
      prev.includes(id)
        ? prev.filter(category => category !== id)
        : [...prev, id]
    )
  }

  // Step 1 -> Step 2
  const handleNextStep = (e) => {
    e.preventDefault()

    if (loading) return

    setError(null)

    if (!email.trim()) {
      setError('Please enter your email address.')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    if (!username.trim()) {
      setError('Please enter a username.')
      return
    }

    setStep(2)
  }

  // Final submission
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (loading) return

    setError(null)

    // Categories are required only during registration.
    if (authMode === 'register' && categories.length === 0) {
      setError('Please select at least one focus category.')
      return
    }

    if (!email.trim() || !password) {
      setError('Please enter your email and password.')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setLoading(true)

    try {
      if (authMode === 'login') {
        const { error: loginError } =
          await supabase.auth.signInWithPassword({
            email: email.trim(),
            password
          })

        if (loginError) throw loginError

        toast('Welcome back!')

        // AuthContext will also receive the Supabase auth event.
        navigate('/dashboard', { replace: true })

      } else if (authMode === 'register') {
        const { data, error: signupError } =
          await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: {
              data: {
                username: username.trim(),
                categories,
                quote_language: language
              }
            }
          })

        if (signupError) throw signupError

        // Supabase may require email verification.
        if (data?.session) {
          toast('Account created!')
          navigate('/dashboard?welcome=true', { replace: true })
        } else {
          toast('Account created! Please verify your email.')
          closeModal()
        }
      }

    } catch (err) {
      console.error('Authentication error:', err)

      setError(
        err?.message || 'Something went wrong. Please try again.'
      )

    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="auth-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeModal}
          className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/40 backdrop-blur-md overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{
              type: 'spring',
              duration: 0.5,
              bounce: 0.3
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md p-8 relative bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.8)] my-8 overflow-hidden"
          >
            {/* Background glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-24 bg-[#ff5c7c]/20 blur-3xl pointer-events-none rounded-full" />

            {/* Close button */}
            <button
              type="button"
              onClick={closeModal}
              disabled={loading}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-all z-20 disabled:opacity-40"
            >
              <X size={20} />
            </button>

            {/* Header */}
            <div className="flex flex-col items-center text-center mb-8 relative z-10">
              <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center mb-4 border border-white/10 shadow-[0_0_20px_rgba(255,92,124,0.15)]">
                <BrandLogo className="w-8 h-8" />
              </div>

              <h2 className="text-2xl font-bold text-white mb-2">
                {authMode === 'login'
                  ? 'Welcome back'
                  : step === 1
                    ? 'Create an account'
                    : 'Personalize your experience'}
              </h2>

              <p className="text-white/60 text-sm">
                {authMode === 'login'
                  ? 'Sign in to continue your streaks.'
                  : step === 1
                    ? 'Start building your consistency today.'
                    : 'Tell us what you are focusing on.'}
              </p>
            </div>

            {/* Error message */}
            {error && (
              <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-3 rounded-xl mb-6 relative z-10">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* STEP 1: CREDENTIALS */}
            {step === 1 && (
              <motion.form
                key="step1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                onSubmit={
                  authMode === 'register'
                    ? handleNextStep
                    : handleSubmit
                }
                className="space-y-5 relative z-10"
              >
                {/* Username */}
                {authMode === 'register' && (
                  <div>
                    <label className="block text-xs font-semibold text-white/60 mb-1.5 ml-1 uppercase tracking-wider">
                      Username
                    </label>

                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />

                      <input
                        type="text"
                        required
                        placeholder="e.g. johndoe"
                        autoComplete="username"
                        className="w-full bg-black/20 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-sm text-white placeholder-white/20 focus:outline-none focus:border-[#ff5c7c] transition-all"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                      />
                    </div>
                  </div>
                )}

                {/* Email */}
                <div>
                  <label className="block text-xs font-semibold text-white/60 mb-1.5 ml-1 uppercase tracking-wider">
                    Email
                  </label>

                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />

                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      autoComplete="email"
                      className="w-full bg-black/20 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-sm text-white placeholder-white/20 focus:outline-none focus:border-[#ff5c7c] transition-all"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-xs font-semibold text-white/60 mb-1.5 ml-1 uppercase tracking-wider">
                    Password
                  </label>

                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />

                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="••••••••"
                      autoComplete={
                        authMode === 'login'
                          ? 'current-password'
                          : 'new-password'
                      }
                      className="w-full bg-black/20 border border-white/10 rounded-xl pl-12 pr-12 py-3 text-sm text-white placeholder-white/20 focus:outline-none focus:border-[#ff5c7c] transition-all"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(prev => !prev)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
                    >
                      {showPassword
                        ? <EyeOff size={18} />
                        : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* Submit */}
                <div className="pt-4">
                  <Button
                    type="submit"
                    className="w-full py-3.5 text-base shadow-[0_0_20px_rgba(255,92,124,0.2)]"
                    disabled={loading}
                  >
                    {loading
                      ? 'Processing...'
                      : authMode === 'login'
                        ? 'Sign In'
                        : 'Continue'}

                    {authMode === 'register' && (
                      <ArrowRight className="w-4 h-4 ml-2" />
                    )}
                  </Button>
                </div>
              </motion.form>
            )}

            {/* STEP 2: REGISTRATION PREFERENCES */}
            {step === 2 && authMode === 'register' && (
              <motion.form
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onSubmit={handleSubmit}
                className="space-y-6 relative z-10"
              >
                {/* Focus areas */}
                <div>
                  <label className="block text-xs font-semibold text-white/60 mb-3 uppercase tracking-wider">
                    Focus Areas (Select multiple)
                  </label>

                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map(cat => {
                      const Icon = cat.icon
                      const isSelected = categories.includes(cat.id)

                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => toggleCategory(cat.id)}
                          className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm transition-all ${
                            isSelected
                              ? 'bg-[#ff5c7c]/20 border-[#ff5c7c] text-[#ff5c7c]'
                              : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                          }`}
                        >
                          {isSelected
                            ? <CheckCircle2 size={16} />
                            : <Icon size={16} />}

                          {cat.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Quote language */}
                <div>
                  <label className="block text-xs font-semibold text-white/60 mb-3 uppercase tracking-wider">
                    Quote Language
                  </label>

                  <div className="flex bg-black/20 p-1.5 rounded-xl border border-white/5">
                    {['english', 'hindi', 'hinglish'].map(lang => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setLanguage(lang)}
                        className={`flex-1 py-2.5 text-xs font-semibold capitalize rounded-lg transition-all ${
                          language === lang
                            ? 'bg-white/10 text-white shadow-sm'
                            : 'text-white/50 hover:text-white/80'
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Navigation buttons */}
                <div className="pt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    disabled={loading}
                    className="px-5 py-3.5 rounded-xl border border-white/10 text-white/60 hover:bg-white/5 transition-all flex items-center justify-center disabled:opacity-40"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>

                  <Button
                    type="submit"
                    className="flex-1 py-3.5 text-base shadow-[0_0_20px_rgba(255,92,124,0.2)]"
                    disabled={loading}
                  >
                    {loading ? 'Creating account...' : 'Create Account'}
                  </Button>
                </div>
              </motion.form>
            )}

            {/* Switch login/register */}
            <p className="text-center text-sm text-white/70 mt-8 relative z-10">
              {authMode === 'login'
                ? "Don't have an account? "
                : 'Already have an account? '}

              <button
                type="button"
                onClick={() =>
                  switchMode(
                    authMode === 'login' ? 'register' : 'login'
                  )
                }
                disabled={loading}
                className="text-[#ff5c7c] hover:text-[#ff8ca5] font-bold transition-colors ml-1 disabled:opacity-40"
              >
                {authMode === 'login' ? 'Sign up' : 'Sign in'}
              </button>
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
