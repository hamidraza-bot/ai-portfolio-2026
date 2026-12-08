import { AnimatePresence, m } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { navLinks, profile } from '../data/profile'
import { EASE } from '../lib/motion'
import { scrollToSection } from '../lib/scroll'
import { useUIStore } from '../store/useUIStore'

const SOCIALS = [
  { label: 'GitHub', href: profile.social.github },
  { label: 'LinkedIn', href: profile.social.linkedin },
  { label: 'Fiverr', href: profile.social.fiverr },
  { label: 'Upwork', href: profile.social.upwork },
  { label: 'Instagram', href: profile.social.instagram },
] as const

/**
 * Mobile menu (spec §4): full-screen dark glass, circle clip-path expands
 * from the hamburger corner, staggered mask-reveal links, "Work With Us"
 * + socials pinned to the bottom. Esc closes, focus is trapped inside,
 * body scroll is locked by useLenis while open.
 */
export function MobileMenu() {
  const menuOpen = useUIStore((s) => s.menuOpen)
  const setMenuOpen = useUIStore((s) => s.setMenuOpen)
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const panel = panelRef.current
    const focusables = () =>
      panel
        ? Array.from(
            panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
          )
        : []
    focusables()[0]?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        document.querySelector<HTMLElement>('[data-menu-button]')?.focus()
        return
      }
      if (event.key !== 'Tab') return
      const items = focusables()
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [menuOpen, setMenuOpen])

  const goTo = (sectionId: string) => {
    setMenuOpen(false)
    window.setTimeout(() => scrollToSection(sectionId), 60)
  }

  return (
    <AnimatePresence>
      {menuOpen ? (
        <m.div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-[60] flex flex-col bg-bg/95 backdrop-blur-2xl md:hidden"
          initial={
            reducedMotion
              ? { opacity: 0 }
              : { clipPath: 'circle(0% at calc(100% - 44px) 44px)' }
          }
          animate={
            reducedMotion
              ? { opacity: 1 }
              : { clipPath: 'circle(150% at calc(100% - 44px) 44px)' }
          }
          exit={
            reducedMotion
              ? { opacity: 0 }
              : { clipPath: 'circle(0% at calc(100% - 44px) 44px)' }
          }
          transition={{ duration: 0.55, ease: EASE }}
        >
          <nav aria-label="Mobile" className="mt-16 flex flex-col gap-8 px-8 pt-10">
            {navLinks.map((link, i) => (
              <span key={link.sectionId} className="block overflow-hidden">
                <m.button
                  type="button"
                  onClick={() => goTo(link.sectionId)}
                  className="block text-left text-3xl font-semibold uppercase tracking-wide text-ink transition-colors duration-200 hover:text-accent"
                  initial={reducedMotion ? { opacity: 0 } : { y: '110%' }}
                  animate={reducedMotion ? { opacity: 1 } : { y: '0%' }}
                  transition={{ duration: 0.5, delay: 0.15 + i * 0.07, ease: EASE }}
                >
                  {link.label}
                </m.button>
              </span>
            ))}
          </nav>

          <div className="mt-auto px-8 pb-safe">
            <button
              type="button"
              onClick={() => goTo('contact')}
              className="inline-flex items-center gap-2 text-xl font-semibold text-accent transition-colors duration-200 hover:text-accent2"
            >
              {profile.workCta}
              <ArrowUpRight size={22} aria-hidden="true" />
            </button>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 pb-8">
              {SOCIALS.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-xs uppercase tracking-widest text-muted transition-colors duration-200 hover:text-accent"
                  >
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </m.div>
      ) : null}
    </AnimatePresence>
  )
}
