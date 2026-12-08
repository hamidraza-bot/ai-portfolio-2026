import { animate, useInView } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { EASE } from '../lib/motion'
import { formatNumber } from '../lib/utils'
import { useUIStore } from '../store/useUIStore'

interface CounterProps {
  value: number
  suffix?: string
  className?: string
}

/**
 * Count-up number (spec §5.1 stats): animates 0 → value on first view,
 * locale-formatted, suffix rendered in accent at 0.5em. Reduced motion
 * shows the final value immediately.
 */
export function Counter({ value, suffix = '', className }: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.4 })
  const reducedMotion = useUIStore((s) => s.reducedMotion)

  useEffect(() => {
    const el = ref.current
    if (!el || !inView) return
    if (reducedMotion) {
      el.textContent = formatNumber(value)
      return
    }
    const controls = animate(0, value, {
      duration: 1.6,
      ease: EASE,
      onUpdate: (latest) => {
        el.textContent = formatNumber(Math.round(latest))
      },
    })
    return () => controls.stop()
  }, [inView, value, reducedMotion])

  return (
    <span className={className}>
      <span ref={ref}>0</span>
      {suffix ? <span className="text-[0.5em] font-semibold text-accent2">{suffix}</span> : null}
    </span>
  )
}
