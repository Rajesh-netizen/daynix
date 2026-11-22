
import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  motion,
  AnimatePresence,
  useReducedMotion
} from 'framer-motion'

import { BrandLogo } from '../components/ui/BrandLogo'
import AuthModal from '../components/ui/AuthModal'

import {
  ArrowRight,
  BarChart3,
  Calendar,
  CheckCircle2,
  Shield,
  Sparkles,
  ListTodo,
  Library,
  Target,
  ChevronDown,
  Flame,
  Check,
  Plus,
  ChevronLeft,
  ChevronRight,
  Clock,
  BookOpen,
  Activity,
  Dumbbell,
  Heart,
  Zap,
  TrendingUp,
  Timer,
  Coffee
} from 'lucide-react'


export default function LandingPage() {
  const [, setSearchParams] = useSearchParams()

  const shouldReduceMotion = useReducedMotion()

  // ---------------------------------------
  // FAQ STATE
  // ---------------------------------------

  const [openFaq, setOpenFaq] = useState(null)

  // ---------------------------------------
  // CAROUSEL STATE
  // ---------------------------------------

  const [activeSlide, setActiveSlide] = useState(0)
  const [direction, setDirection] = useState(1)
  const [isHovered, setIsHovered] = useState(false)

  const slides = [
    {
      id: 'dashboard',
      title: 'Dashboard Overview',
      description: 'Your habits, streaks, and daily progress in one place.'
    },
    {
      id: 'study',
      title: 'Study Environment',
      description: 'Stay focused, track study sessions, and build learning consistency.'
    },
    {
      id: 'health',
      title: 'Health Environment',
      description: 'Keep your workouts, wellness goals, and activity on track.'
    }
  ]

  const nextSlide = () => {
    setDirection(1)
    setActiveSlide((previous) => (previous + 1) % slides.length)
  }

  const previousSlide = () => {
    setDirection(-1)
    setActiveSlide((previous) =>
      (previous - 1 + slides.length) % slides.length
    )
  }

  const goToSlide = (index) => {
    if (index === activeSlide) return

    setDirection(index > activeSlide ? 1 : -1)
    setActiveSlide(index)
  }

  // Automatic carousel rotation

  useEffect(() => {
    if (isHovered || shouldReduceMotion) return

    const interval = setInterval(() => {
      setDirection(1)
      setActiveSlide((previous) => (previous + 1) % slides.length)
    }, 5000)

    return () => clearInterval(interval)
  }, [isHovered, shouldReduceMotion, slides.length])


  // ---------------------------------------
  // ANIMATION VARIANTS
  // ---------------------------------------

  const fadeUp = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 30
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0 : 0.6,
        ease: 'easeOut'
      }
    }
  }

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.15
      }
    }
  }

  const slideVariants = {
    enter: (direction) => ({
      x: shouldReduceMotion ? 0 : direction * 100,
      opacity: shouldReduceMotion ? 1 : 0,
      scale: shouldReduceMotion ? 1 : 0.97
    }),

    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      transition: {
        duration: shouldReduceMotion ? 0 : 0.6,
        ease: [0.22, 1, 0.36, 1]
      }
    },

    exit: (direction) => ({
      x: shouldReduceMotion ? 0 : direction * -100,
      opacity: shouldReduceMotion ? 1 : 0,
      scale: shouldReduceMotion ? 1 : 0.97,
      transition: {
        duration: shouldReduceMotion ? 0 : 0.45,
        ease: 'easeInOut'
      }
    })
  }


  // ---------------------------------------
  // HOW IT WORKS CARD ANIMATION VARIANTS
  // ---------------------------------------

  const howItWorksCardVariants = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 45
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0 : 0.7,
        ease: [0.22, 1, 0.36, 1]
      }
    }
  }

  // ---------------------------------------
  // FEATURE CARD ANIMATION VARIANTS
  // ---------------------------------------

  const featureCardVariants = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 55,
      scale: shouldReduceMotion ? 1 : 0.96
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: shouldReduceMotion ? 0 : 0.75,
        ease: [0.22, 1, 0.36, 1]
      }
    }
  }

  const featureStaggerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.22
      }
    }
  }

  const taskItems = [
    { label: 'Daily Coding', delay: 0.2 },
    { label: 'Read 20 Pages', delay: 0.5 },
    { label: 'Morning Workout', delay: 0.8 }
  ]

  const calendarDays = [
    'M', 'T', 'W', 'T', 'F', 'S', 'S'
  ]

  const progressBars = [
    { day: 'M', height: 40 },
    { day: 'T', height: 65 },
    { day: 'W', height: 48 },
    { day: 'T', height: 85 },
    { day: 'F', height: 58 },
    { day: 'S', height: 100 },
    { day: 'S', height: 75 }
  ]


  // ---------------------------------------
  // FAQ DATA
  // ---------------------------------------

  const faqs = [
    {
      q: 'What is DAYNIX?',
      a: 'DAYNIX is a premium personal consistency tracker designed to help you build habits, visualize streaks, and organize your life through interactive calendars.'
    },
    {
      q: 'Is DAYNIX free to use?',
      a: 'Yes, you can create an account and start tracking your habits entirely for free.'
    },
    {
      q: 'Can I create multiple trackers?',
      a: 'Absolutely. You can create unlimited trackers for different habits like fitness, coding, reading, or avoiding bad habits.'
    },
    {
      q: 'Can I organize trackers into collections?',
      a: 'Yes, our Library feature allows you to group similar trackers into custom collections for better organization.'
    },
    {
      q: 'How is my personal data handled?',
      a: 'Your data is securely stored using Supabase authentication and row-level security. Only you can access your trackers and completion history.'
    }
  ]


  // ---------------------------------------
  // BROWSER FRAME HEADER
  // ---------------------------------------

  const BrowserHeader = ({ page }) => (
    <div className="h-11 bg-[#120308] border-b border-white/10 flex items-center px-4 gap-2">

      <div className="w-3 h-3 rounded-full bg-[#ff5f56]" />
      <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
      <div className="w-3 h-3 rounded-full bg-[#27c93f]" />

      <div className="ml-4 h-5 max-w-[180px] w-full bg-white/5 rounded flex items-center px-3 text-[10px] text-white/30 font-mono">
        daynix.app/{page}
      </div>

      <div className="ml-auto hidden sm:flex items-center gap-1 text-[10px] text-white/30">
        <Shield className="w-3 h-3" />
        Secure Preview
      </div>

    </div>
  )


  // ---------------------------------------
  // DASHBOARD PREVIEW
  // ---------------------------------------

  const DashboardPreview = () => (
    <div className="p-4 sm:p-6 md:p-8">

      <div className="flex justify-between items-center mb-6">

        <div>
          <div className="text-[10px] text-white/50 uppercase tracking-widest mb-1">
            Good Afternoon
          </div>

          <div className="text-lg sm:text-xl font-display font-bold text-white">
            Welcome back, Raj
          </div>
        </div>

        <div className="hidden sm:flex h-8 px-4 bg-black border border-white/10 rounded-full items-center gap-2 text-xs font-mono text-white">
          <span className="w-1.5 h-1.5 rounded-full bg-[#ff5c7c] animate-pulse" />
          13:10:04
        </div>

      </div>

      {/* Statistics */}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">

        {[
          { label: 'Total Trackers', val: '6' },
          { label: 'Active', val: '4' },
          { label: 'Completed Today', val: '3', highlight: true },
          { label: 'All-Time', val: '128' }
        ].map((item, index) => (
          <div
            key={index}
            className={`p-3 rounded-xl border ${
              item.highlight
                ? 'bg-[#ff5c7c]/10 border-[#ff5c7c]/30'
                : 'bg-white/5 border-white/10'
            }`}
          >
            <div className="text-[9px] text-white/50 uppercase tracking-wider mb-1">
              {item.label}
            </div>

            <div className={`text-lg font-display font-bold ${
              item.highlight ? 'text-[#ff5c7c]' : 'text-white'
            }`}>
              {item.val}
            </div>
          </div>
        ))}

      </div>

      {/* Dashboard Content */}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        {/* Activity Chart */}

        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">

          <div className="flex items-center justify-between mb-5">
            <div className="text-xs font-medium text-white">
              Activity Overview
            </div>

            <div className="text-[9px] text-white/40">
              Last 7 days
            </div>
          </div>

          <div className="flex items-end gap-2 h-32 pt-4">

            {[40, 60, 30, 80, 50, 90, 100].map((height, index) => (
              <motion.div
                key={index}
                initial={{ height: 0 }}
                animate={{ height: `${height}%` }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.7,
                  delay: shouldReduceMotion ? 0 : index * 0.07
                }}
                className="flex-1 bg-[#ff5c7c]/50 rounded-t-sm"
              />
            ))}

          </div>

          <div className="flex justify-between mt-3 text-[9px] text-white/30">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
              <span key={day}>{day}</span>
            ))}
          </div>

        </div>

        {/* Tracker Card */}

        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col justify-between relative overflow-hidden">

          <div className="absolute top-0 right-0 p-4">
            <div className="w-8 h-8 rounded-full bg-[#ff5c7c] flex items-center justify-center text-white">
              <Check className="w-4 h-4" />
            </div>
          </div>

          <div>
            <div className="text-sm font-display font-semibold text-white mb-1">
              Daily Coding
            </div>

            <div className="text-[10px] text-white/50 mb-5">
              Build better software
            </div>
          </div>

          <div className="flex items-center gap-6 text-xs">

            <div>
              <div className="text-[9px] text-white/40 uppercase mb-1">
                Streak
              </div>

              <div className="font-medium text-white flex items-center gap-1">
                <Flame className="w-3 h-3 text-[#ff5c7c]" />
                12 days
              </div>
            </div>

            <div>
              <div className="text-[9px] text-white/40 uppercase mb-1">
                This Month
              </div>

              <div className="font-medium text-white">
                18 days
              </div>
            </div>

          </div>

          <div className="mt-5">

            <div className="flex justify-between text-[9px] text-white/40 mb-2">
              <span>Progress</span>
              <span className="text-[#ff5c7c]">60%</span>
            </div>

            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '60%' }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 1
                }}
                className="h-full bg-[#ff5c7c] rounded-full"
              />
            </div>

          </div>

        </div>

      </div>

    </div>
  )


  // ---------------------------------------
  // STUDY PREVIEW
  // ---------------------------------------

  const StudyPreview = () => (
    <div className="p-4 sm:p-6 md:p-8">

      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">

        <div>
          <div className="text-[10px] uppercase tracking-widest text-white/40 mb-1">
            Focus Mode
          </div>

          <div className="text-lg sm:text-xl font-display font-bold text-white">
            Study Workspace
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-full px-3 py-1.5 bg-[#ff5c7c]/10 border border-[#ff5c7c]/20 text-[#ff8ca5] text-xs">
          <span className="w-2 h-2 rounded-full bg-[#ff5c7c] animate-pulse" />
          Session Active
        </div>

      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        {/* Timer */}

        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col items-center justify-center min-h-[240px]">

          <div className="flex items-center gap-2 text-xs text-white/50 mb-5">
            <Timer className="w-4 h-4 text-[#ff5c7c]" />
            Focus Session
          </div>

          <div className="relative w-36 h-36 flex items-center justify-center">

            <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">

              <circle
                cx="60"
                cy="60"
                r="52"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="7"
                fill="none"
              />

              <motion.circle
                cx="60"
                cy="60"
                r="52"
                stroke="#ff5c7c"
                strokeWidth="7"
                strokeLinecap="round"
                fill="none"
                strokeDasharray="327"
                initial={{ strokeDashoffset: 327 }}
                animate={{ strokeDashoffset: 98 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 1.5
                }}
              />

            </svg>

            <div className="absolute text-center">
              <div className="text-3xl font-bold font-mono text-white">
                25:00
              </div>
              <div className="text-[9px] text-white/40 uppercase tracking-wider mt-1">
                Remaining
              </div>
            </div>

          </div>

          <div className="flex items-center gap-2 mt-4 text-xs text-white/50">
            <Coffee className="w-3.5 h-3.5 text-[#ff8ca5]" />
            Take a break after your session
          </div>

        </div>

        {/* Study Stats */}

        <div className="space-y-3">

          <div className="bg-white/5 border border-white/10 rounded-2xl p-4">

            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-[#ff5c7c]/10 flex items-center justify-center text-[#ff5c7c]">
                <BookOpen className="w-4 h-4" />
              </div>

              <div>
                <div className="text-sm text-white font-medium">
                  Daily Learning
                </div>
                <div className="text-[10px] text-white/40">
                  Keep your momentum
                </div>
              </div>
            </div>

            <div className="flex justify-between text-xs mb-2">
              <span className="text-white/50">Study goal</span>
              <span className="text-[#ff8ca5]">3 / 4 hours</span>
            </div>

            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '75%' }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 1
                }}
                className="h-full bg-[#ff5c7c] rounded-full"
              />
            </div>

          </div>

          <div className="grid grid-cols-2 gap-3">

            <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
              <Clock className="w-4 h-4 text-[#ff8ca5] mb-3" />
              <div className="text-xl font-bold text-white">3h 20m</div>
              <div className="text-[10px] text-white/40 mt-1">
                Focus time
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
              <Flame className="w-4 h-4 text-[#ff8ca5] mb-3" />
              <div className="text-xl font-bold text-white">14 days</div>
              <div className="text-[10px] text-white/40 mt-1">
                Study streak
              </div>
            </div>

          </div>

          <div className="bg-[#ff5c7c]/10 border border-[#ff5c7c]/20 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <div className="text-xs font-medium text-white">
                Weekly consistency
              </div>
              <div className="text-[10px] text-white/50 mt-1">
                You're building a strong routine
              </div>
            </div>

            <div className="text-xl font-bold text-[#ff8ca5]">
              85%
            </div>
          </div>

        </div>

      </div>

    </div>
  )


  // ---------------------------------------
  // HEALTH PREVIEW
  // ---------------------------------------

  const HealthPreview = () => (
    <div className="p-4 sm:p-6 md:p-8">

      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">

        <div>
          <div className="text-[10px] uppercase tracking-widest text-white/40 mb-1">
            Wellness Overview
          </div>

          <div className="text-lg sm:text-xl font-display font-bold text-white">
            Health Workspace
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-full px-3 py-1.5 bg-[#ff5c7c]/10 border border-[#ff5c7c]/20 text-[#ff8ca5] text-xs">
          <Heart className="w-3.5 h-3.5" />
          Daily Wellness
        </div>

      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        {/* Workout Card */}

        <div className="bg-white/5 border border-white/10 rounded-2xl p-5">

          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#ff5c7c]/10 flex items-center justify-center text-[#ff5c7c]">
                <Dumbbell className="w-5 h-5" />
              </div>

              <div>
                <div className="text-sm font-semibold text-white">
                  Daily Workout
                </div>
                <div className="text-[10px] text-white/40">
                  Fitness progress
                </div>
              </div>
            </div>

            <CheckCircle2 className="w-5 h-5 text-[#ff5c7c]" />
          </div>

          <div className="text-3xl font-bold text-white mb-1">
            45 <span className="text-sm text-white/40 font-normal">min</span>
          </div>

          <div className="text-[10px] text-white/40 mb-5">
            Out of 60 minutes daily goal
          </div>

          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: '75%' }}
              transition={{
                duration: shouldReduceMotion ? 0 : 1
              }}
              className="h-full bg-[#ff5c7c] rounded-full"
            />
          </div>

          <div className="flex justify-between text-[10px] text-white/40 mt-3">
            <span>75% completed</span>
            <span>15 min left</span>
          </div>

        </div>

        {/* Health Activity */}

        <div className="bg-white/5 border border-white/10 rounded-2xl p-5">

          <div className="text-xs text-white/50 mb-4">
            Activity Summary
          </div>

          <div className="space-y-4">

            {[
              {
                label: 'Walking',
                value: '8,420 steps',
                icon: Activity,
                percentage: '84%'
              },
              {
                label: 'Hydration',
                value: '2.0 / 2.5 L',
                icon: Zap,
                percentage: '80%'
              },
              {
                label: 'Exercise',
                value: '45 minutes',
                icon: Dumbbell,
                percentage: '75%'
              }
            ].map((item, index) => {
              const Icon = item.icon

              return (
                <div key={index}>

                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2 text-xs text-white">
                      <Icon className="w-3.5 h-3.5 text-[#ff8ca5]" />
                      {item.label}
                    </div>

                    <span className="text-[10px] text-white/50">
                      {item.value}
                    </span>
                  </div>

                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: item.percentage }}
                      transition={{
                        duration: shouldReduceMotion ? 0 : 0.8,
                        delay: shouldReduceMotion ? 0 : index * 0.1
                      }}
                      className="h-full bg-[#ff5c7c] rounded-full"
                    />
                  </div>

                </div>
              )
            })}

          </div>

        </div>

      </div>

      {/* Health Statistics */}

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-4">

        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
          <Flame className="w-4 h-4 text-[#ff8ca5] mb-3" />
          <div className="text-xl font-bold text-white">21 days</div>
          <div className="text-[10px] text-white/40 mt-1">
            Current streak
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
          <TrendingUp className="w-4 h-4 text-[#ff8ca5] mb-3" />
          <div className="text-xl font-bold text-white">92%</div>
          <div className="text-[10px] text-white/40 mt-1">
            Consistency
          </div>
        </div>

        <div className="col-span-2 md:col-span-1 bg-white/5 border border-white/10 rounded-2xl p-4">
          <Target className="w-4 h-4 text-[#ff8ca5] mb-3" />
          <div className="text-xl font-bold text-white">5 / 6</div>
          <div className="text-[10px] text-white/40 mt-1">
            Goals achieved
          </div>
        </div>

      </div>

    </div>
  )


  // ---------------------------------------
  // CAROUSEL SLIDE CONTENT
  // ---------------------------------------

  const renderSlide = () => {
    switch (activeSlide) {
      case 0:
        return (
          <>
            <BrowserHeader page="dashboard" />
            <DashboardPreview />
          </>
        )

      case 1:
        return (
          <>
            <BrowserHeader page="study" />
            <StudyPreview />
          </>
        )

      case 2:
        return (
          <>
            <BrowserHeader page="health" />
            <HealthPreview />
          </>
        )

      default:
        return null
    }
  }


  // ---------------------------------------
  // MAIN RETURN
  // ---------------------------------------

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-[#0a0104]">

      <AuthModal />

      {/* Background Ambient Glows */}

      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-[#ff5c7c]/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="absolute top-[40%] right-0 w-[600px] h-[600px] bg-[#e8264a]/5 rounded-full blur-[100px] pointer-events-none" />

      {/* 1. STICKY NAVBAR */}

      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a0104]/80 backdrop-blur-xl border-b border-white/5 transition-all">

        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">

          <div className="flex items-center gap-3">
            <BrandLogo className="w-8 h-8" />
            <span className="font-display text-xl font-bold text-white tracking-wide">
              DAYNIX
            </span>
          </div>

          <div className="flex items-center gap-6">

            <button
              onClick={() => setSearchParams({ auth: 'login' })}
              className="text-sm font-medium text-white/70 hover:text-white transition-colors"
            >
              Log In
            </button>

            <button
              onClick={() => setSearchParams({ auth: 'register' })}
              className="px-5 py-2.5 bg-[#ff5c7c] hover:bg-[#ff8ca5] text-white text-sm font-medium rounded-xl transition-all shadow-[0_0_20px_rgba(255,92,124,0.3)]"
            >
              Get Started
            </button>

          </div>

        </div>

      </nav>

      {/* MAIN CONTENT */}

      <main className="flex-1 relative z-10 pt-32 pb-24 space-y-32">

        {/* 2. HERO SECTION */}

        <section className="max-w-6xl mx-auto px-6 flex flex-col items-center text-center">

          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 mb-8"
          >
            <Sparkles className="w-4 h-4 text-[#ff5c7c]" />
            <span className="text-xs font-medium text-white/80">
              The ultimate consistency tracker
            </span>
          </motion.div>

          <motion.h1
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="text-5xl md:text-7xl font-display font-bold text-white tracking-tight leading-tight max-w-4xl"
          >
            Build better habits.
            <br />

            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff5c7c] to-[#ff8ca5]">
              Track your consistency.
            </span>
          </motion.h1>

          <motion.p
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="text-lg md:text-xl text-white/50 max-w-2xl mt-6 mb-10 font-light"
          >
            DAYNIX is a premium habit tracking system that helps you stay disciplined, visualize your streaks, and organize your life.
          </motion.p>

          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="flex flex-col sm:flex-row items-center gap-4"
          >

            <button
              onClick={() => setSearchParams({ auth: 'register' })}
              className="flex items-center gap-2 px-8 py-4 bg-[#ff5c7c] hover:bg-[#ff8ca5] text-white font-semibold rounded-2xl transition-all shadow-[0_0_30px_rgba(255,92,124,0.4)] hover:scale-105"
            >
              Start Tracking for Free
              <ArrowRight className="w-5 h-5" />
            </button>

            <a
              href="#features"
              className="flex items-center gap-2 px-8 py-4 bg-white/5 hover:bg-white/10 text-white font-medium rounded-2xl transition-all border border-white/10"
            >
              Explore Features
            </a>

          </motion.div>

        </section>


        {/* 3. INTERACTIVE PRODUCT PREVIEW CAROUSEL */}

        <section className="max-w-6xl mx-auto px-4 sm:px-6 w-full">

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={fadeUp}
            className="text-center mb-12"
          >

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#ff5c7c]/10 border border-[#ff5c7c]/20 text-[#ff8ca5] text-xs mb-5">
              <Sparkles className="w-3.5 h-3.5" />
              Explore DAYNIX
            </div>

            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">
              Your progress, beautifully organized.
            </h2>

            <p className="text-white/50 max-w-2xl mx-auto">
              Discover a clean, distraction-free experience designed to keep you focused on what matters most.
            </p>

          </motion.div>

          {/* Carousel Container */}

          <div
            className="relative"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >

            {/* Ambient Glow */}

            <div className="absolute -inset-8 bg-[#ff5c7c]/10 blur-[100px] rounded-full pointer-events-none" />

            {/* Browser Frame */}

            <div className="relative rounded-2xl sm:rounded-3xl border border-white/10 bg-[#050001] shadow-[0_20px_80px_-20px_rgba(255,92,124,0.2)] overflow-hidden">

              <AnimatePresence initial={false} custom={direction} mode="wait">

                <motion.div
                  key={slides[activeSlide].id}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  drag={shouldReduceMotion ? false : 'x'}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.12}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -70) nextSlide()
                    if (info.offset.x > 70) previousSlide()
                  }}
                  className="w-full min-w-0"
                >
                  {renderSlide()}
                </motion.div>

              </AnimatePresence>

              {/* Slide Counter */}

              <div className="absolute top-[54px] right-3 sm:right-5 z-20 px-3 py-1.5 bg-black/60 backdrop-blur-md border border-white/10 rounded-full text-[10px] font-mono text-white/70">
                {String(activeSlide + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
              </div>

            </div>

            {/* Navigation Controls */}

            <div className="flex flex-col sm:flex-row items-center justify-between gap-5 mt-7">

              {/* Current Slide Information */}

              <div className="text-center sm:text-left">

                <div className="text-sm font-semibold text-white">
                  {slides[activeSlide].title}
                </div>

                <div className="text-xs text-white/40 mt-1">
                  {slides[activeSlide].description}
                </div>

              </div>

              {/* Controls */}

              <div className="flex items-center gap-4">

                <button
                  type="button"
                  onClick={previousSlide}
                  aria-label="Previous slide"
                  className="w-11 h-11 rounded-full border border-white/10 bg-white/5 hover:bg-[#ff5c7c]/15 hover:border-[#ff5c7c]/40 text-white flex items-center justify-center transition-all active:scale-95"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                {/* Pagination */}

                <div className="flex items-center gap-2">

                  {slides.map((slide, index) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => goToSlide(index)}
                      aria-label={`Go to ${slide.title}`}
                      aria-current={activeSlide === index ? 'true' : undefined}
                      className={`h-2.5 rounded-full transition-all duration-300 ${
                        activeSlide === index
                          ? 'w-8 bg-[#ff5c7c]'
                          : 'w-2.5 bg-white/20 hover:bg-white/50'
                      }`}
                    />
                  ))}

                </div>

                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next slide"
                  className="w-11 h-11 rounded-full border border-white/10 bg-white/5 hover:bg-[#ff5c7c]/15 hover:border-[#ff5c7c]/40 text-white flex items-center justify-center transition-all active:scale-95"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>

              </div>

            </div>

            <div className="text-center mt-5 text-[10px] text-white/30">
              {isHovered
                ? 'Autoplay paused · Explore at your own pace'
                : 'Swipe, click, or use the arrows to explore'}
            </div>

          </div>

        </section>


        {/* 4. HOW IT WORKS SECTION - ANIMATED */}

        <section className="max-w-6xl mx-auto px-6">

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.4 }}
            variants={fadeUp}
            className="text-center mb-16"
          >

            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">
              Your consistency journey starts here.
            </h2>

            <p className="text-white/50">
              Three simple steps to a better routine.
            </p>

          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.2 }}
            variants={{
              hidden: {},
              visible: {
                transition: {
                  staggerChildren: shouldReduceMotion ? 0 : 0.2
                }
              }
            }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >

            {/* CARD 1 - CREATE YOUR TRACKS */}

            <motion.div
              variants={howItWorksCardVariants}
              whileHover={shouldReduceMotion ? {} : {
                y: -8,
                rotateX: 2,
                rotateY: -2,
                transition: { duration: 0.3 }
              }}
              style={{ transformPerspective: 1000 }}
              className="card p-8 bg-white/5 backdrop-blur-md border border-white/10 relative overflow-hidden group hover:border-[#ff5c7c]/40 transition-colors duration-500"
            >

              <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                <span className="text-8xl font-display font-bold">
                  01
                </span>
              </div>

              <motion.div
                animate={shouldReduceMotion ? {} : {
                  y: [0, -5, 0],
                  rotate: [0, -3, 3, 0]
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: 'easeInOut'
                }}
                className="w-12 h-12 bg-[#ff5c7c]/10 rounded-xl flex items-center justify-center mb-6 text-[#ff5c7c]"
              >
                <ListTodo className="w-6 h-6" />
              </motion.div>

              <h3 className="text-xl font-display font-semibold text-white mb-3">
                Create Your Tracks
              </h3>

              <p className="text-sm text-white/50 leading-relaxed relative z-10 mb-7">
                Create personalized trackers for the habits and routines you want to build.
              </p>

              <div className="space-y-3 relative z-10">

                {taskItems.map((task) => (
                  <motion.div
                    key={task.label}
                    initial={false}
                    animate={shouldReduceMotion ? {} : {
                      opacity: [0.45, 1, 1],
                      x: [8, 0, 0]
                    }}
                    transition={{
                      duration: 0.7,
                      delay: task.delay,
                      repeat: Infinity,
                      repeatDelay: 3
                    }}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.04] border border-white/5"
                  >

                    <motion.div
                      initial={false}
                      animate={shouldReduceMotion ? {} : {
                        scale: [0.7, 1.15, 1],
                        backgroundColor: [
                          'rgba(255,92,124,0.08)',
                          'rgba(255,92,124,0.3)',
                          'rgba(255,92,124,0.15)'
                        ]
                      }}
                      transition={{
                        duration: 0.6,
                        delay: task.delay,
                        repeat: Infinity,
                        repeatDelay: 3
                      }}
                      className="w-5 h-5 rounded-md border border-[#ff5c7c]/50 flex items-center justify-center"
                    >
                      <motion.div
                        initial={false}
                        animate={shouldReduceMotion ? {} : {
                          opacity: [0, 1, 1],
                          scale: [0.5, 1.2, 1]
                        }}
                        transition={{
                          duration: 0.5,
                          delay: task.delay,
                          repeat: Infinity,
                          repeatDelay: 3
                        }}
                      >
                        <Check className="w-3 h-3 text-[#ff8ca5]" />
                      </motion.div>
                    </motion.div>

                    <span className="text-xs text-white/70">
                      {task.label}
                    </span>

                    <div className="ml-auto">
                      <CheckCircle2 className="w-4 h-4 text-[#ff5c7c]/70" />
                    </div>

                  </motion.div>
                ))}

              </div>

              <div className="flex items-center gap-2 mt-6 text-[10px] text-white/30 uppercase tracking-wider">
                <Plus className="w-3 h-3 text-[#ff8ca5]" />
                Build your daily routine
              </div>

            </motion.div>


            {/* CARD 2 - STAY CONSISTENT */}

            <motion.div
              variants={howItWorksCardVariants}
              whileHover={shouldReduceMotion ? {} : {
                y: -8,
                rotateX: 2,
                rotateY: 2,
                transition: { duration: 0.3 }
              }}
              style={{ transformPerspective: 1000 }}
              className="card p-8 bg-white/5 backdrop-blur-md border border-white/10 relative overflow-hidden group hover:border-[#ff5c7c]/40 transition-colors duration-500"
            >

              <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                <span className="text-8xl font-display font-bold">
                  02
                </span>
              </div>

              <motion.div
                animate={shouldReduceMotion ? {} : {
                  scale: [1, 1.12, 1],
                  y: [0, -3, 0]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut'
                }}
                className="w-12 h-12 bg-[#ff5c7c]/10 rounded-xl flex items-center justify-center mb-6 text-[#ff5c7c]"
              >
                <Flame className="w-6 h-6" />
              </motion.div>

              <h3 className="text-xl font-display font-semibold text-white mb-3">
                Stay Consistent
              </h3>

              <p className="text-sm text-white/50 leading-relaxed relative z-10 mb-7">
                Record daily progress, mark your calendar, and maintain your streaks.
              </p>

              <div className="flex items-center justify-between p-4 rounded-xl bg-[#ff5c7c]/[0.07] border border-[#ff5c7c]/15 mb-4">

                <div>
                  <div className="text-[10px] text-white/40 uppercase tracking-wider mb-1">
                    Current Streak
                  </div>

                  <div className="flex items-center gap-2">

                    <motion.span
                      animate={shouldReduceMotion ? {} : {
                        scale: [1, 1.12, 1]
                      }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity
                      }}
                      className="text-3xl font-bold text-white"
                    >
                      12
                    </motion.span>

                    <span className="text-xs text-white/50">
                      days
                    </span>

                  </div>
                </div>

                <motion.div
                  animate={shouldReduceMotion ? {} : {
                    rotate: [0, -10, 10, 0],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity
                  }}
                  className="w-12 h-12 rounded-full bg-[#ff5c7c]/15 flex items-center justify-center"
                >
                  <Flame className="w-6 h-6 text-[#ff5c7c]" />
                </motion.div>

              </div>

              <div className="grid grid-cols-7 gap-2">

                {calendarDays.map((day, index) => (
                  <div
                    key={`day-${index}`}
                    className="text-center text-[9px] text-white/30"
                  >
                    {day}
                  </div>
                ))}

                {Array.from({ length: 14 }, (_, index) => (
                  <motion.div
                    key={index}
                    initial={false}
                    animate={shouldReduceMotion ? {} : {
                      backgroundColor: [
                        'rgba(255,92,124,0.08)',
                        'rgba(255,92,124,0.35)',
                        'rgba(255,92,124,0.15)'
                      ],
                      scale: [0.9, 1.08, 1]
                    }}
                    transition={{
                      duration: 0.7,
                      delay: index * 0.07,
                      repeat: Infinity,
                      repeatDelay: 4
                    }}
                    className={`aspect-square rounded-md flex items-center justify-center ${
                      index < 9
                        ? 'bg-[#ff5c7c]/15'
                        : 'bg-white/[0.04]'
                    }`}
                  >
                    {index < 9 && (
                      <Check className="w-3 h-3 text-[#ff8ca5]" />
                    )}
                  </motion.div>
                ))}

              </div>

              <div className="flex items-center gap-2 mt-5 text-[10px] text-white/30 uppercase tracking-wider">
                <Calendar className="w-3 h-3 text-[#ff8ca5]" />
                Every day counts
              </div>

            </motion.div>


            {/* CARD 3 - UNDERSTAND YOUR PROGRESS */}

            <motion.div
              variants={howItWorksCardVariants}
              whileHover={shouldReduceMotion ? {} : {
                y: -8,
                rotateX: 2,
                rotateY: -2,
                transition: { duration: 0.3 }
              }}
              style={{ transformPerspective: 1000 }}
              className="card p-8 bg-white/5 backdrop-blur-md border border-white/10 relative overflow-hidden group hover:border-[#ff5c7c]/40 transition-colors duration-500"
            >

              <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                <span className="text-8xl font-display font-bold">
                  03
                </span>
              </div>

              <motion.div
                animate={shouldReduceMotion ? {} : {
                  y: [0, -5, 0]
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity
                }}
                className="w-12 h-12 bg-[#ff5c7c]/10 rounded-xl flex items-center justify-center mb-6 text-[#ff5c7c]"
              >
                <BarChart3 className="w-6 h-6" />
              </motion.div>

              <h3 className="text-xl font-display font-semibold text-white mb-3">
                Understand Your Progress
              </h3>

              <p className="text-sm text-white/50 leading-relaxed relative z-10 mb-7">
                Use calendars and analytics to understand your consistency over time.
              </p>

              <div className="flex justify-between items-center mb-3">

                <span className="text-xs text-white/50">
                  Weekly progress
                </span>

                <motion.span
                  animate={shouldReduceMotion ? {} : {
                    opacity: [0.65, 1, 0.65]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity
                  }}
                  className="text-sm font-semibold text-[#ff8ca5]"
                >
                  85%
                </motion.span>

              </div>

              <div className="h-2 bg-white/10 rounded-full overflow-hidden mb-6">

                <motion.div
                  initial={{ width: '0%' }}
                  whileInView={{ width: '85%' }}
                  viewport={{ once: false }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 1.5,
                    delay: shouldReduceMotion ? 0 : 0.3,
                    ease: 'easeOut'
                  }}
                  className="h-full bg-gradient-to-r from-[#ff5c7c] to-[#ff8ca5] rounded-full"
                />

              </div>

              <div className="flex items-end justify-between gap-2 h-24 px-1">

                {progressBars.map((bar, index) => (
                  <div
                    key={index}
                    className="flex-1 h-full flex flex-col justify-end items-center gap-2"
                  >

                    <motion.div
                      initial={{ height: '0%' }}
                      whileInView={{
                        height: `${bar.height}%`
                      }}
                      viewport={{ once: false }}
                      transition={{
                        duration: shouldReduceMotion ? 0 : 0.8,
                        delay: shouldReduceMotion ? 0 : index * 0.1,
                        ease: 'easeOut'
                      }}
                      className="w-full max-w-[24px] bg-[#ff5c7c]/50 rounded-t-md relative overflow-hidden"
                    >

                      <motion.div
                        animate={shouldReduceMotion ? {} : {
                          opacity: [0.2, 0.7, 0.2]
                        }}
                        transition={{
                          duration: 2.5,
                          repeat: Infinity,
                          delay: index * 0.15
                        }}
                        className="absolute inset-0 bg-[#ff8ca5]/40"
                      />

                    </motion.div>

                    <span className="text-[9px] text-white/30">
                      {bar.day}
                    </span>

                  </div>
                ))}

              </div>

              <div className="flex items-center gap-2 mt-4 text-[10px] text-white/30 uppercase tracking-wider">
                <TrendingUp className="w-3 h-3 text-[#ff8ca5]" />
                Visualize your growth
              </div>

            </motion.div>

          </motion.div>

        </section>


        {/* 5. FEATURE CARDS SECTION - ENHANCED ANIMATIONS */}

        <section id="features" className="max-w-6xl mx-auto px-6 scroll-mt-24">

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.4 }}
            variants={fadeUp}
            className="text-center mb-16"
          >

            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">
              Everything you need to stay on track.
            </h2>

          </motion.div>


          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.2 }}
            variants={featureStaggerVariants}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >

            {/* -------------------------------- */}
            {/* CARD 1 - INTERACTIVE CALENDARS */}
            {/* -------------------------------- */}

            <motion.div
              variants={featureCardVariants}
              whileHover={shouldReduceMotion ? {} : {
                y: -9,
                rotateX: 2,
                rotateY: -2,
                scale: 1.02
              }}
              transition={{ duration: 0.3 }}
              style={{ transformPerspective: 1000 }}
              className="card p-8 bg-white/5 backdrop-blur-md border border-white/10 hover:border-[#ff5c7c]/50 transition-colors duration-500 group relative overflow-hidden"
            >

              {/* Ambient Glow */}

              <div className="absolute -top-12 -right-12 w-32 h-32 bg-[#ff5c7c]/10 rounded-full blur-3xl group-hover:bg-[#ff5c7c]/20 transition-all duration-500" />

              {/* Animated Calendar Icon */}

              <motion.div
                animate={shouldReduceMotion ? {} : {
                  y: [0, -5, 0],
                  rotate: [0, -4, 4, 0]
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: 'easeInOut'
                }}
                className="w-14 h-14 bg-[#ff5c7c]/10 rounded-2xl flex items-center justify-center mb-6 text-[#ff5c7c] relative z-10"
              >
                <Calendar className="w-7 h-7" />
              </motion.div>

              <h3 className="text-xl font-display font-semibold text-white mb-3 relative z-10">
                Interactive Calendars
              </h3>

              <p className="text-sm text-white/50 leading-relaxed relative z-10">
                Mark your days with a satisfying cross and watch your streak grow day by day.
              </p>

              {/* Calendar Preview */}

              <div className="mt-7 p-4 rounded-2xl bg-black/20 border border-white/5 relative z-10">

                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-medium text-white/70">
                    Weekly activity
                  </span>

                  <span className="text-[10px] text-[#ff8ca5]">
                    This week
                  </span>
                </div>

                <div className="grid grid-cols-7 gap-2">

                  {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => (
                    <div
                      key={`feature-day-${index}`}
                      className="text-center text-[9px] text-white/30"
                    >
                      {day}
                    </div>
                  ))}

                  {[true, true, true, false, true, false, false].map((completed, index) => (
                    <motion.div
                      key={index}
                      initial={shouldReduceMotion ? false : {
                        opacity: 0,
                        scale: 0.5,
                        y: 8
                      }}
                      whileInView={{
                        opacity: 1,
                        scale: 1,
                        y: 0
                      }}
                      viewport={{ once: false }}
                      transition={{
                        duration: shouldReduceMotion ? 0 : 0.4,
                        delay: shouldReduceMotion ? 0 : index * 0.08,
                        ease: 'easeOut'
                      }}
                      animate={shouldReduceMotion ? {} : completed ? {
                        backgroundColor: [
                          'rgba(255,92,124,0.12)',
                          'rgba(255,92,124,0.32)',
                          'rgba(255,92,124,0.18)'
                        ]
                      } : {}}
                      className={`aspect-square rounded-md flex items-center justify-center ${
                        completed
                          ? 'bg-[#ff5c7c]/15'
                          : 'bg-white/[0.04]'
                      }`}
                    >
                      {completed && (
                        <motion.div
                          initial={shouldReduceMotion ? false : {
                            scale: 0,
                            rotate: -45
                          }}
                          whileInView={{
                            scale: 1,
                            rotate: 0
                          }}
                          viewport={{ once: false }}
                          transition={{
                            duration: shouldReduceMotion ? 0 : 0.35,
                            delay: shouldReduceMotion ? 0 : index * 0.08 + 0.15
                          }}
                        >
                          <Check className="w-3 h-3 text-[#ff8ca5]" />
                        </motion.div>
                      )}
                    </motion.div>
                  ))}

                </div>

                {/* Calendar Completion Indicator */}

                <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/5">

                  <span className="text-[10px] text-white/40">
                    Weekly completion
                  </span>

                  <motion.span
                    animate={shouldReduceMotion ? {} : {
                      opacity: [0.6, 1, 0.6]
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity
                    }}
                    className="text-[10px] font-semibold text-[#ff8ca5]"
                  >
                    4 / 7 days
                  </motion.span>

                </div>

              </div>

              <div className="flex items-center gap-2 mt-5 text-[10px] text-white/30 uppercase tracking-wider relative z-10">
                <CheckCircle2 className="w-3 h-3 text-[#ff8ca5]" />
                Every day counts
              </div>

            </motion.div>


            {/* -------------------------------- */}
            {/* CARD 2 - ADVANCED ANALYTICS */}
            {/* -------------------------------- */}

            <motion.div
              variants={featureCardVariants}
              whileHover={shouldReduceMotion ? {} : {
                y: -9,
                rotateX: 2,
                rotateY: 2,
                scale: 1.02
              }}
              transition={{ duration: 0.3 }}
              style={{ transformPerspective: 1000 }}
              className="card p-8 bg-white/5 backdrop-blur-md border border-white/10 hover:border-[#ff5c7c]/50 transition-colors duration-500 group relative overflow-hidden"
            >

              {/* Ambient Glow */}

              <div className="absolute -top-12 -right-12 w-32 h-32 bg-[#ff5c7c]/10 rounded-full blur-3xl group-hover:bg-[#ff5c7c]/20 transition-all duration-500" />

              {/* Animated Analytics Icon */}

              <motion.div
                animate={shouldReduceMotion ? {} : {
                  y: [0, -5, 0],
                  scale: [1, 1.06, 1]
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: 'easeInOut'
                }}
                className="w-14 h-14 bg-[#ff5c7c]/10 rounded-2xl flex items-center justify-center mb-6 text-[#ff5c7c] relative z-10"
              >
                <BarChart3 className="w-7 h-7" />
              </motion.div>

              <h3 className="text-xl font-display font-semibold text-white mb-3 relative z-10">
                Advanced Analytics
              </h3>

              <p className="text-sm text-white/50 leading-relaxed relative z-10">
                Beautiful real-time charts that show your total progress and daily consistency.
              </p>

              {/* Analytics Preview */}

              <div className="mt-7 p-4 rounded-2xl bg-black/20 border border-white/5 relative z-10">

                <div className="flex items-center justify-between mb-5">

                  <span className="text-xs font-medium text-white/70">
                    Activity overview
                  </span>

                  <span className="text-[10px] text-[#ff8ca5]">
                    +18.5%
                  </span>

                </div>

                {/* Animated Chart */}

                <div className="flex items-end justify-between gap-2 h-24">

                  {[35, 55, 42, 78, 58, 92, 72].map((height, index) => (
                    <div
                      key={index}
                      className="flex-1 h-full flex items-end"
                    >
                      <motion.div
                        initial={{ height: '0%' }}
                        whileInView={{
                          height: `${height}%`
                        }}
                        viewport={{ once: false }}
                        transition={{
                          duration: shouldReduceMotion ? 0 : 0.9,
                          delay: shouldReduceMotion ? 0 : index * 0.1,
                          ease: [0.22, 1, 0.36, 1]
                        }}
                        className="w-full rounded-t-md bg-gradient-to-t from-[#ff5c7c]/40 to-[#ff8ca5] relative overflow-hidden"
                      >

                        <motion.div
                          animate={shouldReduceMotion ? {} : {
                            opacity: [0.1, 0.45, 0.1]
                          }}
                          transition={{
                            duration: 2.5,
                            repeat: Infinity,
                            delay: index * 0.15
                          }}
                          className="absolute inset-0 bg-white/30"
                        />

                      </motion.div>
                    </div>
                  ))}

                </div>

                <div className="flex justify-between mt-3 text-[9px] text-white/30">
                  {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => (
                    <span key={index}>{day}</span>
                  ))}
                </div>

                {/* Progress Indicator */}

                <div className="mt-5 pt-4 border-t border-white/5">

                  <div className="flex items-center justify-between mb-2">

                    <span className="text-[10px] text-white/50">
                      Weekly progress
                    </span>

                    <motion.span
                      animate={shouldReduceMotion ? {} : {
                        opacity: [0.6, 1, 0.6]
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity
                      }}
                      className="text-[10px] font-semibold text-[#ff8ca5]"
                    >
                      85%
                    </motion.span>

                  </div>

                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">

                    <motion.div
                      initial={{ width: '0%' }}
                      whileInView={{ width: '85%' }}
                      viewport={{ once: false }}
                      transition={{
                        duration: shouldReduceMotion ? 0 : 1.4,
                        delay: shouldReduceMotion ? 0 : 0.4,
                        ease: 'easeOut'
                      }}
                      className="h-full rounded-full bg-gradient-to-r from-[#ff5c7c] to-[#ff8ca5]"
                    />

                  </div>

                </div>

              </div>

              <div className="flex items-center gap-2 mt-5 text-[10px] text-white/30 uppercase tracking-wider relative z-10">
                <TrendingUp className="w-3 h-3 text-[#ff8ca5]" />
                Visualize your growth
              </div>

            </motion.div>


            {/* -------------------------------- */}
            {/* CARD 3 - CUSTOM COLLECTIONS */}
            {/* -------------------------------- */}

            <motion.div
              variants={featureCardVariants}
              whileHover={shouldReduceMotion ? {} : {
                y: -9,
                rotateX: 2,
                rotateY: -2,
                scale: 1.02
              }}
              transition={{ duration: 0.3 }}
              style={{ transformPerspective: 1000 }}
              className="card p-8 bg-white/5 backdrop-blur-md border border-white/10 hover:border-[#ff5c7c]/50 transition-colors duration-500 group relative overflow-hidden"
            >

              {/* Ambient Glow */}

              <div className="absolute -top-12 -right-12 w-32 h-32 bg-[#ff5c7c]/10 rounded-full blur-3xl group-hover:bg-[#ff5c7c]/20 transition-all duration-500" />

              {/* Animated Library Icon */}

              <motion.div
                animate={shouldReduceMotion ? {} : {
                  y: [0, -5, 0],
                  rotate: [0, -3, 3, 0]
                }}
                transition={{
                  duration: 3.5,
                  repeat: Infinity,
                  ease: 'easeInOut'
                }}
                className="w-14 h-14 bg-[#ff5c7c]/10 rounded-2xl flex items-center justify-center mb-6 text-[#ff5c7c] relative z-10"
              >
                <Library className="w-7 h-7" />
              </motion.div>

              <h3 className="text-xl font-display font-semibold text-white mb-3 relative z-10">
                Custom Collections
              </h3>

              <p className="text-sm text-white/50 leading-relaxed relative z-10">
                Group your habits into libraries like 'Fitness' or 'Learning' to stay organized.
              </p>

              {/* Collection Preview */}

              <div className="mt-7 space-y-3 relative z-10">

                {[
                  {
                    title: 'Fitness',
                    subtitle: '4 trackers',
                    icon: Dumbbell,
                    count: '04'
                  },
                  {
                    title: 'Learning',
                    subtitle: '3 trackers',
                    icon: BookOpen,
                    count: '03'
                  },
                  {
                    title: 'Daily Routine',
                    subtitle: '5 trackers',
                    icon: Target,
                    count: '05'
                  }
                ].map((collection, index) => {
                  const Icon = collection.icon

                  return (
                    <motion.div
                      key={collection.title}
                      initial={shouldReduceMotion ? false : {
                        opacity: 0,
                        x: 25,
                        scale: 0.95
                      }}
                      whileInView={{
                        opacity: 1,
                        x: 0,
                        scale: 1
                      }}
                      viewport={{ once: false }}
                      transition={{
                        duration: shouldReduceMotion ? 0 : 0.5,
                        delay: shouldReduceMotion ? 0 : index * 0.15,
                        ease: 'easeOut'
                      }}
                      whileHover={shouldReduceMotion ? {} : {
                        x: 5,
                        backgroundColor: 'rgba(255,92,124,0.09)',
                        transition: { duration: 0.2 }
                      }}
                      className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.04] border border-white/5"
                    >

                      <motion.div
                        animate={shouldReduceMotion ? {} : {
                          scale: [1, 1.06, 1]
                        }}
                        transition={{
                          duration: 3,
                          repeat: Infinity,
                          delay: index * 0.4
                        }}
                        className="w-10 h-10 rounded-xl bg-[#ff5c7c]/10 flex items-center justify-center text-[#ff8ca5] shrink-0"
                      >
                        <Icon className="w-4 h-4" />
                      </motion.div>

                      <div className="min-w-0">
                        <div className="text-xs font-medium text-white">
                          {collection.title}
                        </div>

                        <div className="text-[10px] text-white/40 mt-1">
                          {collection.subtitle}
                        </div>
                      </div>

                      <div className="ml-auto text-[10px] font-mono text-[#ff8ca5]/70">
                        {collection.count}
                      </div>

                    </motion.div>
                  )
                })}

              </div>

              {/* Collection Footer */}

              <motion.div
                initial={shouldReduceMotion ? false : {
                  opacity: 0,
                  y: 10
                }}
                whileInView={{
                  opacity: 1,
                  y: 0
                }}
                viewport={{ once: false }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.5,
                  delay: shouldReduceMotion ? 0 : 0.5
                }}
                className="flex items-center gap-2 mt-5 text-[10px] text-white/30 uppercase tracking-wider relative z-10"
              >
                <Plus className="w-3 h-3 text-[#ff8ca5]" />
                Organize your daily life
              </motion.div>

            </motion.div>

          </motion.div>

        </section>


        {/* 6. BENEFITS & PRIVACY */}

        <section className="max-w-6xl mx-auto px-6">

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center"
          >

            <motion.div variants={fadeUp} className="space-y-6">

              <h2 className="text-3xl md:text-4xl font-display font-bold text-white leading-tight">
                Why thousands choose DAYNIX.
              </h2>

              <p className="text-white/50 text-lg">
                We focus on what actually works: simplicity, consistency, and visual progress.
              </p>

              <div className="space-y-4 pt-4">

                {[
                  'Build consistent daily routines',
                  'Track multiple habits in one place',
                  'Organize similar trackers into collections',
                  'Monitor streaks and progress',
                  'Understand your consistency through analytics'
                ].map((benefit, index) => (
                  <div key={index} className="flex items-center gap-3">

                    <div className="w-6 h-6 rounded-full bg-[#ff5c7c]/20 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#ff5c7c]" />
                    </div>

                    <span className="text-white/80 font-medium">
                      {benefit}
                    </span>

                  </div>
                ))}

              </div>

            </motion.div>

            <motion.div variants={fadeUp} className="relative">

              <div className="absolute inset-0 bg-gradient-to-tr from-[#ff5c7c]/20 to-transparent rounded-3xl blur-2xl pointer-events-none" />

              <div className="card p-8 bg-white/5 backdrop-blur-xl border border-white/10 relative z-10">

                <div className="flex items-center gap-4 mb-6 pb-6 border-b border-white/10">

                  <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center">
                    <Shield className="w-6 h-6 text-white" />
                  </div>

                  <div>
                    <h4 className="text-white font-medium">
                      Privacy First
                    </h4>

                    <p className="text-xs text-white/50">
                      Your data is yours.
                    </p>
                  </div>

                </div>

                <p className="text-sm text-white/60 leading-relaxed">
                  DAYNIX is built with privacy at its core. We use secure authentication to ensure that your trackers, completion history, and personal progress are strictly accessible only to you. We do not sell your data.
                </p>

              </div>

            </motion.div>

          </motion.div>

        </section>


        {/* 7. FAQ SECTION */}

        <section className="max-w-3xl mx-auto px-6">

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="text-center mb-12"
          >

            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">
              Frequently Asked Questions
            </h2>

          </motion.div>

          <div className="space-y-3">

            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="card bg-white/5 border border-white/10 overflow-hidden"
              >

                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full flex items-center justify-between p-5 text-left transition-colors hover:bg-white/[0.02]"
                >

                  <span className="font-medium text-white">
                    {faq.q}
                  </span>

                  <ChevronDown className={`w-5 h-5 text-white/40 transition-transform duration-300 ${
                    openFaq === index ? 'rotate-180' : ''
                  }`} />

                </button>

                <motion.div
                  initial={false}
                  animate={{
                    height: openFaq === index ? 'auto' : 0,
                    opacity: openFaq === index ? 1 : 0
                  }}
                  className="overflow-hidden"
                >

                  <div className="p-5 pt-0 text-sm text-white/50 leading-relaxed border-t border-white/5">
                    {faq.a}
                  </div>

                </motion.div>

              </motion.div>
            ))}

          </div>

        </section>


        {/* 8. FINAL CTA */}

        <section className="max-w-4xl mx-auto px-6 text-center pt-12">

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="card p-12 bg-gradient-to-b from-[#ff5c7c]/10 to-transparent border border-[#ff5c7c]/20"
          >

            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-6">
              Ready to build better habits?
            </h2>

            <button
              onClick={() => setSearchParams({ auth: 'register' })}
              className="inline-flex items-center gap-2 px-8 py-4 bg-[#ff5c7c] hover:bg-[#ff8ca5] text-white font-semibold rounded-2xl transition-all shadow-[0_0_30px_rgba(255,92,124,0.4)] hover:scale-105"
            >
              Create Your Free Account
              <ArrowRight className="w-5 h-5" />
            </button>

          </motion.div>

        </section>

      </main>


      {/* 9. FOOTER */}

      <footer className="border-t border-white/10 bg-[#050001] pt-16 pb-8 relative z-10">

        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">

          <div className="col-span-1 md:col-span-1">

            <div className="flex items-center gap-2 mb-4">
              <BrandLogo className="w-6 h-6" />
              <span className="font-display text-lg font-bold text-white">
                DAYNIX
              </span>
            </div>

            <p className="text-sm text-white/40 leading-relaxed">
              The premium personal consistency tracker. Build habits, visualize progress, and organize your life.
            </p>

          </div>

          <div>

            <h4 className="text-white font-medium mb-4">
              Product
            </h4>

            <ul className="space-y-2 text-sm text-white/50">

              <li>
                <a href="#features" className="hover:text-[#ff5c7c] transition-colors">
                  Features
                </a>
              </li>

              <li>
                <Link to="/calendar" className="hover:text-[#ff5c7c] transition-colors">
                  Interactive Calendar
                </Link>
              </li>

              <li>
                <Link to="/tracks" className="hover:text-[#ff5c7c] transition-colors">
                  My Tracks
                </Link>
              </li>

              <li>
                <Link to="/library" className="hover:text-[#ff5c7c] transition-colors">
                  Library
                </Link>
              </li>

            </ul>

          </div>

          <div>

            <h4 className="text-white font-medium mb-4">
              Account
            </h4>

            <ul className="space-y-2 text-sm text-white/50">

              <li>
                <button
                  onClick={() => setSearchParams({ auth: 'login' })}
                  className="hover:text-[#ff5c7c] transition-colors"
                >
                  Log In
                </button>
              </li>

              <li>
                <button
                  onClick={() => setSearchParams({ auth: 'register' })}
                  className="hover:text-[#ff5c7c] transition-colors"
                >
                  Get Started
                </button>
              </li>

            </ul>

          </div>

          <div>

            <h4 className="text-white font-medium mb-4">
              Legal
            </h4>

            <ul className="space-y-2 text-sm text-white/50">

              <li>
                <a href="#" className="hover:text-[#ff5c7c] transition-colors">
                  Privacy Policy
                </a>
              </li>

              <li>
                <a href="#" className="hover:text-[#ff5c7c] transition-colors">
                  Terms and Conditions
                </a>
              </li>

            </ul>

          </div>

        </div>

        <div className="max-w-6xl mx-auto px-6 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">

          <p className="text-xs text-white/30">
            © {new Date().getFullYear()} DAYNIX. All rights reserved.
          </p>

        </div>

      </footer>

    </div>
  )
}
