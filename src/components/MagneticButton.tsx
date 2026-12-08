import { m, useMotionValue, useSpring } from 'framer-motion'
import { useRef, type MouseEvent, type ReactNode } from 'react'
import { SPRING } from '../lib/motion'
import { cn } from '../lib/utils'
import { useUIStore } from '../store/useUIStore'

interface MagneticButtonProps {
  children: ReactNode
  href?: string
  onClick?: () => void
  variant?: 'primary' | 'ghost'
  className?: string
  download?: boolean
  ariaLabel?: string
}

const MAGNET_RADIUS = 80
const MAGNET_PULL = 0.35

/**
 * Magnetic button (spec §3.3): shifts toward the cursor within 80px
 * with spring physics (120/18). Fine-pointer + motion-safe only;
 * renders an anchor when href is given, else a button.
 */
export function MagneticButton({
  children,
  href,
  onClick,
  variant = 'primary',
  className,
  download = false,
  ariaLabel,
}: MagneticButtonProps) {
  const ref = useRef<HTMLElement | null>(null)
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, SPRING)
  const springY = useSpring(y, SPRING)

  const magnetEnabled = () =>
    !reducedMotion &&
    typeof window !== 'undefined' &&
    window.matchMedia('(pointer: fine)').matches

  const onMouseMove = (event: MouseEvent<HTMLElement>) => {
    if (!magnetEnabled() || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const dx = event.clientX - (rect.left + rect.width / 2)
    const dy = event.clientY - (rect.top + rect.height / 2)
    if (Math.hypot(dx, dy) <= MAGNET_RADIUS + Math.max(rect.width, rect.height) / 2) {
      x.set(dx * MAGNET_PULL)
      y.set(dy * MAGNET_PULL)
    }
  }

  const onMouseLeave = () => {
    x.set(0)
    y.set(0)
  }

  const classes = cn(
    'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-[background-color,border-color,color] duration-200 ease-premium',
    variant === 'primary'
      ? 'bg-gradient-to-r from-accent to-accent2 text-bg hover:brightness-110 active:brightness-95'
      : 'glass text-ink hover:border-accent/50 hover:text-accent active:text-accent',
    className,
  )

  const motionProps = {
    style: { x: springX, y: springY },
    onMouseMove,
    onMouseLeave,
    className: classes,
    'aria-label': ariaLabel,
  }

  if (href) {
    return (
      <m.a
        {...motionProps}
        ref={(el) => {
          ref.current = el
        }}
        href={href}
        download={download || undefined}
        onClick={
          onClick
            ? (e) => {
                e.preventDefault()
                onClick()
              }
            : undefined
        }
      >
        {children}
      </m.a>
    )
  }

  return (
    <m.button
      {...motionProps}
      ref={(el) => {
        ref.current = el
      }}
      type="button"
      onClick={onClick}
    >
      {children}
    </m.button>
  )
}
