import { useEffect, useRef, useState } from 'react'
import { profile } from '../data/profile'
import { useUIStore } from '../store/useUIStore'

const TYPE_MS = 55
const DELETE_MS = 26
const HOLD_MS = 1700
const GAP_MS = 350

interface RoleTypewriterProps {
  /** Begin typing (hero waits for the preloader curtains). */
  start: boolean
}

/**
 * Rotating role line (spec §5.1): typewriter with blinking caret.
 * Reduced motion shows the first role statically. Screen readers get
 * the full role list via aria-label; the animated text is aria-hidden.
 */
export function RoleTypewriter({ start }: RoleTypewriterProps) {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const roles = profile.roles
  const [text, setText] = useState('')
  const timerRef = useRef(0)

  useEffect(() => {
    if (!start) return
    if (reducedMotion) {
      setText(roles[0])
      return
    }
    let roleIndex = 0
    let charIndex = 0
    let deleting = false

    const step = () => {
      const role = roles[roleIndex]
      if (!deleting) {
        charIndex += 1
        setText(role.slice(0, charIndex))
        if (charIndex >= role.length) {
          deleting = true
          timerRef.current = window.setTimeout(step, HOLD_MS)
          return
        }
        timerRef.current = window.setTimeout(step, TYPE_MS)
      } else {
        charIndex -= 1
        setText(role.slice(0, charIndex))
        if (charIndex <= 0) {
          deleting = false
          roleIndex = (roleIndex + 1) % roles.length
          timerRef.current = window.setTimeout(step, GAP_MS)
          return
        }
        timerRef.current = window.setTimeout(step, DELETE_MS)
      }
    }
    timerRef.current = window.setTimeout(step, 400)
    return () => window.clearTimeout(timerRef.current)
  }, [start, reducedMotion, roles])

  return (
    <p
      className="flex h-8 items-center font-mono text-base text-accent sm:text-lg"
      aria-label={`Roles: ${roles.join(', ')}`}
    >
      <span aria-hidden="true">{text}</span>
      <span
        aria-hidden="true"
        className={`ml-1 inline-block h-5 w-[9px] bg-accent2 ${reducedMotion ? '' : 'caret-blink'}`}
      />
    </p>
  )
}
