import { Palette } from 'lucide-react'
import { useRef } from 'react'
import { THEME_LABELS, useUIStore } from '../store/useUIStore'

interface ViewTransitionLike {
  ready: Promise<void>
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => ViewTransitionLike
}

/**
 * Theme switcher (spec §2): cycles Emerald → Cyber Cyan → Violet → Amber.
 * Switching animates a circular reveal expanding from this button via the
 * View Transition API; falls back to an instant switch when unsupported
 * or under reduced motion. Choice persists in localStorage (store).
 */
export function ThemeToggle() {
  const theme = useUIStore((s) => s.theme)
  const cycleTheme = useUIStore((s) => s.cycleTheme)
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const buttonRef = useRef<HTMLButtonElement>(null)

  const onClick = () => {
    const doc = document as DocumentWithViewTransition
    const button = buttonRef.current
    if (reducedMotion || !button || typeof doc.startViewTransition !== 'function') {
      cycleTheme()
      return
    }
    const rect = button.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    )
    const transition = doc.startViewTransition(() => cycleTheme())
    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${radius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 600,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          } as KeyframeAnimationOptions,
        )
      })
      .catch(() => {
        /* transition skipped — theme already applied */
      })
  }

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onClick}
      aria-label={`Theme: ${THEME_LABELS[theme]}. Activate to switch theme.`}
      className="glass grid h-9 w-9 shrink-0 place-items-center rounded-full text-accent transition-colors duration-200 ease-premium hover:border-accent/50 hover:text-accent2"
    >
      <Palette size={16} aria-hidden="true" />
    </button>
  )
}
