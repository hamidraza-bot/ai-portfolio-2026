import { AnimatePresence, m } from 'framer-motion'
import { useEffect, useState } from 'react'
import { profile } from '../data/profile'
import { EASE } from '../lib/motion'
import { SECTIONS, sectionMeta } from '../lib/sections'
import { useUIStore } from '../store/useUIStore'

function useKarachiClock(): string {
  const [time, setTime] = useState('')
  useEffect(() => {
    const format = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Karachi',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    })
    const tick = () => setTime(format.format(new Date()))
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [])
  return time
}

const BRACKETS = [
  'left-4 top-4 border-l-2 border-t-2',
  'right-4 top-4 border-r-2 border-t-2',
  'bottom-4 left-4 border-b-2 border-l-2',
  'bottom-4 right-4 border-b-2 border-r-2',
] as const

/**
 * Page-level HUD (spec §3.5): fixed corner brackets (desktop), a footer
 * strip with `NAME · PORTFOLIO 2026`, a mechanical flip section counter
 * (`03 / 10 · SKILLS`, scroll-spy driven) and a live Sahiwal PKT clock.
 */
export function Hud() {
  const activeSection = useUIStore((s) => s.activeSection)
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const meta = sectionMeta(activeSection)
  const time = useKarachiClock()

  return (
    <>
      <div className="pointer-events-none fixed inset-0 z-30 hidden md:block" aria-hidden="true">
        {BRACKETS.map((pos) => (
          <span key={pos} className={`absolute h-6 w-6 border-accent/40 ${pos}`} />
        ))}
      </div>

      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 hidden bg-gradient-to-t from-bg/85 to-transparent md:block">
        <div className="mx-auto flex w-full max-w-rail items-end justify-between px-8 pb-4 pt-8 lg:px-12">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-muted">
            {profile.brand} · Portfolio 2026
          </p>

          <p
            className="flex items-baseline gap-2 font-mono text-xs tracking-[0.22em] text-muted"
            aria-label={`Section ${meta.index} of ${SECTIONS.length}: ${meta.label}`}
          >
            <span className="relative inline-block h-[1.2em] w-[2ch] overflow-hidden text-accent">
              <AnimatePresence mode="popLayout" initial={false}>
                <m.span
                  key={meta.index}
                  className="block"
                  initial={reducedMotion ? { opacity: 0 } : { y: '110%', opacity: 0 }}
                  animate={reducedMotion ? { opacity: 1 } : { y: '0%', opacity: 1 }}
                  exit={reducedMotion ? { opacity: 0 } : { y: '-110%', opacity: 0 }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  {meta.index}
                </m.span>
              </AnimatePresence>
            </span>
            <span aria-hidden="true">/ {String(SECTIONS.length).padStart(2, '0')} ·</span>
            <span className="text-ink/90" aria-hidden="true">
              {meta.label}
            </span>
          </p>

          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
            Sahiwal, PK · <span className="text-accent">{time}</span> PKT
          </p>
        </div>
      </div>
    </>
  )
}
