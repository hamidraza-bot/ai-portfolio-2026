import { useEffect } from 'react'
import Lenis from 'lenis'
import { getLenis, setLenis } from '../lib/scroll'
import { useUIStore } from '../store/useUIStore'

/**
 * Lenis smooth scroll (spec §3.2). Disabled under reduced motion.
 * Pauses its rAF loop while the tab is hidden; stops while the
 * mobile menu is open (body scroll locked at the same time).
 */
export function useLenis(): void {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const menuOpen = useUIStore((s) => s.menuOpen)

  useEffect(() => {
    if (reducedMotion) {
      setLenis(null)
      return
    }

    const lenis = new Lenis({ duration: 1.15, smoothWheel: true })
    setLenis(lenis)

    let rafId = 0
    let running = true
    const loop = (time: number) => {
      if (!running) return
      lenis.raf(time)
      rafId = requestAnimationFrame(loop)
    }
    rafId = requestAnimationFrame(loop)

    const onVisibility = () => {
      if (document.hidden) {
        running = false
        cancelAnimationFrame(rafId)
      } else if (!running) {
        running = true
        rafId = requestAnimationFrame(loop)
      }
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      running = false
      cancelAnimationFrame(rafId)
      document.removeEventListener('visibilitychange', onVisibility)
      lenis.destroy()
      setLenis(null)
    }
  }, [reducedMotion])

  useEffect(() => {
    const lenis = getLenis()
    if (menuOpen) {
      lenis?.stop()
      document.body.style.overflow = 'hidden'
    } else {
      lenis?.start()
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen, reducedMotion])
}
