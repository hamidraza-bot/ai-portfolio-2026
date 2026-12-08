import { useRef, type MouseEvent, type ReactNode } from 'react'
import { cn } from '../lib/utils'

interface GlassCardProps {
  children: ReactNode
  className?: string
  /** Animated conic-gradient border for featured cards. */
  featured?: boolean
  /** Cursor-following spotlight (default on). */
  spotlight?: boolean
}

/**
 * Glass surface (spec §2): bg-white/[0.03] + backdrop-blur, hairline
 * border, inner top highlight, optional conic border and a spotlight
 * that follows the cursor via --mx/--my (rAF-throttled).
 */
export function GlassCard({
  children,
  className,
  featured = false,
  spotlight = true,
}: GlassCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const rafPending = useRef(false)

  const onMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (!spotlight || rafPending.current || !ref.current) return
    rafPending.current = true
    const { clientX, clientY } = event
    requestAnimationFrame(() => {
      rafPending.current = false
      const el = ref.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      el.style.setProperty('--mx', `${((clientX - rect.left) / rect.width) * 100}%`)
      el.style.setProperty('--my', `${((clientY - rect.top) / rect.height) * 100}%`)
    })
  }

  return (
    <div
      ref={ref}
      onMouseMove={onMouseMove}
      className={cn(
        'rounded-3xl',
        featured ? 'conic-border' : 'glass',
        spotlight && 'spotlight',
        className,
      )}
    >
      {children}
    </div>
  )
}
