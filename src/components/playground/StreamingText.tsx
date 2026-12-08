import { useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/utils'
import { useUIStore } from '../../store/useUIStore'

interface StreamingTextProps {
  text: string
  /** Characters revealed per tick. */
  chunkSize?: number
  /** Milliseconds between ticks. */
  tickMs?: number
  /** Delay before the first character (typing-indicator beat). */
  startDelayMs?: number
  className?: string
  onDone?: () => void
}

/**
 * Streaming-style character reveal (spec §5.6). The partial text is
 * aria-hidden; a screen-reader-only copy carries the full text so
 * assistive tech announces the complete message once. Reduced motion
 * shows the full text instantly.
 */
export function StreamingText({
  text,
  chunkSize = 3,
  tickMs = 18,
  startDelayMs = 0,
  className,
  onDone,
}: StreamingTextProps) {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const [shown, setShown] = useState(0)
  const doneRef = useRef(false)
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone

  useEffect(() => {
    doneRef.current = false
    if (reducedMotion) {
      setShown(text.length)
      if (!doneRef.current) {
        doneRef.current = true
        onDoneRef.current?.()
      }
      return
    }
    setShown(0)
    let count = 0
    let interval = 0
    const start = window.setTimeout(() => {
      interval = window.setInterval(() => {
        count = Math.min(text.length, count + chunkSize)
        setShown(count)
        if (count >= text.length) {
          window.clearInterval(interval)
          if (!doneRef.current) {
            doneRef.current = true
            onDoneRef.current?.()
          }
        }
      }, tickMs)
    }, startDelayMs)
    return () => {
      window.clearTimeout(start)
      window.clearInterval(interval)
    }
  }, [text, chunkSize, tickMs, startDelayMs, reducedMotion])

  const complete = shown >= text.length
  return (
    <span className={cn('whitespace-pre-line', className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.slice(0, shown)}
        {!complete && !reducedMotion ? (
          <span className="caret-blink ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] bg-accent" />
        ) : null}
      </span>
    </span>
  )
}
