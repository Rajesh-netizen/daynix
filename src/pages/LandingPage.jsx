import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform
} from 'framer-motion'

import { BrandLogo } from '../components/ui/BrandLogo'
import AuthModal from '../components/ui/AuthModal'

import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Coffee,
  Dumbbell,
  Flame,
  Heart,
  LayoutDashboard,
  Library,
  Lock,
  Menu,
  ShieldCheck,
  Sparkles,
  Target,
  Timer,
  TrendingUp,
  X,
  Zap
} from 'lucide-react'

// ======================================================
// DAYNIX DESIGN SYSTEM
// ======================================================

const ease = [0.22, 1, 0.36, 1]

const transition = {
  duration: 0.65,
  ease
}

const calendarDays = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

// ======================================================
// REUSABLE SCROLL REVEAL
// Reveals once and then stays visible.
// ======================================================

function Reveal({ children, className = '', delay = 0 }) {
  const elementRef = useRef(null)

  useEffect(() => {
    const element = elementRef.current

    if (!element) return

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    if (reducedMotion || !('IntersectionObserver' in window)) {
      element.classList.add('daynix-visible')
      return
    }

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            element.classList.add('daynix-visible')
            observer.unobserve(element)
          }
        })
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -45px 0px'
      }
    )

    observer.observe(element)

    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={elementRef}
      className={`daynix-reveal ${className}`}
      style={{ '--reveal-delay': `${delay}ms` }}
    >
      {children}
    </div>
  )
}

// ======================================================
// SHARED SECTION HEADING
// ======================================================

function SectionHeading({
  eyebrow,
  title,
  description,
  centered = true
}) {
  return (
    <div
      className={`max-w-2xl mb-12 ${
        centered ? 'mx-auto text-center' : ''
      }`}
    >
      {eyebrow && (
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#ff8ca5] mb-4">
          <span className="w-5 h-px bg-[#ff5c7c]" />
          {eyebrow}
          <span className="w-5 h-px bg-[#ff5c7c]" />
        </div>
      )}

      <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-semibold text-white leading-tight tracking-tight text-balance">
        {title}
      </h2>

      {description && (
        <p className="text-sm md:text-base text-white/50 mt-5 leading-relaxed text-pretty">
          {description}
        </p>
      )}
    </div>
  )
}

// ======================================================
// ORBITAL CONSISTENCY VISUAL
// CSS + SVG only: lightweight on mobile and desktop.
// ======================================================

function ConsistencyCore({ compact = false }) {
  return (
    <div
      className={`orbit-visual relative flex items-center justify-center ${
        compact
          ? 'w-64 h-64 sm:w-80 sm:h-80'
          : 'w-[290px] h-[290px] sm:w-[390px] sm:h-[390px] md:w-[490px] md:h-[490px]'
      }`}
      role="img"
      aria-label="Glowing orbital paths representing the DAYNIX consistency journey"
    >
      <svg
        viewBox="0 0 500 500"
        className="absolute inset-0 w-full h-full overflow-visible"
        aria-hidden="true"
      >
        <ellipse
          cx="250" cy="250" rx="218" ry="104"
          transform="rotate(-22 250 250)"
          fill="none" stroke="rgba(255,190,205,.28)" strokeWidth="1.2"
        />
        <ellipse
          cx="250" cy="250" rx="178" ry="145"
          transform="rotate(34 250 250)"
          fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="1"
        />
        <ellipse
          cx="250" cy="250" rx="235" ry="72"
          transform="rotate(13 250 250)"
          fill="none" stroke="rgba(255,140,165,.16)" strokeWidth="1"
        />
      </svg>

      <div className="orbit-glow absolute w-[54%] aspect-square rounded-full" />

      <div className="orbit-sphere absolute left-1/2 top-1/2 w-[35%] aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full">
        <div className="absolute inset-[9%] rounded-full border border-white/10" />
        <div className="absolute inset-0 rounded-full orbit-sphere-shine" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <Target className="w-6 h-6 sm:w-7 sm:h-7 text-[#ff9bb0] mb-2" />
          <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.22em] text-white/50">
            Your journey
          </span>
          <span className="text-lg sm:text-xl font-display font-semibold text-white mt-1">
            DAYNIX
          </span>
        </div>
      </div>

      <span className="orbit-node orbit-node-one absolute left-[12%] top-[25%] w-[17%] aspect-square rounded-full" />
      <span className="orbit-node orbit-node-two absolute right-[8%] top-[34%] w-[13%] aspect-square rounded-full" />
      <span className="orbit-node orbit-node-three absolute left-[25%] bottom-[8%] w-[12%] aspect-square rounded-full" />
      <span className="orbit-node orbit-node-four absolute right-[20%] bottom-[13%] w-[9%] aspect-square rounded-full" />

      <div className="absolute top-[7%] right-[1%] orbit-label-card">
        <Flame className="w-3.5 h-3.5 text-[#ff8ca5]" />
        <span>Build streaks</span>
      </div>

      <div className="absolute bottom-[8%] left-[-1%] orbit-label-card">
        <TrendingUp className="w-3.5 h-3.5 text-[#ff8ca5]" />
        <span>See progress</span>
      </div>
    </div>
  )
}

// ======================================================
// CINEMATIC HERO
// ======================================================

function HeroSection({ onRegister }) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <section className="relative max-w-7xl mx-auto px-6 pt-12 sm:pt-16 md:pt-20 pb-12">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="hero-ambient absolute w-[480px] h-[480px] rounded-full bg-[#ff315f]/[0.07] blur-[100px] top-[-100px] left-1/2 -translate-x-1/2" />
        <div className="absolute w-[260px] h-[260px] rounded-full bg-[#8e2446]/[0.09] blur-[90px] right-0 top-[35%]" />
      </div>

      <div className="relative grid grid-cols-1 lg:grid-cols-2 items-center gap-8 lg:gap-4">
        <div className="relative z-10 text-center lg:text-left">
          <Reveal>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#ff8ca5]/20 bg-[#ff5c7c]/[0.07] text-xs text-[#ffb2c2] mb-7">
              <Sparkles className="w-4 h-4" />
              Your personal consistency workspace
            </div>

            <h1 className="text-5xl sm:text-6xl md:text-7xl xl:text-[82px] font-display font-semibold tracking-tight leading-[1.04] text-balance">
              Small steps.
              <br />
              <span className="hero-gradient-text">
                Lasting change.
              </span>
            </h1>

            <p className="text-base md:text-lg text-white/50 leading-relaxed max-w-xl mx-auto lg:mx-0 mt-7">
              Build habits, organize your routines and understand
              your progress. Everything you need to stay consistent,
              brought together in one personal workspace.
            </p>

            <div className="flex flex-col sm:flex-row justify-center lg:justify-start items-center gap-3 mt-9">
              <button
                type="button"
                onClick={onRegister}
                className="group w-full sm:w-auto inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl bg-[#ff5c7c] hover:bg-[#ff7590] text-white text-sm font-semibold transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0104] focus-visible:ring-[#ff8ca5]"
              >
                Start your journey
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>

              <a
                href="#experience"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-white/15 bg-white/[0.03] hover:bg-white/[0.07] text-white/80 text-sm font-medium transition-colors duration-300"
              >
                Explore DAYNIX
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>

            <div className="flex flex-wrap justify-center lg:justify-start gap-x-5 gap-y-3 mt-8 text-xs text-white/40">
              {[
                'Free to start',
                'Personal trackers',
                'Progress insights'
              ].map(item => (
                <span key={item} className="inline-flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#ff8ca5]" />
                  {item}
                </span>
              ))}
            </div>
          </Reveal>
        </div>

        <div className="relative flex items-center justify-center min-h-[340px] sm:min-h-[430px] lg:min-h-[560px]">
          {!shouldReduceMotion && (
            <div className="absolute w-[75%] aspect-square rounded-full border border-[#ff8ca5]/[0.06]" />
          )}

          <Reveal delay={100}>
            <ConsistencyCore />
          </Reveal>

          <div className="absolute bottom-2 sm:bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-white/30 whitespace-nowrap">
            <span className="w-6 h-px bg-[#ff8ca5]/50" />
            Designed around consistency
            <span className="w-6 h-px bg-[#ff8ca5]/50" />
          </div>
        </div>
      </div>
    </section>
  )
}

// ======================================================
// ORBITAL CONSISTENCY ROADMAP
// The four milestones respond to this section's scroll.
// ======================================================

function CinematicStory() {
  const storyRef = useRef(null)
  const shouldReduceMotion = useReducedMotion()
  const [activeMilestone, setActiveMilestone] = useState(null)

  const { scrollYProgress } = useScroll({
    target: storyRef,
    offset: ['start start', 'end end']
  })

  const pathProgress = useTransform(scrollYProgress, [0, 1], [0, 1])
  const orbitRotation = useTransform(
    scrollYProgress,
    [0, 1],
    [0, shouldReduceMotion ? 0 : 24]
  )

  // Activate the four milestones one after another across the full
  // pinned scroll distance. Once activated, each milestone stays visible.
  const nodeOne = useTransform(scrollYProgress, [0.02, 0.16], [0.35, 1])
  const nodeTwo = useTransform(scrollYProgress, [0.25, 0.40], [0.30, 1])
  const nodeThree = useTransform(scrollYProgress, [0.50, 0.66], [0.30, 1])
  const nodeFour = useTransform(scrollYProgress, [0.75, 0.92], [0.30, 1])

  const milestones = [
    {
      number: '01',
      eyebrow: 'Start with intention',
      title: 'Create your tracks.',
      description: 'Choose the routines that matter to you. Give every goal a clear place to grow.',
      detail: 'Start by deciding what deserves your time and attention. Create a track for a habit, study goal, workout, walk, or another routine you want to build. Give it a clear name and make the first step small enough to begin today.',
      why: 'A clear starting point turns a vague intention into something you can actually work on.',
      icon: Target,
      position: 'roadmap-one'
    },
    {
      number: '02',
      eyebrow: 'Build your rhythm',
      title: 'Show up consistently.',
      description: 'Record your activity, protect your streaks and keep moving at your own pace.',
      detail: 'Consistency is built through repeated actions, not perfect days. Use DAYNIX to record your sessions, keep an eye on your streaks, and return to your routine even when a day does not go as planned.',
      why: 'Tracking each effort helps you focus on showing up regularly instead of waiting for motivation.',
      icon: Flame,
      position: 'roadmap-two'
    },
    {
      number: '03',
      eyebrow: 'Make effort visible',
      title: 'Understand your progress.',
      description: 'Use calendars and activity insights to see the patterns behind your effort.',
      detail: 'Look back at your activity calendar and progress summaries to understand when you are most consistent, which routines need attention, and how your effort is adding up over time.',
      why: 'Visible progress makes it easier to recognize patterns, adjust your approach, and make informed decisions about your routines.',
      icon: BarChart3,
      position: 'roadmap-three'
    },
    {
      number: '04',
      eyebrow: 'Keep moving forward',
      title: 'Build change that lasts.',
      description: 'Small actions become meaningful when you keep showing up, one day at a time.',
      detail: 'Use what you have learned to keep refining your tracks. Celebrate the progress you have made, make adjustments when your schedule changes, and keep your next step realistic.',
      why: 'Long-term change comes from a routine you can return to and adapt, not from trying to do everything perfectly.',
      icon: TrendingUp,
      position: 'roadmap-four'
    }
  ]

  const nodeOpacity = [nodeOne, nodeTwo, nodeThree, nodeFour]

  useEffect(() => {
    if (!activeMilestone) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = event => {
      if (event.key === 'Escape') setActiveMilestone(null)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [activeMilestone])

  return (
    <section
      id="experience"
      ref={storyRef}
      className="relative min-h-[380vh] sm:min-h-[400vh] roadmap-section"
    >
      <div className="sticky top-0 min-h-[100svh] flex items-center overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute w-[520px] h-[520px] rounded-full bg-[#ff315f]/[0.055] blur-[110px] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute inset-0 story-grid opacity-25" />
        </div>

        <div className="relative w-full max-w-7xl mx-auto px-6 py-12">
          <div className="text-center mb-7 sm:mb-9">
            <div className="text-xs uppercase tracking-[0.22em] text-[#ff8ca5] mb-3">
              The DAYNIX roadmap
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-semibold text-white">
              Every small step moves you forward.
            </h2>
            <p className="text-sm text-white/45 mt-4 max-w-xl mx-auto">
              A simple journey from setting an intention to understanding how far you have come.
            </p>
          </div>

          <div className="roadmap-stage relative max-w-5xl mx-auto">
            <motion.svg
              viewBox="0 0 1000 520"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none roadmap-svg"
              style={{ rotate: orbitRotation }}
              aria-hidden="true"
            >
              <ellipse
                cx="500" cy="260" rx="455" ry="145"
                transform="rotate(-13 500 260)"
                fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="1.4"
              />
              <ellipse
                cx="500" cy="260" rx="365" ry="205"
                transform="rotate(17 500 260)"
                fill="none" stroke="rgba(255,140,165,.15)" strokeWidth="1.2"
              />
              <motion.path
                d="M 75 185 C 210 40, 360 450, 500 255 S 780 70, 925 330"
                fill="none"
                stroke="rgba(255,140,165,.62)"
                strokeWidth="1.8"
                strokeLinecap="round"
                style={{ pathLength: pathProgress }}
              />
            </motion.svg>

            <div className="roadmap-core absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="roadmap-core-orb rounded-full flex flex-col items-center justify-center">
                <Target className="w-6 h-6 text-[#ff9bb0] mb-2" />
                <span className="text-[9px] uppercase tracking-[0.22em] text-white/45">
                  Your consistency
                </span>
                <span className="text-lg font-display font-semibold text-white mt-1">
                  DAYNIX
                </span>
              </div>
            </div>

            {milestones.map((item, index) => {
              const Icon = item.icon
              return (
                <motion.button
                  type="button"
                  key={item.number}
                  className={`roadmap-milestone ${item.position} text-left cursor-pointer rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0a0104]`}
                  style={{ opacity: nodeOpacity[index] }}
                  onClick={() => setActiveMilestone(item)}
                  whileHover={shouldReduceMotion ? undefined : { y: -4, scale: 1.015 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.985 }}
                  aria-haspopup="dialog"
                  aria-label={`Open details for ${item.title}`}
                >
                  <div className="roadmap-connector" />
                  <div className="roadmap-node">
                    <span>{item.number}</span>
                  </div>
                  <div className="roadmap-copy">
                    <div className="flex items-center gap-2 text-[#ff8ca5] text-[10px] uppercase tracking-[0.18em] mb-2">
                      <Icon className="w-3.5 h-3.5" />
                      {item.eyebrow}
                    </div>
                    <h3 className="text-base sm:text-xl font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-white/50 leading-relaxed mt-2">
                      {item.description}
                    </p>
                    <span className="inline-flex items-center gap-1.5 mt-3 text-[10px] font-semibold uppercase tracking-[0.13em] text-[#ff9bb0]">
                      Explore step <ArrowUpRight className="w-3 h-3" />
                    </span>
                  </div>
                </motion.button>
              )
            })}
          </div>

          <AnimatePresence>
            {activeMilestone && (() => {
              const ActiveIcon = activeMilestone.icon
              return (
                <motion.div
                  className="roadmap-modal-backdrop fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  onMouseDown={event => {
                    if (event.target === event.currentTarget) setActiveMilestone(null)
                  }}
                  onTouchStart={event => {
                    if (event.target === event.currentTarget) setActiveMilestone(null)
                  }}
                >
                  <motion.div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="roadmap-dialog-title"
                    aria-describedby="roadmap-dialog-description"
                    className="roadmap-modal relative w-full max-w-lg overflow-hidden rounded-3xl border border-[#ff8ca5]/20 p-6 sm:p-8"
                    initial={{ opacity: 0, y: 24, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 14, scale: 0.96 }}
                    transition={{ duration: 0.32, ease }}
                    onMouseDown={event => event.stopPropagation()}
                    onTouchStart={event => event.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveMilestone(null)}
                      className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-white/65 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5]"
                      aria-label="Close milestone details"
                    >
                      <X className="h-4 w-4" />
                    </button>

                    <div className="mb-6 flex items-center gap-4">
                      <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-[#ff8ca5]/25 bg-[#ff5c7c]/10 text-[#ff9bb0] shadow-[0_0_35px_rgba(255,92,124,.12)]">
                        <ActiveIcon className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#ff8ca5]">
                          Step {activeMilestone.number} · {activeMilestone.eyebrow}
                        </p>
                        <h3 id="roadmap-dialog-title" className="mt-1 pr-8 text-xl sm:text-2xl font-display font-semibold text-white">
                          {activeMilestone.title}
                        </h3>
                      </div>
                    </div>

                    <p id="roadmap-dialog-description" className="text-sm leading-7 text-white/65">
                      {activeMilestone.detail}
                    </p>

                    <div className="mt-6 rounded-2xl border border-[#ff8ca5]/15 bg-[#ff5c7c]/[0.06] p-4 sm:p-5">
                      <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#ff9bb0]">
                        Why this matters
                      </p>
                      <p className="text-sm leading-6 text-white/70">
                        {activeMilestone.why}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveMilestone(null)}
                      className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#ff5c7c] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#ff7390] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffb5c5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#13070d]"
                    >
                      Got it <Check className="h-4 w-4" />
                    </button>
                  </motion.div>
                </motion.div>
              )
            })()}
          </AnimatePresence>

          <div className="flex items-center justify-center gap-2 mt-6 sm:mt-2">
            <span className="w-8 h-px bg-[#ff8ca5]/50" />
            <span className="text-[10px] uppercase tracking-[0.2em] text-white/30">
              Keep scrolling to reveal all four steps
            </span>
            <span className="w-8 h-px bg-[#ff8ca5]/50" />
          </div>
        </div>
      </div>
    </section>
  )
}

// ======================================================
// FULL-PAGE ORBITAL BACKGROUND
// Its subtle movement follows the entire document scroll.
// ======================================================

function PageOrbit() {
  const shouldReduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll()

  const rotate = useTransform(
    scrollYProgress,
    [0, 1],
    [0, shouldReduceMotion ? 0 : 42]
  )
  const drift = useTransform(
    scrollYProgress,
    [0, 1],
    [0, shouldReduceMotion ? 0 : -90]
  )
  const glow = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [0.18, 0.32, 0.16]
  )
  const reverseRotate = useTransform(
    scrollYProgress,
    [0, 1],
    [0, shouldReduceMotion ? 0 : -55]
  )

  return (
    <div className="page-orbit-layer" aria-hidden="true">
      <motion.div className="page-orbit-ring" style={{ rotate, y: drift }} />
      <motion.div className="page-orbit-glow" style={{ opacity: glow }} />
      <motion.span className="page-orbit-dot page-orbit-dot-a" style={{ rotate }} />
      <motion.span className="page-orbit-dot page-orbit-dot-b" style={{ rotate: reverseRotate }} />
    </div>
  )
}

// ======================================================
// PRODUCT PREVIEW COMPONENTS
// ======================================================

function PreviewHeader({ page }) {
  return (
    <div className="h-12 bg-[#1a1117] border-b border-white/[0.07] flex items-center px-4 gap-2">
      <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
      <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
      <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />

      <div className="ml-4 h-6 max-w-48 w-full bg-white/[0.05] rounded-lg flex items-center px-3 text-xs text-white/40">
        daynix.app/{page}
      </div>

      <div className="ml-auto hidden sm:flex items-center gap-2 text-xs text-white/40">
        <Lock className="w-3 h-3" />
        Private workspace
      </div>
    </div>
  )
}

function DashboardPreview() {
  const metrics = [
    { label: 'Total trackers', value: '06' },
    { label: 'Active', value: '04' },
    { label: 'Completed today', value: '03', active: true },
    { label: 'All time', value: '128' }
  ]

  return (
    <div className="p-4 sm:p-6 md:p-8">
      <div className="flex justify-between items-center mb-7">
        <div>
          <div className="text-xs text-white/40 uppercase tracking-wider mb-2">
            Your workspace
          </div>
          <div className="text-xl md:text-2xl font-display font-semibold text-white">
            Welcome back, Raj
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-full bg-white/[0.05] text-xs text-white/60">
          <span className="w-2 h-2 rounded-full bg-[#ff5c7c]" />
          Your dashboard
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        {metrics.map(metric => (
          <div
            key={metric.label}
            className={`rounded-xl p-4 border ${
              metric.active
                ? 'bg-[#ff5c7c]/10 border-[#ff5c7c]/30'
                : 'bg-[#1a1117] border-white/[0.07]'
            }`}
          >
            <div className="text-xs text-white/40 mb-2">
              {metric.label}
            </div>

            <div className={`text-2xl font-display font-semibold ${
              metric.active ? 'text-[#ff8ca5]' : 'text-white'
            }`}>
              {metric.value}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#1a1117] border border-white/[0.07] rounded-xl p-5">
          <div className="flex justify-between items-center mb-6">
            <span className="text-sm font-medium text-white">
              Activity overview
            </span>
            <span className="text-xs text-white/40">
              Last 7 days
            </span>
          </div>

          <div className="h-32 flex items-end gap-3">
            {[40, 60, 30, 80, 50, 90, 100].map((height, index) => (
              <div
                key={index}
                className="flex-1 rounded-t-md bg-gradient-to-t from-[#a72b4d] to-[#ff8ca5]/80"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>

          <div className="flex justify-between text-xs text-white/30 mt-4">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
              <span key={day}>{day}</span>
            ))}
          </div>
        </div>

        <div className="bg-[#1a1117] border border-white/[0.07] rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-white">
                Daily coding
              </div>
              <div className="text-xs text-white/40 mt-1">
                Build better software
              </div>
            </div>

            <div className="w-9 h-9 rounded-full bg-[#ff5c7c]/15 flex items-center justify-center text-[#ff8ca5]">
              <Check className="w-4 h-4" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 my-6">
            <div>
              <div className="text-xs text-white/40 mb-1">
                Current streak
              </div>
              <div className="text-lg font-semibold text-white flex items-center gap-2">
                <Flame className="w-4 h-4 text-[#ff8ca5]" />
                12 days
              </div>
            </div>

            <div>
              <div className="text-xs text-white/40 mb-1">
                This month
              </div>
              <div className="text-lg font-semibold text-white">
                18 days
              </div>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-2">
              <span className="text-white/40">Progress</span>
              <span className="text-[#ff8ca5]">60%</span>
            </div>

            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full w-[60%] rounded-full bg-[#ff5c7c]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function StudyPreview() {
  return (
    <div className="p-4 sm:p-6 md:p-8">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-7">
        <div>
          <div className="text-xs text-white/40 uppercase tracking-wider mb-2">
            Focus mode
          </div>
          <div className="text-xl md:text-2xl font-display font-semibold text-white">
            Study workspace
          </div>
        </div>

        <div className="px-3 py-2 rounded-full bg-[#ff5c7c]/10 text-[#ff8ca5] text-xs">
          Focus session
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#1a1117] border border-white/[0.07] rounded-xl p-6 flex flex-col items-center justify-center">
          <Timer className="w-5 h-5 text-[#ff8ca5] mb-4" />

          <div className="relative w-40 h-40 flex items-center justify-center">
            <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
              <circle
                cx="60"
                cy="60"
                r="52"
                stroke="#382630"
                strokeWidth="7"
                fill="none"
              />

              <circle
                cx="60"
                cy="60"
                r="52"
                stroke="#ff5c7c"
                strokeWidth="7"
                fill="none"
                strokeDasharray="327"
                strokeDashoffset="98"
                strokeLinecap="round"
              />
            </svg>

            <div className="absolute text-center">
              <div className="text-3xl font-semibold font-mono text-white">
                25:00
              </div>
              <div className="text-xs text-white/40 mt-1">
                Remaining
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-white/40 mt-4">
            <Coffee className="w-4 h-4 text-[#ff8ca5]" />
            Take a break after your session
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-[#1a1117] border border-white/[0.07] rounded-xl p-5">
            <div className="flex items-center gap-3 mb-5">
              <BookOpen className="w-5 h-5 text-[#ff8ca5]" />

              <div>
                <div className="text-sm text-white font-medium">
                  Daily learning
                </div>
                <div className="text-xs text-white/40 mt-1">
                  Keep your momentum
                </div>
              </div>
            </div>

            <div className="flex justify-between text-xs mb-3">
              <span className="text-white/40">Study goal</span>
              <span className="text-[#ff8ca5]">3 / 4 hours</span>
            </div>

            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full w-[75%] bg-[#ff5c7c]" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#1a1117] border border-white/[0.07] rounded-xl p-4">
              <Clock3 className="w-4 h-4 text-[#ff8ca5] mb-3" />
              <div className="text-xl font-semibold text-white">
                3h 20m
              </div>
              <div className="text-xs text-white/40 mt-1">
                Focus time
              </div>
            </div>

            <div className="bg-[#1a1117] border border-white/[0.07] rounded-xl p-4">
              <Flame className="w-4 h-4 text-[#ff8ca5] mb-3" />
              <div className="text-xl font-semibold text-white">
                14 days
              </div>
              <div className="text-xs text-white/40 mt-1">
                Study streak
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function HealthPreview() {
  const activities = [
    { label: 'Walking', value: '8,420 steps', icon: Activity, width: '84%' },
    { label: 'Hydration', value: '2.0 / 2.5 L', icon: Zap, width: '80%' },
    { label: 'Exercise', value: '45 minutes', icon: Dumbbell, width: '75%' }
  ]

  return (
    <div className="p-4 sm:p-6 md:p-8">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-7">
        <div>
          <div className="text-xs text-white/40 uppercase tracking-wider mb-2">
            Wellness overview
          </div>
          <div className="text-xl md:text-2xl font-display font-semibold text-white">
            Health workspace
          </div>
        </div>

        <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-[#ff5c7c]/10 text-[#ff8ca5] text-xs">
          <Heart className="w-4 h-4" />
          Daily wellness
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#1a1117] border border-white/[0.07] rounded-xl p-5">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <Dumbbell className="w-5 h-5 text-[#ff8ca5]" />

              <div>
                <div className="text-sm text-white font-medium">
                  Daily workout
                </div>
                <div className="text-xs text-white/40 mt-1">
                  Fitness progress
                </div>
              </div>
            </div>

            <CheckCircle2 className="w-5 h-5 text-[#ff8ca5]" />
          </div>

          <div className="text-3xl font-semibold text-white">
            45 <span className="text-sm font-normal text-white/40">min</span>
          </div>

          <div className="text-xs text-white/40 mt-2 mb-5">
            Out of 60 minutes daily goal
          </div>

          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full w-[75%] bg-[#ff5c7c]" />
          </div>

          <div className="flex justify-between text-xs text-white/40 mt-3">
            <span>75% completed</span>
            <span>15 min left</span>
          </div>
        </div>

        <div className="bg-[#1a1117] border border-white/[0.07] rounded-xl p-5">
          <div className="text-sm text-white/50 mb-5">
            Activity summary
          </div>

          <div className="space-y-5">
            {activities.map(item => {
              const Icon = item.icon

              return (
                <div key={item.label}>
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2 text-xs text-white">
                      <Icon className="w-4 h-4 text-[#ff8ca5]" />
                      {item.label}
                    </div>

                    <span className="text-xs text-white/50">
                      {item.value}
                    </span>
                  </div>

                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-[#ff5c7c]"
                      style={{ width: item.width }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mt-4">
        {[
          { icon: Flame, value: '21 days', label: 'Current streak' },
          { icon: TrendingUp, value: '92%', label: 'Consistency' },
          { icon: Target, value: '5 / 6', label: 'Goals achieved' }
        ].map(item => {
          const Icon = item.icon

          return (
            <div
              key={item.label}
              className="bg-[#1a1117] border border-white/[0.07] rounded-xl p-3 sm:p-5"
            >
              <Icon className="w-4 h-4 text-[#ff8ca5] mb-3" />

              <div className="text-lg sm:text-xl font-semibold text-white">
                {item.value}
              </div>

              <div className="text-[10px] sm:text-xs text-white/40 mt-1">
                {item.label}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ======================================================
// PRODUCT SHOWCASE
// ======================================================

function ProductShowcase() {
  const [activeSlide, setActiveSlide] = useState(0)

  const slides = [
    {
      id: 'dashboard',
      title: 'One clear view of your progress',
      description: 'See your trackers, activity and completed routines in one workspace.',
      page: 'dashboard',
      component: DashboardPreview
    },
    {
      id: 'study',
      title: 'Make time for focused work',
      description: 'Keep study sessions and learning goals organized.',
      page: 'study',
      component: StudyPreview
    },
    {
      id: 'health',
      title: 'Keep your wellbeing in view',
      description: 'Bring fitness and everyday wellness routines together.',
      page: 'health',
      component: HealthPreview
    }
  ]

  const nextSlide = () => {
    setActiveSlide(current => (current + 1) % slides.length)
  }

  const previousSlide = () => {
    setActiveSlide(current => (
      current - 1 + slides.length
    ) % slides.length)
  }

  const ActivePreview = slides[activeSlide].component

  return (
    <section
      id="preview"
      className="max-w-6xl mx-auto px-6 scroll-mt-32"
    >
      <Reveal>
        <SectionHeading
          eyebrow="Inside DAYNIX"
          title="Your entire routine, in one place."
          description="Explore the spaces that help you organize your habits, focus on your goals and understand your progress."
        />
      </Reveal>

      <Reveal>
        <div className="showcase-shell rounded-2xl md:rounded-3xl overflow-hidden border border-white/10">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={slides[activeSlide].id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease }}
            >
              <PreviewHeader page={slides[activeSlide].page} />
              <ActivePreview />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-5 mt-6">
          <div className="text-center sm:text-left">
            <h3 className="text-lg font-medium text-white">
              {slides[activeSlide].title}
            </h3>

            <p className="text-sm text-white/45 mt-2">
              {slides[activeSlide].description}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={previousSlide}
              aria-label="Previous preview"
              className="w-10 h-10 rounded-full border border-white/10 bg-white/[0.04] text-white flex items-center justify-center hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5]"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveSlide(index)}
                  aria-label={`Show ${slide.title}`}
                  aria-current={activeSlide === index ? 'true' : undefined}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    activeSlide === index
                      ? 'w-8 bg-[#ff5c7c]'
                      : 'w-2 bg-white/25 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next preview"
              className="w-10 h-10 rounded-full border border-white/10 bg-white/[0.04] text-white flex items-center justify-center hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5]"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-white/30 mt-5">
          Use the arrows to explore
        </p>
      </Reveal>
    </section>
  )
}

// ======================================================
// BENEFITS
// ======================================================

function BenefitsSection() {
  const benefits = [
    {
      icon: Target,
      number: '01',
      title: 'Build routines that fit your life',
      description: 'Create individual trackers for the habits and activities you want to practice consistently.'
    },
    {
      icon: CalendarDays,
      number: '02',
      title: 'See your consistency clearly',
      description: 'Use calendars and streaks to understand how regularly you show up.'
    },
    {
      icon: BarChart3,
      number: '03',
      title: 'Understand your progress',
      description: 'Turn everyday activity into a clearer picture of your long-term habits.'
    }
  ]

  return (
    <section className="max-w-6xl mx-auto px-6">
      <Reveal>
        <SectionHeading
          eyebrow="Why DAYNIX"
          title="Make progress easier to see."
          description="A good routine becomes easier to maintain when you can see what you are doing and how far you have come."
        />
      </Reveal>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {benefits.map((item, index) => {
          const Icon = item.icon

          return (
            <Reveal key={item.number} delay={index * 70}>
              <article className="feature-card h-full p-6 md:p-8 rounded-2xl border border-white/[0.08]">
                <div className="flex items-center justify-between mb-10">
                  <div className="w-11 h-11 rounded-xl bg-[#ff5c7c]/10 border border-[#ff8ca5]/10 flex items-center justify-center text-[#ff8ca5]">
                    <Icon className="w-5 h-5" />
                  </div>

                  <span className="text-xs text-white/30 font-mono">
                    {item.number}
                  </span>
                </div>

                <h3 className="text-xl font-semibold text-white mb-3">
                  {item.title}
                </h3>

                <p className="text-sm text-white/50 leading-relaxed">
                  {item.description}
                </p>
              </article>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}

// ======================================================
// HOW IT WORKS
// ======================================================

function HowItWorks() {
  const steps = [
    {
      icon: LayoutDashboard,
      title: 'Create your tracks',
      description: 'Choose the habits and routines you want to follow. Create a tracker for each one.',
      detail: 'Set up your personal routine'
    },
    {
      icon: Flame,
      title: 'Show up each day',
      description: 'Record your activity, mark completed days and build a record of consistency.',
      detail: 'Keep your streak moving'
    },
    {
      icon: BarChart3,
      title: 'Review your progress',
      description: 'Use your calendar and analytics to understand your habits over time.',
      detail: 'Learn from your activity'
    }
  ]

  return (
    <section className="max-w-6xl mx-auto px-6">
      <Reveal>
        <SectionHeading
          eyebrow="A simple routine"
          title="Three steps. One consistent habit."
          description="Start with a small routine and let your progress build over time."
        />
      </Reveal>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {steps.map((step, index) => {
          const Icon = step.icon

          return (
            <Reveal key={step.title} delay={index * 70}>
              <article className="feature-card relative h-full p-6 md:p-8 rounded-2xl border border-white/[0.08]">
                <div className="flex items-center justify-between mb-10">
                  <div className="w-12 h-12 rounded-xl bg-[#ff5c7c]/10 border border-[#ff8ca5]/10 text-[#ff8ca5] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>

                  <span className="text-4xl font-display font-semibold text-white/[0.08]">
                    0{index + 1}
                  </span>
                </div>

                <h3 className="text-xl font-semibold text-white mb-3">
                  {step.title}
                </h3>

                <p className="text-sm text-white/50 leading-relaxed mb-8">
                  {step.description}
                </p>

                <div className="flex items-center gap-2 text-xs text-[#ff8ca5]">
                  <CheckCircle2 className="w-4 h-4" />
                  {step.detail}
                </div>
              </article>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}

// ======================================================
// BRAND TAGLINE
// ======================================================

function TaglineSection() {
  return (
    <section className="relative max-w-6xl mx-auto px-6 py-12 md:py-24 overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute w-72 h-72 rounded-full bg-[#ff315f]/[0.06] blur-[90px] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />
      </div>

      <Reveal>
        <div className="relative max-w-4xl mx-auto text-center">
          <div className="text-xs uppercase tracking-[0.2em] text-[#ff8ca5] mb-8">
            The DAYNIX philosophy
          </div>

          <h2 className="text-4xl sm:text-5xl md:text-6xl font-display font-semibold leading-tight tracking-tight">
            Small actions create
            <br />
            <span className="hero-gradient-text">
              lasting consistency.
            </span>
          </h2>

          <p className="text-sm md:text-base text-white/45 max-w-xl mx-auto mt-8 leading-relaxed">
            Progress is not about doing everything at once.
            It is about showing up, tracking what matters and
            building a routine you can keep.
          </p>
        </div>
      </Reveal>
    </section>
  )
}

// ======================================================
// FEATURES
// ======================================================

function FeaturesSection() {
  const features = [
    {
      icon: CalendarDays,
      title: 'Interactive calendars',
      description: 'Mark completed days and see your activity take shape over time.',
      visual: 'calendar'
    },
    {
      icon: BarChart3,
      title: 'Progress analytics',
      description: 'Understand your activity through visual summaries and consistency data.',
      visual: 'analytics'
    },
    {
      icon: Library,
      title: 'Custom collections',
      description: 'Group related trackers into collections such as fitness, learning and daily routines.',
      visual: 'collections'
    }
  ]

  return (
    <section
      id="features"
      className="max-w-6xl mx-auto px-6 scroll-mt-32"
    >
      <Reveal>
        <SectionHeading
          eyebrow="Your tools"
          title="Everything has its place."
          description="Keep your routines organized without making your day feel complicated."
        />
      </Reveal>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {features.map((feature, index) => {
          const Icon = feature.icon

          return (
            <Reveal key={feature.title} delay={index * 70}>
              <article className="feature-card h-full rounded-2xl border border-white/[0.08] overflow-hidden">
                <div className="p-6 pb-3">
                  <div className="w-11 h-11 rounded-xl bg-[#ff5c7c]/10 border border-[#ff8ca5]/10 text-[#ff8ca5] flex items-center justify-center mb-5">
                    <Icon className="w-5 h-5" />
                  </div>

                  <h3 className="text-xl font-semibold text-white mb-3">
                    {feature.title}
                  </h3>

                  <p className="text-sm text-white/50 leading-relaxed">
                    {feature.description}
                  </p>
                </div>

                <div className="p-6 pt-5">
                  {feature.visual === 'calendar' && (
                    <div className="rounded-xl bg-[#0d080c] border border-white/[0.07] p-4">
                      <div className="flex justify-between text-xs text-white/40 mb-4">
                        <span>Weekly activity</span>
                        <span>7 days</span>
                      </div>

                      <div className="grid grid-cols-7 gap-2">
                        {calendarDays.map((day, index) => (
                          <div key={index} className="text-center">
                            <div className="text-xs text-white/30 mb-2">
                              {day}
                            </div>

                            <div className={`aspect-square rounded-md flex items-center justify-center ${
                              [0, 1, 2, 4].includes(index)
                                ? 'bg-[#ff5c7c]/20 text-[#ff8ca5]'
                                : 'bg-white/[0.05] text-white/20'
                            }`}>
                              {[0, 1, 2, 4].includes(index) && (
                                <Check className="w-3 h-3" />
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {feature.visual === 'analytics' && (
                    <div className="rounded-xl bg-[#0d080c] border border-white/[0.07] p-4">
                      <div className="flex justify-between text-xs text-white/40 mb-5">
                        <span>Activity overview</span>
                        <span>Example data</span>
                      </div>

                      <div className="flex items-end gap-2 h-24">
                        {[35, 55, 42, 78, 58, 92, 72].map((height, index) => (
                          <div
                            key={index}
                            className="flex-1 bg-gradient-to-t from-[#a72b4d] to-[#ff8ca5]/80 rounded-t-sm"
                            style={{ height: `${height}%` }}
                          />
                        ))}
                      </div>

                      <div className="flex justify-between text-xs text-white/30 mt-3">
                        {calendarDays.map((day, index) => (
                          <span key={index}>{day}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {feature.visual === 'collections' && (
                    <div className="rounded-xl bg-[#0d080c] border border-white/[0.07] p-3 space-y-2">
                      {[
                        { title: 'Fitness', count: '04 trackers', icon: Dumbbell },
                        { title: 'Learning', count: '03 trackers', icon: BookOpen },
                        { title: 'Daily routine', count: '05 trackers', icon: Target }
                      ].map(item => {
                        const ItemIcon = item.icon

                        return (
                          <div
                            key={item.title}
                            className="flex items-center gap-3 p-3 rounded-lg bg-white/[0.04]"
                          >
                            <ItemIcon className="w-4 h-4 text-[#ff8ca5]" />

                            <span className="text-xs text-white">
                              {item.title}
                            </span>

                            <span className="ml-auto text-xs text-white/40">
                              {item.count}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              </article>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}

// ======================================================
// PRIVACY
// ======================================================

function PrivacySection() {
  return (
    <section className="max-w-6xl mx-auto px-6">
      <Reveal>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div>
            <div className="text-xs uppercase tracking-[0.18em] text-[#ff8ca5] mb-4">
              Your space stays yours
            </div>

            <h2 className="text-3xl md:text-5xl font-display font-semibold text-white leading-tight text-balance">
              Your progress is personal.
            </h2>

            <p className="text-sm md:text-base text-white/50 leading-relaxed mt-6 max-w-lg">
              Your trackers and completion history belong to your account.
              DAYNIX uses Supabase authentication and row level security to
              protect access to personal tracking data.
            </p>

            <div className="flex items-center gap-3 mt-8">
              <div className="w-10 h-10 rounded-xl bg-[#ff5c7c]/10 text-[#ff8ca5] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>

              <div>
                <div className="text-sm font-medium text-white">
                  Privacy focused
                </div>

                <div className="text-xs text-white/40 mt-1">
                  Your account controls access to your data.
                </div>
              </div>
            </div>
          </div>

          <div className="privacy-panel rounded-2xl border border-white/[0.08] p-6 md:p-10">
            <div className="w-14 h-14 rounded-2xl bg-[#ff5c7c]/10 text-[#ff8ca5] flex items-center justify-center mb-8">
              <Lock className="w-6 h-6" />
            </div>

            <h3 className="text-2xl font-semibold text-white mb-4">
              Built around your account
            </h3>

            <p className="text-sm text-white/50 leading-relaxed">
              Your trackers, collections and completion history are
              organized within your personal workspace. Access is
              managed through your authenticated account.
            </p>

            <div className="mt-8 pt-6 border-t border-white/10 flex items-center gap-3 text-sm text-[#ff8ca5]">
              <CheckCircle2 className="w-4 h-4" />
              Account based access
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

// ======================================================
// FAQ
// ======================================================

function FAQSection() {
  const [openFaq, setOpenFaq] = useState(0)

  const faqs = [
    {
      question: 'What is DAYNIX?',
      answer: 'DAYNIX is a personal consistency tracker that helps you build habits, monitor streaks, organize routines and understand your progress.'
    },
    {
      question: 'Is DAYNIX free to use?',
      answer: 'Yes. You can create an account and start tracking your habits for free.'
    },
    {
      question: 'Can I create multiple trackers?',
      answer: 'Yes. You can create individual trackers for activities such as studying, coding, reading, fitness and other daily routines.'
    },
    {
      question: 'Can I organize trackers into collections?',
      answer: 'Yes. The Library feature lets you group related trackers into custom collections so your workspace stays organized.'
    },
    {
      question: 'How can I monitor my consistency?',
      answer: 'You can use your tracking calendar, streak information and analytics to review your activity over time.'
    },
    {
      question: 'How is my personal data handled?',
      answer: 'DAYNIX uses Supabase authentication and row level security to manage access to your personal trackers and completion history.'
    }
  ]

  return (
    <section
      id="faq"
      className="max-w-3xl mx-auto px-6 scroll-mt-32"
    >
      <Reveal>
        <SectionHeading
          eyebrow="Questions and answers"
          title="A few things you might want to know."
          description="Everything you need to know before starting your DAYNIX account."
        />
      </Reveal>

      <Reveal>
        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index

            return (
              <article
                key={faq.question}
                className="rounded-xl border border-white/[0.08] bg-[#160d13] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-5 p-5 text-left hover:bg-white/[0.03] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#ff8ca5]"
                >
                  <span className="text-sm md:text-base font-medium text-white">
                    {faq.question}
                  </span>

                  <ChevronDown
                    className={`w-5 h-5 shrink-0 text-white/50 transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <div
                  className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 pb-5 text-sm text-white/50 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </Reveal>
    </section>
  )
}

// ======================================================
// NAVIGATION
// ======================================================

function Navigation({ onLogin, onRegister }) {
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  const navItems = [
    { label: 'Experience', href: '#experience' },
    { label: 'Product', href: '#preview' },
    { label: 'Features', href: '#features' },
    { label: 'FAQ', href: '#faq' }
  ]

  return (
    <>
      <nav
        aria-label="Main navigation"
        className="fixed top-3 sm:top-5 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-24px)] max-w-6xl"
      >
        <div className="nav-glass flex items-center justify-between gap-4 px-4 sm:px-6 py-3 rounded-2xl border border-white/10 shadow-2xl">
          <Link
            to="/"
            aria-label="DAYNIX home"
            className="flex items-center gap-3 shrink-0"
          >
            <BrandLogo className="w-8 h-8" />

            <span className="font-display text-lg font-semibold tracking-wide text-white">
              DAYNIX
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-7">
            {navItems.map(item => (
              <a
                key={item.label}
                href={item.href}
                className="text-sm text-white/60 hover:text-white transition-colors duration-300"
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-5">
            <button
              type="button"
              onClick={onLogin}
              className="text-sm font-medium text-white/70 hover:text-white transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5] rounded-md"
            >
              Log in
            </button>

            <button
              type="button"
              onClick={onRegister}
              className="px-4 py-2 rounded-lg bg-[#ff5c7c] hover:bg-[#ff7590] text-sm font-semibold text-white transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5]"
            >
              Get started
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen(value => !value)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className="md:hidden w-10 h-10 flex items-center justify-center rounded-lg bg-white/[0.06] text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5]"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={menuOpen ? 'close' : 'open'}
                initial={{ opacity: 0, rotate: -45 }}
                animate={{ opacity: 1, rotate: 0 }}
                exit={{ opacity: 0, rotate: 45 }}
                transition={{ duration: 0.2 }}
              >
                {menuOpen
                  ? <X className="w-5 h-5" />
                  : <Menu className="w-5 h-5" />
                }
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-[#0a0104]/[0.98] md:hidden"
          >
            <div className="flex flex-col justify-center min-h-screen px-8 pt-20 pb-10">
              {navItems.map((item, index) => (
                <motion.a
                  key={item.label}
                  href={item.href}
                  onClick={closeMenu}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    ...transition,
                    delay: index * 0.05
                  }}
                  className="py-5 border-b border-white/10 text-3xl font-display font-semibold text-white"
                >
                  {item.label}
                  <ArrowUpRight className="inline-block w-5 h-5 ml-3 text-[#ff8ca5]" />
                </motion.a>
              ))}

              <div className="flex flex-col gap-3 mt-10">
                <button
                  type="button"
                  onClick={() => {
                    closeMenu()
                    onLogin()
                  }}
                  className="w-full py-3 rounded-xl border border-white/15 text-white font-medium"
                >
                  Log in
                </button>

                <button
                  type="button"
                  onClick={() => {
                    closeMenu()
                    onRegister()
                  }}
                  className="w-full py-3 rounded-xl bg-[#ff5c7c] text-white font-semibold"
                >
                  Get started
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

// ======================================================
// FINAL CTA
// ======================================================

function FinalCTA({ onRegister }) {
  return (
    <section className="max-w-6xl mx-auto px-6">
      <Reveal>
        <div className="cta-panel relative overflow-hidden rounded-2xl md:rounded-3xl border border-[#ff8ca5]/15 p-8 md:p-16 text-center">
          <div className="absolute w-80 h-80 rounded-full bg-[#ff315f]/10 blur-[90px] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none" />

          <div className="relative">
            <div className="w-14 h-14 rounded-2xl bg-[#ff5c7c]/10 border border-[#ff8ca5]/15 text-[#ff8ca5] flex items-center justify-center mx-auto mb-7">
              <Sparkles className="w-6 h-6" />
            </div>

            <h2 className="text-3xl md:text-5xl font-display font-semibold text-white leading-tight max-w-2xl mx-auto text-balance">
              Your next consistent day starts here.
            </h2>

            <p className="text-sm md:text-base text-white/50 max-w-xl mx-auto mt-5 mb-8 leading-relaxed">
              Create your free DAYNIX account and give your daily routines a place to grow.
            </p>

            <button
              type="button"
              onClick={onRegister}
              className="group inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl bg-[#ff5c7c] hover:bg-[#ff7590] text-white text-sm font-semibold transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#160d13] focus-visible:ring-[#ff8ca5]"
            >
              Start tracking for free
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>

            <p className="text-xs text-white/35 mt-5">
              Free to start. Your routine, your pace.
            </p>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

// ======================================================
// FOOTER
// ======================================================

function Footer({ onLogin, onRegister }) {
  return (
    <footer className="border-t border-white/[0.08] bg-[#080307] pt-14 pb-8">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 pb-12">
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-3 mb-5">
              <BrandLogo className="w-8 h-8" />

              <span className="font-display text-xl font-semibold text-white">
                DAYNIX
              </span>
            </Link>

            <p className="text-sm text-white/45 max-w-sm leading-relaxed">
              A personal consistency tracker for building habits,
              organizing routines and understanding your progress.
            </p>

            <div className="flex items-center gap-2 mt-6 text-xs text-white/35">
              <span className="w-2 h-2 rounded-full bg-[#ff5c7c]" />
              Built around consistency.
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-5">
              Explore
            </h3>

            <ul className="space-y-3 text-sm text-white/45">
              <li>
                <a href="#preview" className="hover:text-white transition-colors duration-300">
                  Product
                </a>
              </li>

              <li>
                <a href="#features" className="hover:text-white transition-colors duration-300">
                  Features
                </a>
              </li>

              <li>
                <Link to="/calendar" className="hover:text-white transition-colors duration-300">
                  Calendar
                </Link>
              </li>

              <li>
                <Link to="/tracks" className="hover:text-white transition-colors duration-300">
                  My tracks
                </Link>
              </li>

              <li>
                <Link to="/library" className="hover:text-white transition-colors duration-300">
                  Library
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-5">
              Account
            </h3>

            <ul className="space-y-3 text-sm text-white/45">
              <li>
                <button
                  type="button"
                  onClick={onLogin}
                  className="hover:text-white transition-colors duration-300"
                >
                  Log in
                </button>
              </li>

              <li>
                <button
                  type="button"
                  onClick={onRegister}
                  className="hover:text-white transition-colors duration-300"
                >
                  Create account
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/[0.08] pt-7 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-white/35">
            © {new Date().getFullYear()} DAYNIX. All rights reserved.
          </p>

          <p className="text-xs text-white/35">
            Small steps. Lasting change.
          </p>
        </div>
      </div>
    </footer>
  )
}

// ======================================================
// MAIN LANDING PAGE
// ======================================================

export default function LandingPage() {
  const [, setSearchParams] = useSearchParams()

  const openLogin = () => {
    setSearchParams({ auth: 'login' })
  }

  const openRegister = () => {
    setSearchParams({ auth: 'register' })
  }

  // SEO metadata
  useEffect(() => {
    document.title = 'DAYNIX | Build habits. Track consistency.'

    let description = document.querySelector(
      'meta[name="description"]'
    )

    const createdDescription = !description

    if (!description) {
      description = document.createElement('meta')
      description.name = 'description'
      document.head.appendChild(description)
    }

    const previousDescription = description.content

    description.content =
      'Build better habits with DAYNIX. Track daily routines, monitor streaks, organize activities and understand your progress.'

    return () => {
      if (createdDescription) {
        description.remove()
      } else {
        description.content = previousDescription
      }
    }
  }, [])

  return (
    <div className="daynix-landing relative isolate min-h-screen text-white overflow-x-clip selection:bg-[#ff5c7c]/30 selection:text-white">

      <style>{`
        .daynix-landing {
          background:
            radial-gradient(ellipse at 50% -15%, rgba(112, 24, 53, 0.22), transparent 48%),
            linear-gradient(180deg, #0d050a 0%, #0a0104 48%, #080307 100%);
        }

        .daynix-reveal {
          opacity: 0;
          transform: translate3d(0, 26px, 0);
          transition:
            opacity 700ms cubic-bezier(0.22, 1, 0.36, 1),
            transform 700ms cubic-bezier(0.22, 1, 0.36, 1);
          transition-delay: var(--reveal-delay, 0ms);
          will-change: opacity, transform;
        }

        .daynix-reveal.daynix-visible {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }

        .hero-gradient-text {
          background: linear-gradient(100deg, #ffffff 5%, #ffb5c5 48%, #ff5c7c 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .hero-ambient {
          pointer-events: none;
        }


        .story-grid {
          background-image:
            linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
          background-size: 58px 58px;
          mask-image: radial-gradient(ellipse at center, black 15%, transparent 75%);
          -webkit-mask-image: radial-gradient(ellipse at center, black 15%, transparent 75%);
        }

        .feature-card {
          background:
            linear-gradient(145deg, rgba(255,255,255,0.045), rgba(255,255,255,0.012)),
            #140a10;
          transition:
            border-color 250ms ease,
            background-color 250ms ease,
            transform 250ms ease;
        }

        .feature-card:hover {
          border-color: rgba(255, 140, 165, 0.3);
          transform: translateY(-3px);
        }

        .showcase-shell {
          background:
            radial-gradient(ellipse at 50% 0%, rgba(255, 92, 124, 0.07), transparent 55%),
            #0e070c;
          box-shadow: 0 25px 80px rgba(0, 0, 0, 0.25);
        }

        .privacy-panel {
          background:
            radial-gradient(ellipse at 90% 0%, rgba(255, 92, 124, 0.08), transparent 60%),
            #160d13;
        }

        .cta-panel {
          background:
            radial-gradient(ellipse at 50% 0%, rgba(255, 92, 124, 0.13), transparent 65%),
            linear-gradient(145deg, #1b0d15, #10070c);
        }

        .nav-glass {
          background: rgba(17, 8, 13, 0.88);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
        }


        /* Orbital spheres */
        .orbit-glow {
          background: radial-gradient(circle, rgba(255,92,124,.18), rgba(125,35,75,.08) 48%, transparent 72%);
          filter: blur(20px);
        }

        .orbit-sphere {
          background: radial-gradient(circle at 32% 22%, #4b2837 0%, #170d14 42%, #050306 78%);
          border: 1px solid rgba(255,190,205,.22);
          box-shadow: inset -18px -20px 35px rgba(0,0,0,.82), inset 8px 8px 20px rgba(255,210,220,.08), 0 0 42px rgba(255,92,124,.18);
          overflow: hidden;
        }

        .orbit-sphere-shine {
          background: radial-gradient(ellipse at 75% 78%, rgba(255,92,124,.95), transparent 27%), radial-gradient(ellipse at 28% 20%, rgba(255,255,255,.18), transparent 35%);
          filter: blur(1px);
          pointer-events: none;
        }

        .orbit-node {
          background: radial-gradient(circle at 32% 25%, #422532 0%, #080609 54%, #020103 78%);
          border: 1px solid rgba(255,190,205,.2);
          box-shadow: inset -8px -10px 18px rgba(0,0,0,.8), 0 0 22px rgba(255,92,124,.2);
        }

        .orbit-node-one { box-shadow: inset -8px -10px 18px rgba(0,0,0,.8), 0 0 25px rgba(255,92,124,.32); }
        .orbit-node-two { box-shadow: inset -8px -10px 18px rgba(0,0,0,.8), 0 0 25px rgba(180,70,145,.3); }
        .orbit-node-three { box-shadow: inset -8px -10px 18px rgba(0,0,0,.8), 0 0 25px rgba(255,140,165,.25); }
        .orbit-node-four { box-shadow: inset -8px -10px 18px rgba(0,0,0,.8), 0 0 25px rgba(120,60,100,.3); }

        .orbit-label-card {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 8px 11px;
          border: 1px solid rgba(255,255,255,.1);
          border-radius: 12px;
          background: rgba(20,9,15,.82);
          color: rgba(255,255,255,.7);
          font-size: 10px;
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
        }

        /* Scroll roadmap */
        .roadmap-stage {
          height: min(58vh, 560px);
          min-height: 420px;
        }

        .roadmap-svg { overflow: visible; }

        .roadmap-core {
          width: clamp(100px, 15vw, 160px);
          aspect-ratio: 1;
          z-index: 1;
        }

        .roadmap-core-orb {
          width: 100%;
          height: 100%;
          background: radial-gradient(circle at 35% 25%, #432331, #100810 58%, #030204 85%);
          border: 1px solid rgba(255,180,200,.25);
          box-shadow: inset -12px -14px 26px rgba(0,0,0,.8), 0 0 45px rgba(255,92,124,.22);
        }

        .roadmap-milestone {
          position: absolute;
          width: 27%;
          max-width: 250px;
          min-width: 150px;
          z-index: 2;
        }

        .roadmap-node {
          width: 28px;
          height: 28px;
          border: 1px solid rgba(255,190,205,.45);
          border-radius: 50%;
          background: #160b12;
          box-shadow: 0 0 20px rgba(255,92,124,.25);
          display: grid;
          place-items: center;
          color: #ff9bb0;
          font-size: 9px;
          margin-bottom: 9px;
        }

        .roadmap-connector {
          position: absolute;
          width: 1px;
          height: 42px;
          background: linear-gradient(rgba(255,140,165,.55), rgba(255,140,165,0));
          top: 26px;
          left: 13px;
          transform: translateY(-100%);
        }

        .roadmap-one { left: 2%; top: 7%; }
        .roadmap-two { right: 1%; top: 12%; }
        .roadmap-three { left: 13%; bottom: 3%; }
        .roadmap-four { right: 4%; bottom: 0; }

        .roadmap-milestone {
          padding: 2px;
          background: transparent;
          border: 0;
          color: inherit;
          font: inherit;
          appearance: none;
          -webkit-tap-highlight-color: transparent;
        }

        .roadmap-milestone:hover .roadmap-node,
        .roadmap-milestone:focus-visible .roadmap-node {
          border-color: rgba(255,190,205,.85);
          box-shadow: 0 0 28px rgba(255,92,124,.48);
        }

        .roadmap-modal-backdrop {
          background: rgba(5, 2, 5, .78);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
        }

        .roadmap-modal {
          background:
            radial-gradient(ellipse at 15% 0%, rgba(255,92,124,.16), transparent 48%),
            linear-gradient(145deg, #1b0c14 0%, #10070d 58%, #0a0408 100%);
          box-shadow: 0 28px 100px rgba(0,0,0,.62), 0 0 55px rgba(255,92,124,.10);
        }

        /* Ambient orbit remains tied to the full page scroll */
        .page-orbit-layer {
          position: fixed;
          inset: 0;
          z-index: 0;
          overflow: hidden;
          pointer-events: none;
          opacity: .42;
        }

        .page-orbit-ring {
          position: absolute;
          width: min(110vw, 1300px);
          height: min(45vw, 520px);
          min-height: 250px;
          left: 0;
          right: 0;
          margin: auto;
          top: 52%;
          border: 1px solid rgba(255,140,165,.08);
          border-radius: 50%;
        }

        .page-orbit-glow {
          position: absolute;
          width: 42vw;
          height: 42vw;
          max-width: 560px;
          max-height: 560px;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
          border-radius: 50%;
          background: radial-gradient(circle, rgba(255,92,124,.10), transparent 68%);
          filter: blur(28px);
        }

        .page-orbit-dot {
          position: absolute;
          width: 13px;
          height: 13px;
          border-radius: 50%;
          background: radial-gradient(circle at 30% 25%, #ffd9e2, #ff5c7c 35%, #170812 75%);
          box-shadow: 0 0 22px rgba(255,92,124,.55);
        }

        .page-orbit-dot-a { left: 12%; top: 35%; }
        .page-orbit-dot-b { right: 13%; top: 68%; width: 9px; height: 9px; }

        @media (max-width: 640px) {
          .orbit-label-card {
            font-size: 9px;
            padding: 6px 8px;
          }

          .orbit-node {
            box-shadow: 0 0 14px rgba(255,92,124,.16);
          }

          .roadmap-stage {
            height: 500px;
            min-height: 500px;
          }

          .roadmap-milestone {
            width: 38%;
            min-width: 0;
            max-width: 170px;
          }

          .roadmap-one { left: 0; top: 3%; }
          .roadmap-two { right: 0; top: 4%; }
          .roadmap-three { left: 0; bottom: 1%; }
          .roadmap-four { right: 0; bottom: 0; }

          .roadmap-core { width: 94px; }

          .roadmap-node {
            width: 23px;
            height: 23px;
            font-size: 8px;
          }

          .roadmap-connector { height: 25px; }

          .page-orbit-layer { opacity: .22; }
          .page-orbit-ring { width: 145vw; height: 75vw; }
          .daynix-reveal {
            transform: translate3d(0, 18px, 0);
          }


          .feature-card:hover {
            transform: none;
          }

          .story-grid {
            background-size: 42px 42px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .page-orbit-layer { display: none; }
          .daynix-reveal {
            opacity: 1;
            transform: none;
            transition: none;
            will-change: auto;
          }

          .feature-card {
            transition: none;
          }

          .feature-card:hover {
            transform: none;
          }

          html {
            scroll-behavior: auto;
          }
        }
      `}</style>

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:bg-[#ff5c7c] focus:text-white focus:px-4 focus:py-3 focus:rounded-lg"
      >
        Skip to content
      </a>

      {/* Keep the existing authentication component and URL behavior */}
      <AuthModal />

      <PageOrbit />

      <Navigation
        onLogin={openLogin}
        onRegister={openRegister}
      />

      <main
        id="main-content"
        className="relative z-[1] pt-24 pb-20 space-y-24 md:space-y-32"
      >
        <HeroSection onRegister={openRegister} />

        <CinematicStory />

        <ProductShowcase />

        <BenefitsSection />

        <HowItWorks />

        <TaglineSection />

        <FeaturesSection />

        <PrivacySection />

        <FAQSection />

        <FinalCTA onRegister={openRegister} />
      </main>

      <div className="relative z-[1]">
        <Footer
          onLogin={openLogin}
          onRegister={openRegister}
        />
      </div>
    </div>
  )
}