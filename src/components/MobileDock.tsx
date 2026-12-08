import { AnimatePresence, m } from 'framer-motion'
import { FolderKanban, House, Layers, Mail, MessageSquare } from 'lucide-react'
import { useEffect, useState } from 'react'
import { EASE } from '../lib/motion'
import { scrollToSection, scrollToTop } from '../lib/scroll'
import { cn } from '../lib/utils'
import { useUIStore } from '../store/useUIStore'

const ITEMS = [
  { id: 'hero', label: 'Home', icon: House },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'stack', label: 'Stack', icon: Layers },
  { id: 'chat', label: 'Chat', icon: MessageSquare },
  { id: 'contact', label: 'Contact', icon: Mail },
] as const

/**
 * Mobile bottom dock (spec §4): floating glass bar below 768px that
 * appears after the hero, with a sliding active indicator (layoutId).
 * Chat opens the Phase 7 floating Ask My AI widget. Hidden while the
 * mobile menu is open.
 */
export function MobileDock() {
  const activeSection = useUIStore((s) => s.activeSection)
  const menuOpen = useUIStore((s) => s.menuOpen)
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const chatOpen = useUIStore((s) => s.chatOpen)
  const setChatOpen = useUIStore((s) => s.setChatOpen)
  const [pastHero, setPastHero] = useState(false)

  useEffect(() => {
    const hero = document.getElementById('hero')
    if (!hero) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) setPastHero(!entry.isIntersecting)
      },
      { threshold: 0.15 },
    )
    observer.observe(hero)
    return () => observer.disconnect()
  }, [])

  const visible = pastHero && !menuOpen

  return (
    <AnimatePresence>
      {visible ? (
        <m.nav
          aria-label="Quick navigation"
          className="glass fixed inset-x-4 bottom-4 z-[60] mx-auto flex max-w-sm items-center justify-between rounded-full px-2 py-2 shadow-[0_16px_48px_rgb(0_0_0/0.5)] md:hidden"
          style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
          animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.35, ease: EASE }}
        >
          {ITEMS.map((item) => {
            const Icon = item.icon
            const active = item.id === 'chat' ? chatOpen : activeSection === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'chat') setChatOpen(!chatOpen)
                  else if (item.id === 'hero') scrollToTop()
                  else scrollToSection(item.id)
                }}
                aria-label={item.id === 'chat' ? 'Open Ask My AI chat' : item.label}
                aria-expanded={item.id === 'chat' ? chatOpen : undefined}
                aria-current={active ? 'true' : undefined}
                className={cn(
                  'relative grid h-[52px] w-[52px] place-items-center rounded-full transition-colors duration-200',
                  active ? 'text-accent' : 'text-muted hover:text-accent',
                )}
              >
                {active ? (
                  <m.span
                    layoutId="dock-pill"
                    className="absolute inset-0 rounded-full border border-line bg-accent/15"
                    transition={{ duration: reducedMotion ? 0 : 0.35, ease: EASE }}
                    aria-hidden="true"
                  />
                ) : null}
                <Icon size={21} className="relative" aria-hidden="true" />
              </button>
            )
          })}
        </m.nav>
      ) : null}
    </AnimatePresence>
  )
}
