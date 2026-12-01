
import { useState, useEffect } from 'react'
import {
  Home,
  List,
  BarChart2,
  Calendar,
  Plus,
  UserRound
} from 'lucide-react'

import { NavLink, useLocation } from 'react-router-dom'

// ==========================================
// NAVIGATION ITEMS
// ==========================================

const navItems = [
  {
    to: '/dashboard',
    icon: Home,
    label: 'Home',
    tour: 'nav-home',
    end: true
  },
  {
    to: '/tracks',
    icon: List,
    label: 'Tracks',
    tour: 'nav-tasks'
  },
  {
    to: '/library',
    icon: BarChart2,
    label: 'Library',
    tour: 'nav-library'
  },
  {
    to: '/calendar',
    icon: Calendar,
    label: 'Calendar',
    tour: 'nav-calendar'
  },
  {
    to: '/profile',
    icon: UserRound,
    label: 'Profile',
    tour: 'nav-profile'
  }
]

// ==========================================
// FLOATING NAVIGATION
// ==========================================

export function FloatingNav({ onPlusClick }) {
  const location = useLocation()

  const [activated, setActivated] = useState(false)
  const [showCreate, setShowCreate] = useState(false)

  const showCreateButton =
    location.pathname === '/tracks' ||
    location.pathname.startsWith('/library')

  // ==========================================
  // CREATE BUTTON ENTRANCE ANIMATION
  // ==========================================

  useEffect(() => {
    if (showCreateButton) {
      const frame = requestAnimationFrame(() => {
        setShowCreate(true)
      })

      return () => cancelAnimationFrame(frame)
    }

    setShowCreate(false)
  }, [showCreateButton])

  // ==========================================
  // CREATE BUTTON CLICK
  // ==========================================

  const handleCreateClick = () => {
    setActivated(true)

    onPlusClick?.()

    window.setTimeout(() => {
      setActivated(false)
    }, 550)
  }

  // ==========================================
  // NAVIGATION RENDER
  // ==========================================

  return (
    <nav
      aria-label="Main navigation"
      className="daynix-liquid-dock fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
    >
      <div className="daynix-dock-inner">

        {/* FIRST TWO NAVIGATION ITEMS */}

        {navItems.slice(0, 2).map(
          ({ to, icon: Icon, label, tour, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              data-tour={tour}
              aria-label={label}
              title={label}
              className={({ isActive }) =>
                `daynix-nav-link ${isActive ? 'is-active' : ''}`
              }
            >
              <span
                className="daynix-nav-ripple"
                aria-hidden="true"
              />

              <Icon
                size={24}
                strokeWidth={1.7}
                className="daynix-nav-icon"
              />
            </NavLink>
          )
        )}

        {/* CENTRAL CREATE BUTTON */}

        <div
          className={`daynix-create-slot ${
            showCreate ? 'is-visible' : ''
          }`}
          aria-hidden={!showCreateButton}
        >
          {showCreateButton && onPlusClick && (
            <button
              type="button"
              onClick={handleCreateClick}
              data-tour="nav-create"
              aria-label="Create new tracker"
              title="Create new tracker"
              tabIndex={showCreate ? 0 : -1}
              className={`daynix-create-button ${
                activated ? 'is-activated' : ''
              }`}
            >
              <span className="daynix-create-ripple" />

              <Plus
                size={25}
                strokeWidth={2}
                className="daynix-create-icon"
              />
            </button>
          )}
        </div>

        {/* REMAINING NAVIGATION ITEMS */}

        {navItems.slice(2).map(
          ({ to, icon: Icon, label, tour, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              data-tour={tour}
              aria-label={label}
              title={label}
              className={({ isActive }) =>
                `daynix-nav-link ${isActive ? 'is-active' : ''}`
              }
            >
              <span
                className="daynix-nav-ripple"
                aria-hidden="true"
              />

              <Icon
                size={24}
                strokeWidth={1.7}
                className="daynix-nav-icon"
              />
            </NavLink>
          )
        )}

      </div>

      {/* ======================================
          DAYNIX LIQUID GLASS STYLING
      ====================================== */}

      <style>{`

        .daynix-liquid-dock {
          padding: 8px;
          max-width: calc(100vw - 24px);
          border-radius: 999px;

          background: rgba(25, 21, 25, 0.78);

          border: 1px solid rgba(255,255,255,.28);

          backdrop-filter: blur(26px) saturate(160%);
          -webkit-backdrop-filter: blur(26px) saturate(160%);

          box-shadow:
            0 14px 38px rgba(0,0,0,.55),
            inset 0 1px 1px rgba(255,255,255,.16);
        }

        .daynix-dock-inner {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
        }

        /* ======================================
           NAVIGATION LINKS
        ====================================== */

        .daynix-nav-link {
          position: relative;
          isolation: isolate;

          display: flex;
          align-items: center;
          justify-content: center;

          width: 62px;
          height: 62px;

          flex-shrink: 0;

          border-radius: 50%;

          color: rgba(255,255,255,.84);

          text-decoration: none;

          background: radial-gradient(
            circle at 32% 22%,
            rgba(255,255,255,.14),
            rgba(255,255,255,.035) 65%,
            rgba(0,0,0,.14)
          );

          border: 1px solid rgba(255,255,255,.24);

          transition:
            transform 350ms cubic-bezier(.22,1,.36,1),
            border-color 350ms ease,
            background 350ms ease;
        }

        .daynix-nav-icon {
          position: relative;
          z-index: 3;
        }

        /* ACTIVE NAVIGATION ITEM */

        .daynix-nav-link.is-active {
          transform: translateY(-3px) scale(1.035);

          color: white;

          border-color: rgba(255,224,239,.88);

          background: radial-gradient(
            circle at 35% 20%,
            rgba(255,255,255,.24),
            rgba(255,255,255,.09) 48%,
            rgba(108,57,82,.58)
          );

          box-shadow:
            inset 0 1px 4px rgba(255,255,255,.3),
            0 0 12px rgba(235,157,192,.2);
        }

        .daynix-nav-link.is-active::after {
          content: '';

          position: absolute;
          z-index: -1;

          width: 43px;
          height: 11px;

          left: 50%;
          bottom: -8px;

          transform: translateX(-50%);

          border-radius: 50%;

          background: radial-gradient(
            ellipse,
            rgba(232,148,188,.68),
            rgba(207,105,157,.28) 42%,
            transparent 75%
          );

          filter: blur(5px);
        }

        /* NAVIGATION RIPPLE */

        .daynix-nav-ripple {
          position: absolute;
          inset: 3px;

          border-radius: inherit;

          pointer-events: none;
          opacity: 0;
        }

        .daynix-nav-link.is-active .daynix-nav-ripple {
          animation: daynix-liquid-ripple 700ms ease both;
        }

        @keyframes daynix-liquid-ripple {
          0% {
            opacity: .65;
            transform: scale(.65);
            box-shadow: inset 0 0 0 1px white;
          }

          65% {
            opacity: .3;
            transform: scale(1.08);
          }

          100% {
            opacity: 0;
            transform: scale(1.15);
          }
        }

        /* ======================================
           CREATE BUTTON ENTRANCE AND EXIT
        ====================================== */

        .daynix-create-slot {
          display: grid;
          place-items: center;

          width: 0;
          height: 54px;

          flex-shrink: 0;

          opacity: 0;

          transform: translateY(13px) scale(.65);

          filter: blur(7px);

          pointer-events: none;

          transition:
            width 380ms cubic-bezier(.22,1,.36,1),
            opacity 300ms ease,
            transform 420ms cubic-bezier(.22,1,.36,1),
            filter 380ms ease;
        }

        .daynix-create-slot.is-visible {
          width: 54px;

          opacity: 1;

          transform: translateY(0) scale(1);

          filter: blur(0);

          pointer-events: auto;
        }

        /* ======================================
           LIQUID CREATE BUTTON
        ====================================== */

        .daynix-create-button {
          position: relative;
          isolation: isolate;

          display: flex;
          align-items: center;
          justify-content: center;

          width: 54px;
          height: 54px;

          flex-shrink: 0;

          border-radius: 50%;
          overflow: visible;

          color: white;

          background: linear-gradient(
            135deg,
            #ff4b72,
            #ff7795
          );

          border: 1px solid rgba(255,255,255,.4);

          box-shadow:
            0 0 20px rgba(255,75,114,.36),
            inset 0 1px 3px rgba(255,255,255,.34);

          cursor: pointer;

          transition:
            transform 300ms cubic-bezier(.22,1,.36,1),
            box-shadow 300ms ease;
        }

        .daynix-create-icon {
          position: relative;
          z-index: 2;

          transition:
            transform 450ms cubic-bezier(.22,1,.36,1);
        }

        .daynix-create-button:hover {
          transform: scale(1.07);

          box-shadow:
            0 0 28px rgba(255,75,114,.55),
            inset 0 1px 3px rgba(255,255,255,.4);
        }

        .daynix-create-button:active {
          transform: scale(.91);
        }

        .daynix-create-button.is-activated {
          transform: scale(1.09);

          box-shadow: 0 0 30px rgba(255,75,114,.65);
        }

        .daynix-create-button.is-activated .daynix-create-icon {
          transform: rotate(135deg);
        }

        /* CREATE BUTTON RIPPLE */

        .daynix-create-ripple {
          position: absolute;
          inset: 0;

          border-radius: inherit;

          pointer-events: none;
          opacity: 0;
        }

        .daynix-create-button.is-activated .daynix-create-ripple {
          animation: daynix-create-ripple 550ms ease-out;
        }

        @keyframes daynix-create-ripple {
          0% {
            opacity: .7;
            transform: scale(.7);
            box-shadow: 0 0 0 0 rgba(255,255,255,.55);
          }

          100% {
            opacity: 0;
            transform: scale(1.65);
            box-shadow: 0 0 0 13px rgba(255,255,255,0);
          }
        }

        /* ======================================
           HOVER EFFECTS
        ====================================== */

        @media (hover:hover) {
          .daynix-nav-link:not(.is-active):hover {
            transform: translateY(-2px);

            border-color: rgba(255,255,255,.48);

            color: white;
          }
        }

        /* ======================================
           ACCESSIBILITY
        ====================================== */

        .daynix-nav-link:focus-visible,
        .daynix-create-button:focus-visible {
          outline: 2px solid #ff8ca5;
          outline-offset: 4px;
        }

        /* ======================================
           MOBILE RESPONSIVENESS
        ====================================== */

        @media (max-width:380px) {
          .daynix-dock-inner {
            gap: 6px;
          }

          .daynix-nav-link {
            width: 49px;
            height: 49px;
          }

          .daynix-create-slot,
          .daynix-create-slot.is-visible {
            height: 46px;
          }

          .daynix-create-slot.is-visible {
            width: 46px;
          }

          .daynix-create-button {
            width: 46px;
            height: 46px;
          }

          .daynix-nav-icon {
            width: 21px;
            height: 21px;
          }

          .daynix-liquid-dock {
            padding: 6px;
          }
        }

        /* ======================================
           REDUCED MOTION
        ====================================== */

        @media (prefers-reduced-motion:reduce) {
          .daynix-nav-link,
          .daynix-create-button,
          .daynix-create-icon,
          .daynix-create-slot {
            transition: none !important;
          }

          .daynix-nav-link.is-active .daynix-nav-ripple,
          .daynix-create-button.is-activated .daynix-create-ripple {
            animation: none !important;
          }
        }

      `}</style>
    </nav>
  )
}
