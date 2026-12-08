import { m, useMotionValue, useSpring } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { cn } from '../lib/utils'
import { useUIStore } from '../store/useUIStore'

type CursorVariant = 'default' | 'link' | 'view' | 'drag' | 'copy' | 'text'

const LABELS: Partial<Record<CursorVariant, string>> = {
  view: 'VIEW',
  drag: 'DRAG',
  copy: 'COPY',
}

function variantFor(target: EventTarget | null): CursorVariant {
  if (!(target instanceof Element)) return 'default'
  const tagged = target.closest<HTMLElement>('[data-cursor]')
  const tag = tagged?.dataset.cursor
  if (tag === 'view' || tag === 'drag' || tag === 'copy' || tag === 'link') return tag
  if (target.closest('input, textarea, select, [contenteditable="true"]')) return 'text'
  if (target.closest('a, button, [role="button"]')) return 'link'
  return 'default'
}

/**
 * Custom cursor (spec §3.3): 6px dot + 36px spring ring (120/18).
 * Ring morphs by context — grows over links, shows VIEW/DRAG/COPY
 * labels over tagged elements (data-cursor), shrinks over text fields.
 * Fine-pointer only; native cursor hidden except in text fields.
 * Reduced motion: ring tracks without spring lag.
 */
export function Cursor() {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const [finePointer, setFinePointer] = useState(false)
  const [variant, setVariant] = useState<CursorVariant>('default')
  const [pressed, setPressed] = useState(false)
  const [visible, setVisible] = useState(false)

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const dotX = useSpring(x, { stiffness: 500, damping: 40 })
  const dotY = useSpring(y, { stiffness: 500, damping: 40 })
  const ringSpringX = useSpring(x, { stiffness: 120, damping: 18 })
  const ringSpringY = useSpring(y, { stiffness: 120, damping: 18 })
  const rafPending = useRef(false)
  const lastEvent = useRef<MouseEvent | null>(null)

  useEffect(() => {
    const media = window.matchMedia('(pointer: fine)')
    setFinePointer(media.matches)
    const onChange = (e: MediaQueryListEvent) => setFinePointer(e.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (!finePointer) return
    document.documentElement.classList.add('has-custom-cursor')

    const onMouseMove = (event: MouseEvent) => {
      lastEvent.current = event
      if (rafPending.current) return
      rafPending.current = true
      requestAnimationFrame(() => {
        rafPending.current = false
        const e = lastEvent.current
        if (!e) return
        x.set(e.clientX)
        y.set(e.clientY)
        setVisible(true)
        setVariant(variantFor(e.target))
      })
    }
    const onMouseDown = () => setPressed(true)
    const onMouseUp = () => setPressed(false)
    const onLeave = () => setVisible(false)

    window.addEventListener('mousemove', onMouseMove, { passive: true })
    window.addEventListener('mousedown', onMouseDown)
    window.addEventListener('mouseup', onMouseUp)
    document.documentElement.addEventListener('mouseleave', onLeave)
    return () => {
      document.documentElement.classList.remove('has-custom-cursor')
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mouseup', onMouseUp)
      document.documentElement.removeEventListener('mouseleave', onLeave)
    }
  }, [finePointer, x, y])

  if (!finePointer) return null

  const labelled = variant === 'view' || variant === 'drag' || variant === 'copy'
  const ringScale = pressed ? 0.85 : labelled ? 2 : variant === 'link' ? 1.55 : variant === 'text' ? 0.5 : 1

  return (
    <>
      {/* Dot */}
      <m.div
        className="pointer-events-none fixed left-0 top-0 z-[100] h-1.5 w-1.5 rounded-full bg-accent"
        style={{ x: dotX, y: dotY, translateX: '-50%', translateY: '-50%' }}
        animate={{ opacity: visible && !labelled ? 1 : 0 }}
        transition={{ duration: 0.15 }}
        aria-hidden="true"
      />
      {/* Ring */}
      <m.div
        className={cn(
          'pointer-events-none fixed left-0 top-0 z-[100] grid h-9 w-9 place-items-center rounded-full border',
          labelled
            ? 'border-accent bg-accent text-bg'
            : 'border-accent/60 bg-accent/5 text-transparent',
        )}
        style={{
          x: reducedMotion ? x : ringSpringX,
          y: reducedMotion ? y : ringSpringY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          scale: ringScale,
          opacity: visible ? (variant === 'text' ? 0.4 : 1) : 0,
        }}
        transition={{ duration: 0.2 }}
        aria-hidden="true"
      >
        {labelled ? (
          <span className="font-mono text-[5px] font-bold tracking-widest">{LABELS[variant]}</span>
        ) : null}
      </m.div>
    </>
  )
}
