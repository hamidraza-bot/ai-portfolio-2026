import { m } from 'framer-motion'
import { EASE } from '../lib/motion'
import { scrollToSection } from '../lib/scroll'
import { SECTIONS } from '../lib/sections'
import { cn } from '../lib/utils'
import { useUIStore } from '../store/useUIStore'

/**
 * Right-side vertical section indicator (spec §3.4): dots follow the
 * scroll-spy, the active dot elongates (scaleY), mono labels appear on
 * hover/focus. Desktop only; keyboard accessible buttons.
 */
export function SectionDots() {
  const activeSection = useUIStore((s) => s.activeSection)
  const reducedMotion = useUIStore((s) => s.reducedMotion)

  return (
    <nav
      aria-label="Sections"
      className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-1 lg:flex"
    >
      {SECTIONS.map((section) => {
        const active = activeSection === section.id
        return (
          <button
            key={section.id}
            type="button"
            onClick={() => scrollToSection(section.id)}
            aria-label={`Go to ${section.label} section`}
            aria-current={active ? 'true' : undefined}
            className="group relative flex min-h-[28px] items-center justify-end gap-3 rounded-full px-1 py-1"
          >
            <span className="pointer-events-none font-mono text-[10px] uppercase tracking-[0.22em] text-muted opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
              {section.index} · {section.label}
            </span>
            <m.span
              className={cn(
                'block h-2 w-2 rounded-full border',
                active ? 'border-accent bg-accent' : 'border-accent/40 bg-transparent',
              )}
              animate={{ scaleY: active ? 2.6 : 1 }}
              transition={{ duration: reducedMotion ? 0 : 0.3, ease: EASE }}
              aria-hidden="true"
            />
          </button>
        )
      })}
    </nav>
  )
}
