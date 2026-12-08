import { AnimatePresence, m } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { profile } from '../data/profile'
import { EASE } from '../lib/motion'
import { getLenis } from '../lib/scroll'
import { useUIStore } from '../store/useUIStore'

const SESSION_KEY = 'portfolio-booted'
const BOOT_MS = 2100

function bootLines(progress: number): string[] {
  const filled = Math.round((progress / 100) * 8)
  const bar = '█'.repeat(filled) + '░'.repeat(8 - filled)
  const all: { at: number; text: string }[] = [
    { at: 0, text: '> initializing neural core...' },
    { at: 18, text: `> loading models [${bar}] ${Math.floor(progress)}%` },
    { at: 45, text: '> mounting HUD layer...' },
    { at: 68, text: '> calibrating agents...' },
    { at: 88, text: '> syncing portfolio data...' },
    { at: 100, text: '> ready.' },
  ]
  return all.filter((line) => progress >= line.at).map((line) => line.text)
}

/**
 * Preloader (spec §3.1): 2.1s terminal boot — typing lines, 0→100 Anton
 * counter, self-drawing hex logo, then two curtains split to reveal the
 * hero. Once per session (sessionStorage), skippable by button/click/key,
 * skipped instantly under reduced motion. Scroll is locked during boot;
 * `booted` in the store gates hero choreography until the curtains open.
 */
export function Preloader() {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const setBooted = useUIStore((s) => s.setBooted)
  const [visible, setVisible] = useState(false)
  const [exiting, setExiting] = useState(false)
  const [progress, setProgress] = useState(0)
  const finished = useRef(false)

  const finish = useCallback(() => {
    if (finished.current) return
    finished.current = true
    try {
      window.sessionStorage.setItem(SESSION_KEY, '1')
    } catch {
      /* storage unavailable — boot will repeat next load */
    }
    // Release the scroll lock immediately — the effect cleanup only runs
    // on unmount, and this component stays mounted after boot.
    document.body.style.overflow = ''
    getLenis()?.start()
    setExiting(true)
    window.setTimeout(() => {
      setBooted(true)
      setVisible(false)
    }, 750)
  }, [setBooted])

  useEffect(() => {
    let alreadyBooted = false
    try {
      alreadyBooted = window.sessionStorage.getItem(SESSION_KEY) === '1'
    } catch {
      alreadyBooted = false
    }
    if (alreadyBooted || reducedMotion) {
      finished.current = true
      document.body.style.overflow = ''
      getLenis()?.start()
      setVisible(false)
      setBooted(true)
      return
    }
    setVisible(true)
    getLenis()?.stop()
    document.body.style.overflow = 'hidden'

    const start = performance.now()
    let rafId = 0
    const tick = (now: number) => {
      const elapsed = now - start
      const t = Math.min(elapsed / BOOT_MS, 1)
      // Ease-out so the counter settles into 100.
      const eased = 1 - Math.pow(1 - t, 3)
      setProgress(eased * 100)
      if (t < 1) {
        rafId = requestAnimationFrame(tick)
      } else {
        window.setTimeout(finish, 180)
      }
    }
    rafId = requestAnimationFrame(tick)

    const onKey = () => finish()
    window.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      getLenis()?.start()
    }
  }, [reducedMotion, setBooted, finish])

  const lines = bootLines(progress)

  return (
    <AnimatePresence>
      {visible ? (
        <div
          className="fixed inset-0 z-[90]"
          role="progressbar"
          aria-valuenow={Math.floor(progress)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Loading portfolio"
          onClick={finish}
        >
          {/* Curtains */}
          <m.div
            className="absolute inset-x-0 top-0 h-1/2 bg-bg2"
            animate={{ y: exiting ? '-100%' : '0%' }}
            transition={{ duration: 0.7, ease: EASE }}
            aria-hidden="true"
          />
          <m.div
            className="absolute inset-x-0 bottom-0 h-1/2 bg-bg2"
            animate={{ y: exiting ? '100%' : '0%' }}
            transition={{ duration: 0.7, ease: EASE }}
            aria-hidden="true"
          />
          <m.div
            className="absolute inset-x-0 top-1/2 h-px bg-accent/40"
            animate={{ opacity: exiting ? 0 : 1 }}
            aria-hidden="true"
          />

          <m.div
            className="relative flex h-full flex-col items-center justify-center px-6"
            animate={{ opacity: exiting ? 0 : 1 }}
            transition={{ duration: 0.3 }}
          >
            {/* Self-drawing hex logo */}
            <svg width="72" height="72" viewBox="0 0 64 64" aria-hidden="true">
              <m.polygon
                points="32,6 54,19 54,45 32,58 10,45 10,19"
                fill="none"
                stroke="rgb(var(--accent-rgb))"
                strokeWidth="2.5"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.2, ease: EASE }}
              />
              <m.circle
                cx="32"
                cy="32"
                r="5"
                fill="rgb(var(--accent2-rgb))"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.7, duration: 0.4, ease: EASE }}
                style={{ transformOrigin: '32px 32px' }}
              />
            </svg>

            <p className="mt-5 font-display text-xl uppercase tracking-wide text-ink">
              {profile.brand}
            </p>
            <p className="hud-label mt-1">Portfolio 2026</p>

            <div
              className="mt-8 h-32 w-full max-w-sm font-mono text-[13px] leading-6 text-accent"
              aria-live="polite"
            >
              {lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                finish()
              }}
              className="glass mt-4 min-h-[44px] rounded-full px-5 py-2 font-mono text-xs uppercase tracking-widest text-muted transition-colors duration-200 hover:border-accent/50 hover:text-accent"
            >
              Skip
            </button>
          </m.div>

          {/* Giant counter */}
          <m.p
            className="absolute bottom-6 right-6 font-display leading-none text-ink text-[clamp(3.5rem,10vw,7rem)] sm:bottom-10 sm:right-12"
            animate={{ opacity: exiting ? 0 : 1 }}
            aria-hidden="true"
          >
            {Math.floor(progress)}
            <span className="text-[0.35em] text-accent2">%</span>
          </m.p>
        </div>
      ) : null}
    </AnimatePresence>
  )
}
