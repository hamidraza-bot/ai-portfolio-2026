import { useCallback, useEffect, useRef, useState } from 'react'
import { useUIStore } from '../store/useUIStore'

const GLYPHS = '!<>-_\\/[]{}—=+*^?#01'
const DURATION_MS = 950

interface ScrambleTextProps {
  text: string
  /** Begin the scramble (hero waits for the preloader curtains). */
  start: boolean
  className?: string
}

/**
 * Text-scramble reveal (spec §5.1): characters cycle through glyphs and
 * settle left-to-right over ~950ms. Replays on hover. Reduced motion
 * renders the final text immediately. Screen readers get the real text.
 */
export function ScrambleText({ text, start, className }: ScrambleTextProps) {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const [display, setDisplay] = useState(text)
  const rafRef = useRef(0)

  const run = useCallback(() => {
    cancelAnimationFrame(rafRef.current)
    const startTime = performance.now()
    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / DURATION_MS, 1)
      const settled = Math.floor(progress * text.length)
      let out = ''
      for (let i = 0; i < text.length; i++) {
        const ch = text[i]
        if (ch === ' ' || i < settled) {
          out += ch
        } else {
          out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
        }
      }
      setDisplay(progress >= 1 ? text : out)
      if (progress < 1) rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
  }, [text])

  useEffect(() => {
    if (!start) {
      setDisplay(text)
      return
    }
    if (reducedMotion) {
      setDisplay(text)
      return
    }
    run()
    return () => cancelAnimationFrame(rafRef.current)
  }, [start, reducedMotion, run, text])

  return (
    <span
      className={className}
      onMouseEnter={() => {
        if (!reducedMotion && start) run()
      }}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{display}</span>
    </span>
  )
}
