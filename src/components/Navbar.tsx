import { m } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { navLinks, profile } from '../data/profile'
import { EASE, fadeDown } from '../lib/motion'
import { scrollToSection, scrollToTop } from '../lib/scroll'
import { cn } from '../lib/utils'
import { useUIStore } from '../store/useUIStore'
import { playTick } from '../lib/sound'
import { MagneticButton } from './MagneticButton'
import { SoundToggle } from './SoundToggle'
import { ThemeToggle } from './ThemeToggle'

/**
 * Navigation (spec §4): floating glass pill + shrink after 80px scroll,
 * hides on scroll down / shows on scroll up. Centre links roll their
 * letters on hover, wipe an underline in, and carry a shared-layout
 * scroll-spy pill. Entrance uses fadeDown (logo 0, links 1–5, controls 6–8).
 */
export function Navbar() {
  const activeSection = useUIStore((s) => s.activeSection)
  const menuOpen = useUIStore((s) => s.menuOpen)
  const setMenuOpen = useUIStore((s) => s.setMenuOpen)
  const setPaletteOpen = useUIStore((s) => s.setPaletteOpen)
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const lastY = useRef(0)

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 80)
      if (y > lastY.current && y > 160) {
        setHidden(true)
      } else if (y < lastY.current) {
        setHidden(false)
      }
      lastY.current = y
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <m.header
      className="fixed inset-x-0 top-0 z-[70]"
      animate={{ y: hidden && !menuOpen ? '-120%' : '0%' }}
      transition={{ duration: 0.35, ease: EASE }}
    >
      <div className="px-5 pt-5 sm:px-8 md:px-12 md:pt-6">
        <div
          className={cn(
            'mx-auto flex w-full max-w-rail items-center justify-between gap-4 transition-all duration-300 ease-premium',
            scrolled &&
              'glass rounded-full px-4 py-2 shadow-[0_12px_40px_rgb(0_0_0/0.45)] sm:px-5',
          )}
        >
          {/* Logo */}
          <m.div variants={fadeDown(0)} initial="hidden" animate="visible">
            <button
              type="button"
              onClick={scrollToTop}
              aria-label={`${profile.brand} — back to top`}
              className="group flex items-center gap-3"
            >
              <span className="relative grid h-8 w-8 place-items-center rounded-full border-2 border-accent">
                <span className="absolute h-2.5 w-2.5 rounded-full bg-accent/60 animate-pulse-ring" aria-hidden="true" />
                <span className="h-2.5 w-2.5 rounded-full bg-accent" aria-hidden="true" />
              </span>
              <span className="hidden font-display text-base uppercase tracking-wide text-ink transition-colors duration-200 group-hover:text-accent sm:block">
                {profile.brand}
              </span>
            </button>
          </m.div>

          {/* Centre links */}
          <nav aria-label="Primary" className="hidden items-center gap-2 md:flex lg:gap-4">
            {navLinks.map((link, i) => {
              const active = activeSection === link.sectionId
              return (
                <m.div key={link.sectionId} variants={fadeDown(i + 1)} initial="hidden" animate="visible">
                  <button
                    type="button"
                    onClick={() => {
                      playTick()
                      scrollToSection(link.sectionId)
                    }}
                    aria-current={active ? 'true' : undefined}
                    className={cn(
                      'group relative rounded-full px-3 py-2 text-sm font-semibold uppercase tracking-widest transition-colors duration-200 ease-premium lg:px-4',
                      active ? 'text-accent' : 'text-ink/85 hover:text-accent',
                    )}
                  >
                    {active ? (
                      <m.span
                        layoutId="nav-pill"
                        className="absolute inset-0 rounded-full border border-line bg-accent/10"
                        transition={{ duration: 0.45, ease: EASE }}
                        aria-hidden="true"
                      />
                    ) : null}
                    <span className="relative block h-[1.25em] overflow-hidden" aria-hidden="true">
                      <span className="block transition-transform duration-300 ease-premium group-hover:-translate-y-full">
                        {link.label}
                      </span>
                      <span className="block text-accent transition-transform duration-300 ease-premium group-hover:-translate-y-full">
                        {link.label}
                      </span>
                    </span>
                    <span className="sr-only">{link.label}</span>
                    <span
                      className="absolute inset-x-4 bottom-1 h-px origin-left scale-x-0 bg-accent transition-transform duration-300 ease-premium group-hover:scale-x-100"
                      aria-hidden="true"
                    />
                  </button>
                </m.div>
              )
            })}
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-3">
            <m.div variants={fadeDown(6)} initial="hidden" animate="visible" className="hidden lg:block">
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                aria-label="Open command palette (Control K)"
                title="Command palette (Ctrl+K)"
                className="glass inline-flex min-h-[44px] items-center rounded-full px-3.5 py-1.5 font-mono text-[11px] tracking-widest text-muted transition-colors duration-200 hover:border-accent/50 hover:text-accent"
              >
                ⌘K
              </button>
            </m.div>
            <m.div variants={fadeDown(7)} initial="hidden" animate="visible">
              <SoundToggle />
            </m.div>
            <m.div variants={fadeDown(7)} initial="hidden" animate="visible">
              <ThemeToggle />
            </m.div>
            <m.div variants={fadeDown(8)} initial="hidden" animate="visible" className="hidden md:block">
              <MagneticButton variant="primary" onClick={() => scrollToSection('contact')}>
                Hire Me
              </MagneticButton>
            </m.div>
            <m.div variants={fadeDown(8)} initial="hidden" animate="visible" className="md:hidden">
              <button
                type="button"
                data-menu-button
                onClick={() => setMenuOpen(!menuOpen)}
                aria-expanded={menuOpen}
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                className="glass grid h-9 w-9 place-items-center rounded-full"
              >
                <span className="flex flex-col items-center gap-1" aria-hidden="true">
                  <span
                    className={cn(
                      'h-0.5 w-4 bg-ink transition-transform duration-300 ease-premium',
                      menuOpen && 'translate-y-[6px] rotate-45',
                    )}
                  />
                  <span
                    className={cn(
                      'h-0.5 w-4 bg-ink transition-opacity duration-200',
                      menuOpen && 'opacity-0',
                    )}
                  />
                  <span
                    className={cn(
                      'h-0.5 w-4 bg-ink transition-transform duration-300 ease-premium',
                      menuOpen && '-translate-y-[6px] -rotate-45',
                    )}
                  />
                </span>
              </button>
            </m.div>
          </div>
        </div>
      </div>
    </m.header>
  )
}
