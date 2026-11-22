import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import { Button } from '../components/ui/Button'
import { BrandLogo } from '../components/ui/BrandLogo'
import { 
  Mail, Lock, User, CheckCircle2, AlertCircle, 
  Dumbbell, BookOpen, Footprints, Home // Added Home icon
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
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [selectedCategories, setSelectedCategories] = useState([])
  const [language, setLanguage] = useState('english')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const toggleCategory = (catId) => {
    setSelectedCategories(prev => 
      prev.includes(catId) 
        ? prev.filter(id => id !== catId)
        : [...prev, catId]
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    if (selectedCategories.length === 0) {
      setError("Please select at least one focus category.")
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { 
            username,
            categories: selectedCategories,
            quote_language: language
          }
        }
      })

      if (error) throw error
      
      toast('Account created successfully!')
      navigate('/dashboard?welcome=true') 
      
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword
  const passwordsMismatch = confirmPassword.length > 0 && password !== confirmPassword

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden py-12">
      
      {/* --- NEW BACK TO HOME BUTTON --- */}
      <Link 
        to="/" 
        className="absolute top-6 left-6 md:top-8 md:left-8 flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white/50 hover:text-white hover:bg-white/10 transition-all z-20"
      >
        <Home size={18} />
        <span className="text-sm font-medium hidden md:block">Back to Home</span>
      </Link>

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#ff5c7c]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="card w-full max-w-md p-8 md:p-10 bg-white/5 backdrop-blur-xl border border-white/10 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.8)] relative z-10 my-8">
        
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center mb-4 border border-white/10 shadow-[0_0_20px_rgba(255,92,124,0.15)]">
            <BrandLogo className="w-8 h-8" />
          </div>
          <h1 className="font-display text-3xl font-bold text-white mb-2">Create an account</h1>
          <p className="text-white/50 text-sm">Start building your consistency today.</p>
        </div>

        {error && (
          <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-3 rounded-xl mb-6">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Username */}
          <div>
            <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wider">Username</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
              <input
                type="text"
                required
                className="w-full bg-black/20 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#ff5c7c] transition-all"
                placeholder="johndoe"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wider">Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
              <input
                type="email"
                required
                className="w-full bg-black/20 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#ff5c7c] transition-all"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
          
          {/* Passwords */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wider">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                <input
                  type="password"
                  required
                  className="w-full bg-black/20 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#ff5c7c] transition-all"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wider">Confirm</label>
              <div className="relative">
                {passwordsMatch ? (
                  <CheckCircle2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-400" />
                ) : (
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                )}
                <input
                  type="password"
                  required
                  className={`w-full bg-black/20 border rounded-xl pl-12 pr-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none transition-all ${
                    passwordsMismatch ? 'border-red-500/50' : passwordsMatch ? 'border-emerald-500/50' : 'border-white/10 focus:border-[#ff5c7c]'
                  }`}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* CATEGORIES */}
          <div className="pt-4 border-t border-white/10">
            <label className="block text-xs font-medium text-white/60 mb-3 uppercase tracking-wider">What are you focusing on?</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map(cat => {
                const Icon = cat.icon
                const isSelected = selectedCategories.includes(cat.id)
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => toggleCategory(cat.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm transition-all ${
                      isSelected 
                        ? 'bg-[#ff5c7c]/20 border-[#ff5c7c] text-[#ff5c7c]' 
                        : 'bg-white/5 border-white/10 text-white/50 hover:bg-white/10'
                    }`}
                  >
                    <Icon size={16} />
                    {cat.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* LANGUAGE SELECTION */}
          <div>
            <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wider">Quote Language</label>
            <div className="flex bg-black/20 p-1 rounded-xl border border-white/5">
              {['english', 'hindi', 'hinglish'].map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`flex-1 py-2 text-xs font-medium capitalize rounded-lg transition-all ${
                    language === lang ? 'bg-white/10 text-white shadow-sm' : 'text-white/40 hover:text-white'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>
          
          <Button type="submit" className="w-full mt-6 py-3" disabled={loading}>
            {loading ? 'Creating account...' : 'Sign Up'}
          </Button>
        </form>

        <p className="text-center text-sm text-white/50 mt-8">
          Already have an account?{' '}
          <Link to="/login" className="text-[#ff5c7c] hover:text-[#ff8ca5] font-medium transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}