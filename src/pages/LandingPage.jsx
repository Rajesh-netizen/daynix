import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  AnimatePresence,
  MotionConfig,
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
// SHARED TOP-LAYER DIALOG EXIT HELPER
// Supports native overlay/allow-discrete transitions and
// waits for CSS transitions in browsers without them.
// ======================================================

let cachedDisplayTransitionSupport

function canTransitionDisplay() {
  if (cachedDisplayTransitionSupport !== undefined) {
    return cachedDisplayTransitionSupport
  }
  if (
    typeof window === 'undefined' ||
    !window.CSS?.supports?.('transition-behavior', 'allow-discrete') ||
    !document.body
  ) {
    return false
  }

  const probe = document.createElement('div')
  probe.style.cssText =
    'transition: display 1s allow-discrete !important; display: block;'
  document.body.appendChild(probe)
  getComputedStyle(probe).display
  probe.style.display = 'none'
  cachedDisplayTransitionSupport = getComputedStyle(probe).display === 'block'
  probe.remove()
  return cachedDisplayTransitionSupport
}

function supportsTopLayerExit() {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.CSS?.supports?.('overlay', 'auto')) &&
    canTransitionDisplay()
  )
}

async function closeTopLayerDialog(dialog) {
  if (!dialog || !dialog.open) return

  if (!supportsTopLayerExit()) {
    dialog.setAttribute('data-closing', '')
    const animations = dialog.getAnimations({ subtree: true })
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map(anim => anim.finished)),
        new Promise(resolve => setTimeout(resolve, 600))
      ])
    }
    if (!dialog.hasAttribute('data-closing')) return
    dialog.removeAttribute('data-closing')
  }

  if (dialog.open) dialog.close()
}

function isPointerOutsideElement(event, element) {
  const rect = element.getBoundingClientRect()
  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  )
}

// ======================================================
// REUSABLE SCROLL REVEAL
// Uses a single shared IntersectionObserver instance.
// ======================================================

const revealCallbacks = new WeakMap()
let sharedRevealObserver = null

function getSharedRevealObserver() {
  if (sharedRevealObserver || typeof window === 'undefined') {
    return sharedRevealObserver
  }

  sharedRevealObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        const callback = revealCallbacks.get(entry.target)
        if (callback) {
          callback()
          revealCallbacks.delete(entry.target)
        }
        sharedRevealObserver?.unobserve(entry.target)
      })
    },
    {
      threshold: 0.01,
      rootMargin: '0px 0px -30px 0px'
    }
  )

  return sharedRevealObserver
}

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

    const observer = getSharedRevealObserver()
    if (!observer) {
      element.classList.add('daynix-visible')
      return
    }

    revealCallbacks.set(element, () => {
      element.classList.add('daynix-visible')
    })
    observer.observe(element)

    return () => {
      revealCallbacks.delete(element)
      observer.unobserve(element)
    }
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
        <div
          className={`flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#ff8ca5] mb-4 ${
            centered ? 'justify-center' : ''
          }`}
        >
          <span className="w-5 h-px bg-[#ff5c7c]" aria-hidden="true" />
          {eyebrow}
          <span className="w-5 h-px bg-[#ff5c7c]" aria-hidden="true" />
        </div>
      )}

      <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-semibold text-white leading-tight tracking-tight text-balance">
        {title}
      </h2>

      {description && (
        <p className="text-sm md:text-base text-white/60 mt-5 leading-relaxed text-pretty">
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

function ConsistencyCore() {
  return (
    <div
      className="orbit-visual relative flex items-center justify-center w-[min(290px,100%)] aspect-square sm:w-[390px] md:w-[490px]"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 500 500"
        className="absolute inset-0 w-full h-full overflow-visible"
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
          <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.22em] text-white/60">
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

      <div className="absolute bottom-[8%] left-0 orbit-label-card">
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
  return (
    <section className="relative max-w-7xl mx-auto px-6 pt-12 sm:pt-16 md:pt-20 pb-12">
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="absolute w-[480px] h-[480px] rounded-full bg-[#ff315f]/[0.07] blur-[100px] top-[-100px] left-1/2 -translate-x-1/2" />
        <div className="absolute w-[260px] h-[260px] rounded-full bg-[#8e2446]/[0.09] blur-[90px] right-0 top-[35%]" />
      </div>

      <div className="relative grid grid-cols-1 lg:grid-cols-2 items-center gap-10 lg:gap-4">
        <div className="relative z-10 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#ff8ca5]/20 bg-[#ff5c7c]/[0.08] text-xs text-[#ffb2c2] mb-7">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            Your personal consistency workspace
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl xl:text-[82px] font-display font-semibold tracking-tight leading-[1.04] text-balance">
            Small steps.
            <br />
            <span className="hero-gradient-text">
              Lasting change.
            </span>
          </h1>

          <p className="text-base md:text-lg text-white/60 leading-relaxed max-w-xl mx-auto lg:mx-0 mt-7">
            Build habits, organize your routines and understand
            your progress. Everything you need to stay consistent,
            brought together in one personal workspace.
          </p>

          <div className="flex flex-col sm:flex-row justify-center lg:justify-start items-center gap-3 mt-9">
            <button
              type="button"
              onClick={onRegister}
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl bg-[#d63257] hover:bg-[#c8244a] text-white text-sm font-semibold transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0104] focus-visible:ring-[#ff8ca5]"
            >
              Start your journey
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" aria-hidden="true" />
            </button>

            <a
              href="#experience"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-white/15 bg-white/[0.03] hover:bg-white/[0.07] text-white/85 text-sm font-medium transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0104] focus-visible:ring-[#ff8ca5]"
            >
              Explore DAYNIX
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          <div className="flex flex-wrap justify-center lg:justify-start gap-x-5 gap-y-3 mt-8 text-xs text-white/55">
            {[
              'Free to start',
              'Personal trackers',
              'Progress insights'
            ].map(item => (
              <span key={item} className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#ff8ca5]" aria-hidden="true" />
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="relative flex flex-col items-center justify-center gap-5 min-h-[340px] sm:min-h-[430px] lg:min-h-[560px]">
          <div className="relative flex items-center justify-center w-full max-w-[490px]">
            <div className="absolute w-[75%] aspect-square rounded-full border border-[#ff8ca5]/[0.06] pointer-events-none" aria-hidden="true" />
            <ConsistencyCore />
          </div>

          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-white/55 whitespace-nowrap">
            <span className="w-6 h-px bg-[#ff8ca5]/50" aria-hidden="true" />
            Designed around consistency
            <span className="w-6 h-px bg-[#ff8ca5]/50" aria-hidden="true" />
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
  const dialogRef = useRef(null)
  const pressedOutsideRef = useRef(false)
  const shouldReduceMotion = useReducedMotion()
  const [activeMilestone, setActiveMilestone] = useState(null)
  const [displayedMilestone, setDisplayedMilestone] = useState(null)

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
  const nodeOne = useTransform(scrollYProgress, [0.02, 0.16], [0.45, 1])
  const nodeTwo = useTransform(scrollYProgress, [0.25, 0.40], [0.40, 1])
  const nodeThree = useTransform(scrollYProgress, [0.50, 0.66], [0.40, 1])
  const nodeFour = useTransform(scrollYProgress, [0.75, 0.92], [0.40, 1])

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

  const openMilestone = item => {
    setDisplayedMilestone(item)
    setActiveMilestone(item)
  }

  const requestCloseMilestone = useCallback(() => {
    closeTopLayerDialog(dialogRef.current)
  }, [])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || !activeMilestone) return

    dialog.removeAttribute('data-closing')
    if (!dialog.open) {
      dialog.showModal()
    }
  }, [activeMilestone])

  const ActiveIcon = displayedMilestone?.icon

  return (
    <section
      id="experience"
      ref={storyRef}
      className={`relative scroll-mt-32 roadmap-section ${
        shouldReduceMotion ? 'py-12' : 'py-12 md:py-0 md:min-h-[380vh]'
      }`}
    >
      <div
        className={
          shouldReduceMotion
            ? 'relative flex items-center'
            : 'md:sticky md:top-0 md:min-h-[100svh] flex items-center overflow-x-clip'
        }
      >
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute w-[520px] h-[520px] rounded-full bg-[#ff315f]/[0.055] blur-[110px] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute inset-0 story-grid opacity-25" />
        </div>

        <div className="relative w-full max-w-7xl mx-auto px-6 md:pt-24 md:pb-10">
          <div className="text-center mb-8 sm:mb-9">
            <div className="text-xs uppercase tracking-[0.22em] text-[#ff8ca5] mb-3">
              The DAYNIX roadmap
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-semibold text-white text-balance">
              Every small step moves you forward.
            </h2>
            <p className="text-sm text-white/60 mt-4 max-w-xl mx-auto">
              A simple journey from setting an intention to understanding how far you have come.
            </p>
          </div>

          {/* Mobile & narrow tablet stacked cards to avoid orbital overlaps */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden max-w-2xl mx-auto">
            {milestones.map(item => {
              const Icon = item.icon
              return (
                <article
                  key={item.number}
                  className="feature-card relative rounded-2xl border border-white/[0.08] p-5 focus-within:ring-2 focus-within:ring-[#ff8ca5] focus-within:ring-offset-2 focus-within:ring-offset-[#0a0104]"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="roadmap-node !mb-0" aria-hidden="true">
                      <span>{item.number}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[#ff8ca5] text-[10px] uppercase tracking-[0.18em]">
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      {item.eyebrow}
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-white">
                    <button
                      type="button"
                      onClick={() => openMilestone(item)}
                      aria-haspopup="dialog"
                      className="text-left focus-visible:outline-none after:content-[''] after:absolute after:inset-0 after:rounded-2xl"
                    >
                      {item.title}
                    </button>
                  </h3>
                  <p className="text-xs text-white/60 leading-relaxed mt-2">
                    {item.description}
                  </p>
                  <span
                    className="inline-flex items-center gap-1.5 mt-4 text-[10px] font-semibold uppercase tracking-[0.13em] text-[#ff9bb0]"
                    aria-hidden="true"
                  >
                    Explore step <ArrowUpRight className="w-3 h-3" />
                  </span>
                </article>
              )
            })}
          </div>

          {/* Desktop orbital roadmap stage */}
          <div className="hidden md:block roadmap-stage relative max-w-5xl mx-auto">
            <motion.svg
              viewBox="0 0 1000 520"
              preserveAspectRatio="xMidYMid meet"
              className="absolute inset-0 w-full h-full pointer-events-none roadmap-svg"
              style={{ rotate: shouldReduceMotion ? 0 : orbitRotation }}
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
                style={{ pathLength: shouldReduceMotion ? 1 : pathProgress }}
              />
            </motion.svg>

            <div className="roadmap-core absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" aria-hidden="true">
              <div className="roadmap-core-orb rounded-full flex flex-col items-center justify-center">
                <Target className="w-6 h-6 text-[#ff9bb0] mb-2" />
                <span className="text-[9px] uppercase tracking-[0.22em] text-white/60">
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
                <motion.article
                  key={item.number}
                  className={`roadmap-milestone ${item.position} text-left rounded-xl p-2 focus-within:ring-2 focus-within:ring-[#ff8ca5] focus-within:ring-offset-4 focus-within:ring-offset-[#0a0104]`}
                  style={{ opacity: shouldReduceMotion ? 1 : nodeOpacity[index] }}
                  whileHover={shouldReduceMotion ? undefined : { y: -4, scale: 1.015 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.985 }}
                >
                  <div className="roadmap-connector" aria-hidden="true" />
                  <div className="roadmap-node" aria-hidden="true">
                    <span>{item.number}</span>
                  </div>
                  <div className="roadmap-copy">
                    <div className="flex items-center gap-2 text-[#ff8ca5] text-[10px] uppercase tracking-[0.18em] mb-2">
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      {item.eyebrow}
                    </div>
                    <h3 className="text-base sm:text-xl font-semibold text-white">
                      <button
                        type="button"
                        onClick={() => openMilestone(item)}
                        aria-haspopup="dialog"
                        className="text-left focus-visible:outline-none after:content-[''] after:absolute after:inset-0 after:rounded-xl"
                      >
                        {item.title}
                      </button>
                    </h3>
                    <p className="text-[11px] sm:text-xs text-white/60 leading-relaxed mt-2">
                      {item.description}
                    </p>
                    <span
                      className="inline-flex items-center gap-1.5 mt-3 text-[10px] font-semibold uppercase tracking-[0.13em] text-[#ff9bb0]"
                      aria-hidden="true"
                    >
                      Explore step <ArrowUpRight className="w-3 h-3" />
                    </span>
                  </div>
                </motion.article>
              )
            })}
          </div>

          <dialog
            ref={dialogRef}
            aria-labelledby="roadmap-dialog-title"
            aria-describedby="roadmap-dialog-description"
            className="daynix-dialog roadmap-modal w-[calc(100%-2rem)] max-w-lg max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-3xl border border-[#ff8ca5]/20 p-6 sm:p-8 text-white"
            onClose={() => setActiveMilestone(null)}
            onCancel={event => {
              if (!supportsTopLayerExit() && event.cancelable) {
                event.preventDefault()
                requestCloseMilestone()
              }
            }}
            onPointerDown={event => {
              pressedOutsideRef.current =
                (event.button === 0 || event.pointerType !== 'mouse') &&
                isPointerOutsideElement(event, event.currentTarget)
            }}
            onPointerUp={event => {
              if (
                pressedOutsideRef.current &&
                isPointerOutsideElement(event, event.currentTarget)
              ) {
                requestCloseMilestone()
              }
              pressedOutsideRef.current = false
            }}
            onPointerCancel={() => {
              pressedOutsideRef.current = false
            }}
          >
            {displayedMilestone && (
              <>
                <button
                  type="button"
                  autoFocus
                  onClick={requestCloseMilestone}
                  className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-white/75 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5]"
                  aria-label="Close milestone details"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>

                <div className="mb-6 flex items-center gap-4">
                  <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-[#ff8ca5]/25 bg-[#ff5c7c]/10 text-[#ff9bb0] shadow-[0_0_35px_rgba(255,92,124,.12)]" aria-hidden="true">
                    {ActiveIcon && <ActiveIcon className="h-6 w-6" />}
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#ff8ca5]">
                      Step {displayedMilestone.number} · {displayedMilestone.eyebrow}
                    </p>
                    <h2 id="roadmap-dialog-title" className="mt-1 pr-8 text-xl sm:text-2xl font-display font-semibold text-white">
                      {displayedMilestone.title}
                    </h2>
                  </div>
                </div>

                <p id="roadmap-dialog-description" className="text-sm leading-7 text-white/75">
                  {displayedMilestone.detail}
                </p>

                <div className="mt-6 rounded-2xl border border-[#ff8ca5]/15 bg-[#ff5c7c]/[0.06] p-4 sm:p-5">
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#ff9bb0]">
                    Why this matters
                  </p>
                  <p className="text-sm leading-6 text-white/80">
                    {displayedMilestone.why}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={requestCloseMilestone}
                  className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#d63257] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#c8244a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffb5c5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#13070d]"
                >
                  Got it <Check className="h-4 w-4" aria-hidden="true" />
                </button>
              </>
            )}
          </dialog>

          {!shouldReduceMotion && (
            <div className="hidden md:flex items-center justify-center gap-2 mt-4">
              <span className="w-8 h-px bg-[#ff8ca5]/50" aria-hidden="true" />
              <span className="text-[10px] uppercase tracking-[0.2em] text-white/55">
                Keep scrolling to reveal all four steps
              </span>
              <span className="w-8 h-px bg-[#ff8ca5]/50" aria-hidden="true" />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

// ======================================================
// FULL-PAGE ORBITAL BACKGROUND
// Its subtle movement follows the entire document scroll.
// ======================================================

function PageOrbitAnimated() {
  const { scrollYProgress } = useScroll()

  const rotate = useTransform(scrollYProgress, [0, 1], [0, 42])
  const drift = useTransform(scrollYProgress, [0, 1], [0, -90])
  const glow = useTransform(scrollYProgress, [0, 0.5, 1], [0.18, 0.32, 0.16])
  const reverseRotate = useTransform(scrollYProgress, [0, 1], [0, -55])

  return (
    <div className="page-orbit-layer" aria-hidden="true">
      <motion.div className="page-orbit-ring" style={{ rotate, y: drift }} />
      <motion.div className="page-orbit-glow" style={{ opacity: glow }} />
      <motion.span className="page-orbit-dot page-orbit-dot-a" style={{ rotate }} />
      <motion.span className="page-orbit-dot page-orbit-dot-b" style={{ rotate: reverseRotate }} />
    </div>
  )
}

function PageOrbit() {
  const shouldReduceMotion = useReducedMotion()
  if (shouldReduceMotion) return null
  return <PageOrbitAnimated />
}

// ======================================================
// PRODUCT PREVIEW COMPONENTS
// ======================================================

function PreviewHeader({ page }) {
  return (
    <div className="h-12 bg-[#1a1117] border-b border-white/[0.07] flex items-center px-4 gap-2">
      <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" aria-hidden="true" />
      <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" aria-hidden="true" />
      <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" aria-hidden="true" />

      <div className="ml-4 h-6 max-w-48 w-full bg-white/[0.05] rounded-lg flex items-center px-3 text-xs text-white/60">
        daynix.app/{page}
      </div>

      <div className="ml-auto hidden sm:flex items-center gap-2 text-xs text-white/60">
        <Lock className="w-3 h-3" aria-hidden="true" />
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
          <div className="text-xs text-white/60 uppercase tracking-wider mb-2">
            Your workspace
          </div>
          <div className="text-xl md:text-2xl font-display font-semibold text-white">
            Welcome back, Raj
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-full bg-white/[0.05] text-xs text-white/70">
          <span className="w-2 h-2 rounded-full bg-[#ff5c7c]" aria-hidden="true" />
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
            <div className="text-xs text-white/60 mb-2">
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
            <span className="text-xs text-white/60">
              Last 7 days
            </span>
          </div>

          <div className="h-32 flex items-end gap-3" aria-hidden="true">
            {[40, 60, 30, 80, 50, 90, 100].map((height, index) => (
              <div
                key={index}
                className="flex-1 rounded-t-md bg-gradient-to-t from-[#a72b4d] to-[#ff8ca5]/80"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>

          <div className="flex justify-between text-xs text-white/55 mt-4">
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
              <div className="text-xs text-white/60 mt-1">
                Build better software
              </div>
            </div>

            <div className="w-9 h-9 rounded-full bg-[#ff5c7c]/15 flex items-center justify-center text-[#ff8ca5]" aria-hidden="true">
              <Check className="w-4 h-4" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 my-6">
            <div>
              <div className="text-xs text-white/60 mb-1">
                Current streak
              </div>
              <div className="text-lg font-semibold text-white flex items-center gap-2">
                <Flame className="w-4 h-4 text-[#ff8ca5]" aria-hidden="true" />
                12 days
              </div>
            </div>

            <div>
              <div className="text-xs text-white/60 mb-1">
                This month
              </div>
              <div className="text-lg font-semibold text-white">
                18 days
              </div>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-2">
              <span className="text-white/60">Progress</span>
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
          <div className="text-xs text-white/60 uppercase tracking-wider mb-2">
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
          <Timer className="w-5 h-5 text-[#ff8ca5] mb-4" aria-hidden="true" />

          <div className="relative w-40 h-40 flex items-center justify-center">
            <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90" aria-hidden="true">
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
              <div className="text-xs text-white/60 mt-1">
                Remaining
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-white/60 mt-4">
            <Coffee className="w-4 h-4 text-[#ff8ca5]" aria-hidden="true" />
            Take a break after your session
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-[#1a1117] border border-white/[0.07] rounded-xl p-5">
            <div className="flex items-center gap-3 mb-5">
              <BookOpen className="w-5 h-5 text-[#ff8ca5]" aria-hidden="true" />

              <div>
                <div className="text-sm text-white font-medium">
                  Daily learning
                </div>
                <div className="text-xs text-white/60 mt-1">
                  Keep your momentum
                </div>
              </div>
            </div>

            <div className="flex justify-between text-xs mb-3">
              <span className="text-white/60">Study goal</span>
              <span className="text-[#ff8ca5]">3 / 4 hours</span>
            </div>

            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full w-[75%] bg-[#ff5c7c]" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#1a1117] border border-white/[0.07] rounded-xl p-4">
              <Clock3 className="w-4 h-4 text-[#ff8ca5] mb-3" aria-hidden="true" />
              <div className="text-xl font-semibold text-white">
                3h 20m
              </div>
              <div className="text-xs text-white/60 mt-1">
                Focus time
              </div>
            </div>

            <div className="bg-[#1a1117] border border-white/[0.07] rounded-xl p-4">
              <Flame className="w-4 h-4 text-[#ff8ca5] mb-3" aria-hidden="true" />
              <div className="text-xl font-semibold text-white">
                14 days
              </div>
              <div className="text-xs text-white/60 mt-1">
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
          <div className="text-xs text-white/60 uppercase tracking-wider mb-2">
            Wellness overview
          </div>
          <div className="text-xl md:text-2xl font-display font-semibold text-white">
            Health workspace
          </div>
        </div>

        <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-[#ff5c7c]/10 text-[#ff8ca5] text-xs">
          <Heart className="w-4 h-4" aria-hidden="true" />
          Daily wellness
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#1a1117] border border-white/[0.07] rounded-xl p-5">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <Dumbbell className="w-5 h-5 text-[#ff8ca5]" aria-hidden="true" />

              <div>
                <div className="text-sm text-white font-medium">
                  Daily workout
                </div>
                <div className="text-xs text-white/60 mt-1">
                  Fitness progress
                </div>
              </div>
            </div>

            <CheckCircle2 className="w-5 h-5 text-[#ff8ca5]" aria-hidden="true" />
          </div>

          <div className="text-3xl font-semibold text-white">
            45 <span className="text-sm font-normal text-white/60">min</span>
          </div>

          <div className="text-xs text-white/60 mt-2 mb-5">
            Out of 60 minutes daily goal
          </div>

          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full w-[75%] bg-[#ff5c7c]" />
          </div>

          <div className="flex justify-between text-xs text-white/60 mt-3">
            <span>75% completed</span>
            <span>15 min left</span>
          </div>
        </div>

        <div className="bg-[#1a1117] border border-white/[0.07] rounded-xl p-5">
          <div className="text-sm text-white/65 mb-5">
            Activity summary
          </div>

          <div className="space-y-5">
            {activities.map(item => {
              const Icon = item.icon

              return (
                <div key={item.label}>
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2 text-xs text-white">
                      <Icon className="w-4 h-4 text-[#ff8ca5]" aria-hidden="true" />
                      {item.label}
                    </div>

                    <span className="text-xs text-white/60">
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
              <Icon className="w-4 h-4 text-[#ff8ca5] mb-3" aria-hidden="true" />

              <div className="text-lg sm:text-xl font-semibold text-white">
                {item.value}
              </div>

              <div className="text-[10px] sm:text-xs text-white/60 mt-1">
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
  const shouldReduceMotion = useReducedMotion()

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
        <div className="showcase-shell rounded-2xl md:rounded-3xl overflow-hidden border border-white/10 md:min-h-[540px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={slides[activeSlide].id}
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: shouldReduceMotion ? 0.15 : 0.35, ease }}
            >
              <PreviewHeader page={slides[activeSlide].page} />
              <ActivePreview />
            </motion.div>
          </AnimatePresence>
        </div>

        <p className="sr-only" aria-live="polite">
          Showing slide {activeSlide + 1} of {slides.length}: {slides[activeSlide].title}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-5 mt-6">
          <div className="text-center sm:text-left">
            <h3 className="text-lg font-medium text-white">
              {slides[activeSlide].title}
            </h3>

            <p className="text-sm text-white/60 mt-2">
              {slides[activeSlide].description}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={previousSlide}
              aria-label="Previous preview"
              className="w-10 h-10 rounded-full border border-white/10 bg-white/[0.04] text-white flex items-center justify-center hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5]"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-1">
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveSlide(index)}
                  aria-label={`Show ${slide.title}`}
                  aria-current={activeSlide === index ? 'true' : undefined}
                  className="min-w-6 min-h-6 flex items-center justify-center rounded-full p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5]"
                >
                  <span
                    className={`block h-2 rounded-full transition-all duration-300 ${
                      activeSlide === index
                        ? 'w-8 bg-[#ff5c7c]'
                        : 'w-2 bg-white/35 hover:bg-white/65'
                    }`}
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next preview"
              className="w-10 h-10 rounded-full border border-white/10 bg-white/[0.04] text-white flex items-center justify-center hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5]"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-white/55 mt-5">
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
            <Reveal key={item.number} delay={index * 70} className="h-full">
              <article className="feature-card h-full p-6 md:p-8 rounded-2xl border border-white/[0.08]">
                <div className="flex items-center justify-between mb-10">
                  <div className="w-11 h-11 rounded-xl bg-[#ff5c7c]/10 border border-[#ff8ca5]/10 flex items-center justify-center text-[#ff8ca5]" aria-hidden="true">
                    <Icon className="w-5 h-5" />
                  </div>

                  <span className="text-xs text-white/55 font-mono">
                    {item.number}
                  </span>
                </div>

                <h3 className="text-xl font-semibold text-white mb-3">
                  {item.title}
                </h3>

                <p className="text-sm text-white/60 leading-relaxed">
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
            <Reveal key={step.title} delay={index * 70} className="h-full">
              <article className="feature-card relative h-full p-6 md:p-8 rounded-2xl border border-white/[0.08]">
                <div className="flex items-center justify-between mb-10">
                  <div className="w-12 h-12 rounded-xl bg-[#ff5c7c]/10 border border-[#ff8ca5]/10 text-[#ff8ca5] flex items-center justify-center" aria-hidden="true">
                    <Icon className="w-5 h-5" />
                  </div>

                  <span className="text-4xl font-display font-semibold text-white/15" aria-hidden="true">
                    0{index + 1}
                  </span>
                </div>

                <h3 className="text-xl font-semibold text-white mb-3">
                  {step.title}
                </h3>

                <p className="text-sm text-white/60 leading-relaxed mb-8">
                  {step.description}
                </p>

                <div className="flex items-center gap-2 text-xs text-[#ff8ca5]">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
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
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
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

          <p className="text-sm md:text-base text-white/60 max-w-xl mx-auto mt-8 leading-relaxed">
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
            <Reveal key={feature.title} delay={index * 70} className="h-full">
              <article className="feature-card h-full rounded-2xl border border-white/[0.08] overflow-hidden">
                <div className="p-6 pb-3">
                  <div className="w-11 h-11 rounded-xl bg-[#ff5c7c]/10 border border-[#ff8ca5]/10 text-[#ff8ca5] flex items-center justify-center mb-5" aria-hidden="true">
                    <Icon className="w-5 h-5" />
                  </div>

                  <h3 className="text-xl font-semibold text-white mb-3">
                    {feature.title}
                  </h3>

                  <p className="text-sm text-white/60 leading-relaxed">
                    {feature.description}
                  </p>
                </div>

                <div className="p-6 pt-5">
                  {feature.visual === 'calendar' && (
                    <div className="rounded-xl bg-[#0d080c] border border-white/[0.07] p-4">
                      <div className="flex justify-between text-xs text-white/60 mb-4">
                        <span>Weekly activity</span>
                        <span>7 days</span>
                      </div>

                      <div className="grid grid-cols-7 gap-2">
                        {calendarDays.map((day, dayIndex) => {
                          const completed = [0, 1, 2, 4].includes(dayIndex)
                          return (
                            <div key={dayIndex} className="text-center">
                              <div className="text-xs text-white/55 mb-2">
                                {day}
                              </div>

                              <div
                                className={`aspect-square rounded-md flex items-center justify-center ${
                                  completed
                                    ? 'bg-[#ff5c7c]/20 text-[#ff8ca5]'
                                    : 'bg-white/[0.05] text-white/30'
                                }`}
                                aria-hidden="true"
                              >
                                {completed && <Check className="w-3 h-3" />}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {feature.visual === 'analytics' && (
                    <div className="rounded-xl bg-[#0d080c] border border-white/[0.07] p-4">
                      <div className="flex justify-between text-xs text-white/60 mb-5">
                        <span>Activity overview</span>
                        <span>Example data</span>
                      </div>

                      <div className="flex items-end gap-2 h-24" aria-hidden="true">
                        {[35, 55, 42, 78, 58, 92, 72].map((height, barIndex) => (
                          <div
                            key={barIndex}
                            className="flex-1 bg-gradient-to-t from-[#a72b4d] to-[#ff8ca5]/80 rounded-t-sm"
                            style={{ height: `${height}%` }}
                          />
                        ))}
                      </div>

                      <div className="flex justify-between text-xs text-white/55 mt-3">
                        {calendarDays.map((day, dayIndex) => (
                          <span key={dayIndex}>{day}</span>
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
                            <ItemIcon className="w-4 h-4 text-[#ff8ca5]" aria-hidden="true" />

                            <span className="text-xs text-white">
                              {item.title}
                            </span>

                            <span className="ml-auto text-xs text-white/60">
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

            <p className="text-sm md:text-base text-white/60 leading-relaxed mt-6 max-w-lg">
              Your trackers and completion history belong to your account.
              DAYNIX uses Supabase authentication and row level security to
              protect access to personal tracking data.
            </p>

            <div className="flex items-center gap-3 mt-8">
              <div className="w-10 h-10 rounded-xl bg-[#ff5c7c]/10 text-[#ff8ca5] flex items-center justify-center" aria-hidden="true">
                <ShieldCheck className="w-5 h-5" />
              </div>

              <div>
                <div className="text-sm font-medium text-white">
                  Privacy focused
                </div>

                <div className="text-xs text-white/60 mt-1">
                  Your account controls access to your data.
                </div>
              </div>
            </div>
          </div>

          <div className="privacy-panel rounded-2xl border border-white/[0.08] p-6 md:p-10">
            <div className="w-14 h-14 rounded-2xl bg-[#ff5c7c]/10 text-[#ff8ca5] flex items-center justify-center mb-8" aria-hidden="true">
              <Lock className="w-6 h-6" />
            </div>

            <h3 className="text-2xl font-semibold text-white mb-4">
              Built around your account
            </h3>

            <p className="text-sm text-white/60 leading-relaxed">
              Your trackers, collections and completion history are
              organized within your personal workspace. Access is
              managed through your authenticated account.
            </p>

            <div className="mt-8 pt-6 border-t border-white/10 flex items-center gap-3 text-sm text-[#ff8ca5]">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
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
            const panelId = `faq-panel-${index}`

            return (
              <article
                key={faq.question}
                className="rounded-xl border border-white/[0.08] bg-[#160d13] overflow-hidden"
              >
                <h3>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="w-full flex items-center justify-between gap-5 p-5 text-left hover:bg-white/[0.03] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#ff8ca5]"
                  >
                    <span className="text-sm md:text-base font-medium text-white">
                      {faq.question}
                    </span>

                    <ChevronDown
                      aria-hidden="true"
                      className={`w-5 h-5 shrink-0 text-white/60 transition-transform duration-300 motion-reduce:transition-none ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </h3>

                <div
                  id={panelId}
                  inert={!isOpen ? '' : undefined}
                  className={`faq-panel grid ${
                    isOpen ? 'faq-panel-open grid-rows-[1fr]' : 'grid-rows-[0fr]'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 pb-5 text-sm text-white/65 leading-relaxed">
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
  const drawerRef = useRef(null)
  const shouldReduceMotion = useReducedMotion()

  const closeMenu = useCallback(() => {
    setMenuOpen(false)
  }, [])

  const navItems = [
    { label: 'Experience', href: '#experience' },
    { label: 'Product', href: '#preview' },
    { label: 'Features', href: '#features' },
    { label: 'FAQ', href: '#faq' }
  ]

  useEffect(() => {
    const dialog = drawerRef.current
    if (!dialog) return

    if (menuOpen) {
      dialog.removeAttribute('data-closing')
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      closeTopLayerDialog(dialog)
    }
  }, [menuOpen])

  useEffect(() => {
    const desktopQuery = window.matchMedia('(min-width: 768px)')
    const handleViewportChange = event => {
      if (event.matches) setMenuOpen(false)
    }

    desktopQuery.addEventListener('change', handleViewportChange)
    return () => desktopQuery.removeEventListener('change', handleViewportChange)
  }, [])

  return (
    <header>
      <nav
        aria-label="Primary"
        className="fixed top-3 sm:top-5 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-24px)] max-w-6xl"
      >
        <div className="nav-glass flex items-center justify-between gap-4 px-4 sm:px-6 py-3 rounded-2xl border border-white/10 shadow-2xl">
          <Link
            to="/"
            aria-label="DAYNIX home"
            className="flex items-center gap-3 shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5]"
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
                className="text-sm text-white/70 hover:text-white transition-colors duration-300 rounded-md px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5]"
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-5">
            <button
              type="button"
              onClick={onLogin}
              className="text-sm font-medium text-white/75 hover:text-white transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5] rounded-md px-2 py-1"
            >
              Log in
            </button>

            <button
              type="button"
              onClick={onRegister}
              className="px-4 py-2 rounded-lg bg-[#d63257] hover:bg-[#c8244a] text-sm font-semibold text-white transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5]"
            >
              Get started
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen(value => !value)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            className="md:hidden w-10 h-10 flex items-center justify-center rounded-lg bg-white/[0.06] text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5]"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </nav>

      <dialog
        id="mobile-nav-drawer"
        ref={drawerRef}
        aria-label="Mobile menu"
        className="daynix-dialog mobile-drawer-dialog md:hidden"
        onClose={() => setMenuOpen(false)}
        onCancel={event => {
          if (!supportsTopLayerExit() && event.cancelable) {
            event.preventDefault()
            setMenuOpen(false)
          }
        }}
      >
        <div className="flex flex-col min-h-full px-6 pt-4 pb-10">
          <div className="flex items-center justify-between py-2">
            <Link
              to="/"
              onClick={closeMenu}
              aria-label="DAYNIX home"
              className="flex items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5]"
            >
              <BrandLogo className="w-8 h-8" />
              <span className="font-display text-lg font-semibold tracking-wide text-white">
                DAYNIX
              </span>
            </Link>

            <button
              type="button"
              autoFocus
              onClick={closeMenu}
              aria-label="Close menu"
              className="w-10 h-10 flex items-center justify-center rounded-lg bg-white/[0.06] text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5]"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Mobile" className="flex-1 flex flex-col justify-center px-2 py-6">
            {navItems.map((item, index) => (
              <motion.a
                key={item.label}
                href={item.href}
                onClick={closeMenu}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  ...transition,
                  delay: shouldReduceMotion ? 0 : index * 0.05
                }}
                className="py-5 border-b border-white/10 text-3xl font-display font-semibold text-white flex items-center justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5] rounded-md"
              >
                <span>{item.label}</span>
                <ArrowUpRight className="w-5 h-5 text-[#ff8ca5]" aria-hidden="true" />
              </motion.a>
            ))}

            <div className="flex flex-col gap-3 mt-10">
              <button
                type="button"
                onClick={() => {
                  closeMenu()
                  onLogin()
                }}
                className="w-full py-3 rounded-xl border border-white/15 text-white font-medium hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5]"
              >
                Log in
              </button>

              <button
                type="button"
                onClick={() => {
                  closeMenu()
                  onRegister()
                }}
                className="w-full py-3 rounded-xl bg-[#d63257] hover:bg-[#c8244a] text-white font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5]"
              >
                Get started
              </button>
            </div>
          </nav>
        </div>
      </dialog>
    </header>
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
          <div className="absolute w-80 h-80 rounded-full bg-[#ff315f]/10 blur-[90px] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />

          <div className="relative">
            <div className="w-14 h-14 rounded-2xl bg-[#ff5c7c]/10 border border-[#ff8ca5]/15 text-[#ff8ca5] flex items-center justify-center mx-auto mb-7" aria-hidden="true">
              <Sparkles className="w-6 h-6" />
            </div>

            <h2 className="text-3xl md:text-5xl font-display font-semibold text-white leading-tight max-w-2xl mx-auto text-balance">
              Your next consistent day starts here.
            </h2>

            <p className="text-sm md:text-base text-white/60 max-w-xl mx-auto mt-5 mb-8 leading-relaxed">
              Create your free DAYNIX account and give your daily routines a place to grow.
            </p>

            <button
              type="button"
              onClick={onRegister}
              className="group inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl bg-[#d63257] hover:bg-[#c8244a] text-white text-sm font-semibold transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#160d13] focus-visible:ring-[#ff8ca5]"
            >
              Start tracking for free
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" aria-hidden="true" />
            </button>

            <p className="text-xs text-white/55 mt-5">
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
      <h2 className="sr-only">Footer navigation</h2>
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 pb-12">
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-3 mb-5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5]">
              <BrandLogo className="w-8 h-8" />

              <span className="font-display text-xl font-semibold text-white">
                DAYNIX
              </span>
            </Link>

            <p className="text-sm text-white/60 max-w-sm leading-relaxed">
              A personal consistency tracker for building habits,
              organizing routines and understanding your progress.
            </p>

            <div className="flex items-center gap-2 mt-6 text-xs text-white/55">
              <span className="w-2 h-2 rounded-full bg-[#ff5c7c]" aria-hidden="true" />
              Built around consistency.
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-5">
              Explore
            </h3>

            <ul className="space-y-3 text-sm text-white/60">
              <li>
                <a href="#preview" className="hover:text-white transition-colors duration-300 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5]">
                  Product
                </a>
              </li>

              <li>
                <a href="#features" className="hover:text-white transition-colors duration-300 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5]">
                  Features
                </a>
              </li>

              <li>
                <Link to="/calendar" className="hover:text-white transition-colors duration-300 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5]">
                  Calendar
                </Link>
              </li>

              <li>
                <Link to="/tracks" className="hover:text-white transition-colors duration-300 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5]">
                  My tracks
                </Link>
              </li>

              <li>
                <Link to="/library" className="hover:text-white transition-colors duration-300 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5]">
                  Library
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-5">
              Account
            </h3>

            <ul className="space-y-3 text-sm text-white/60">
              <li>
                <button
                  type="button"
                  onClick={onLogin}
                  className="hover:text-white transition-colors duration-300 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5]"
                >
                  Log in
                </button>
              </li>

              <li>
                <button
                  type="button"
                  onClick={onRegister}
                  className="hover:text-white transition-colors duration-300 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8ca5]"
                >
                  Create account
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/[0.08] pt-7 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-white/55">
            © {new Date().getFullYear()} DAYNIX. All rights reserved.
          </p>

          <p className="text-xs text-white/55">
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
    setSearchParams(prev => {
      const next = new URLSearchParams(prev)
      next.set('auth', 'login')
      return next
    })
  }

  const openRegister = () => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev)
      next.set('auth', 'register')
      return next
    })
  }

  // SEO metadata
  useEffect(() => {
    const previousTitle = document.title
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
      document.title = previousTitle
      if (createdDescription) {
        description.remove()
      } else {
        description.content = previousDescription
      }
    }
  }, [])

  return (
    <MotionConfig reducedMotion="user">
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
            transform: none;
            will-change: auto;
          }

          .hero-gradient-text {
            color: #ffb5c5;
          }

          @supports (-webkit-background-clip: text) or (background-clip: text) {
            .hero-gradient-text {
              background: linear-gradient(100deg, #ffffff 5%, #ffb5c5 48%, #ff5c7c 100%);
              -webkit-background-clip: text;
              background-clip: text;
              color: transparent;
            }
          }

          @media (forced-colors: active) {
            .hero-gradient-text {
              background: none;
              color: CanvasText;
            }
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
              transform 250ms ease;
          }

          @media (hover: hover) {
            .feature-card:hover {
              border-color: rgba(255, 140, 165, 0.3);
              transform: translateY(-3px);
            }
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

          .faq-panel {
            visibility: hidden;
            transition-property: grid-template-rows, visibility;
            transition-duration: 300ms;
            transition-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
            transition-behavior: allow-discrete;
          }

          .faq-panel-open {
            visibility: visible;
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
            color: rgba(255,255,255,.8);
            font-size: 10px;
            backdrop-filter: blur(10px);
            -webkit-backdrop-filter: blur(10px);
          }

          /* Scroll roadmap (desktop >= 768px) */
          .roadmap-stage {
            height: clamp(460px, 56svh, 540px);
          }

          .roadmap-svg { overflow: visible; }

          .roadmap-core {
            width: clamp(110px, 14vw, 155px);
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
            width: 28%;
            max-width: 250px;
            min-width: 175px;
            z-index: 2;
            background: transparent;
            border: 0;
            color: inherit;
            font: inherit;
            -webkit-tap-highlight-color: transparent;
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
            height: 32px;
            background: linear-gradient(rgba(255,140,165,.55), rgba(255,140,165,0));
            top: 8px;
            left: 22px;
            transform: translateY(-100%);
          }

          .roadmap-one { left: 1%; top: 6%; }
          .roadmap-two { right: 1%; top: 8%; }
          .roadmap-three { left: 10%; bottom: 2%; }
          .roadmap-four { right: 2%; bottom: 0; }

          .roadmap-milestone:hover .roadmap-node,
          .roadmap-milestone:focus-within .roadmap-node {
            border-color: rgba(255,190,205,.85);
            box-shadow: 0 0 28px rgba(255,92,124,.48);
          }

          /* Native top-layer modal & drawer dialogs */
          dialog.daynix-dialog {
            opacity: 0;
            transition-property: opacity, transform, display, overlay;
            transition-duration: 0.25s;
            transition-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
            transition-behavior: allow-discrete;
          }

          dialog.daynix-dialog:modal {
            overscroll-behavior: contain;
          }

          dialog.daynix-dialog::backdrop {
            background-color: rgba(5, 2, 5, 0);
            overflow: hidden;
            overscroll-behavior: contain;
            transition-property: background-color, display, overlay;
            transition-duration: 0.24s;
            transition-timing-function: ease-out;
            transition-behavior: allow-discrete;
          }

          dialog.daynix-dialog[open]:not([data-closing]) {
            opacity: 1;
          }

          dialog.daynix-dialog[open]:not([data-closing])::backdrop {
            background-color: rgba(5, 2, 5, 0.78);
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
          }

          @starting-style {
            dialog.daynix-dialog[open]:not([data-closing]) {
              opacity: 0;
            }

            dialog.daynix-dialog[open]:not([data-closing])::backdrop {
              background-color: rgba(5, 2, 5, 0);
            }
          }

          dialog.roadmap-modal {
            margin: auto;
            background:
              radial-gradient(ellipse at 15% 0%, rgba(255,92,124,.16), transparent 48%),
              linear-gradient(145deg, #1b0c14 0%, #10070d 58%, #0a0408 100%);
            box-shadow: 0 28px 100px rgba(0,0,0,.62), 0 0 55px rgba(255,92,124,.10);
          }

          @media (prefers-reduced-motion: no-preference) {
            dialog.roadmap-modal {
              transform: translateY(18px) scale(0.96);
            }

            dialog.roadmap-modal[open]:not([data-closing]) {
              transform: translateY(0) scale(1);
            }

            @starting-style {
              dialog.roadmap-modal[open]:not([data-closing]) {
                transform: translateY(18px) scale(0.96);
              }
            }
          }

          dialog.mobile-drawer-dialog {
            inset: 0;
            width: 100%;
            height: 100%;
            max-width: none;
            max-height: none;
            margin: 0;
            padding: 0;
            border: 0;
            background: rgba(10, 1, 4, 0.98);
            color: #ffffff;
            overflow-y: auto;
            overscroll-behavior: contain;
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

            .page-orbit-layer { opacity: .22; }
            .page-orbit-ring { width: 145vw; height: 75vw; }
            .daynix-reveal {
              transform: translate3d(0, 18px, 0);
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

            .faq-panel {
              transition: none;
            }

            dialog.daynix-dialog,
            dialog.daynix-dialog::backdrop {
              transition-duration: 0.1s;
            }

            html {
              scroll-behavior: auto;
            }
          }
        `}</style>

        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:bg-[#d63257] focus:text-white focus:px-4 focus:py-3 focus:rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ffb5c5]"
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
          tabIndex={-1}
          className="relative z-[1] pt-24 pb-20 space-y-24 md:space-y-32 focus:outline-none"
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
    </MotionConfig>
  )
}