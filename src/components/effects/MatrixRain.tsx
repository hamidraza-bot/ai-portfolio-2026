import { m } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { useUIStore } from '../../store/useUIStore'

const GLYPHS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789ABCDEF<>/\\|=+*'
const DURATION_MS = 5000
const FADE_MS = 650

function readVar(name: string, fallback: string): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return value || fallback
}

/**
 * Konami-code matrix rain (spec §6.3): theme-colored glyphs fall for
 * 5 seconds, then fade out. Pointer-transparent, aria-hidden, and
 * never mounted under reduced motion (the shortcut layer skips it).
 */
export function MatrixRain({ onDone }: { onDone: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [fading, setFading] = useState(false)
  const theme = useUIStore((s) => s.theme)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      onDone()
      return
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const fontSize = 16
    let width = window.innerWidth
    let height = window.innerHeight
    let columns = Math.ceil(width / fontSize)
    let drops = Array.from({ length: columns }, () => Math.random() * -40)

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      columns = Math.ceil(width / fontSize)
      drops = Array.from({ length: columns }, (_, i) => drops[i] ?? Math.random() * -40)
    }
    resize()
    window.addEventListener('resize', resize)

    const bg = readVar('--bg-rgb', '2 8 5')
    const accent = readVar('--accent-rgb', '16 240 122')
    const accent2 = readVar('--accent2-rgb', '198 241 53')
    ctx.font = `${fontSize}px "JetBrains Mono", monospace`
    ctx.fillStyle = `rgb(${bg})`
    ctx.fillRect(0, 0, width, height)

    const start = performance.now()
    let raf = 0
    let last = 0
    const frame = (now: number) => {
      const elapsed = now - start
      if (elapsed >= DURATION_MS) {
        onDone()
        return
      }
      if (elapsed >= DURATION_MS - FADE_MS) setFading(true)
      // ~30fps glyph steps, rAF-throttled.
      if (now - last >= 33) {
        last = now
        ctx.fillStyle = `rgb(${bg} / 0.09)`
        ctx.fillRect(0, 0, width, height)
        for (let i = 0; i < columns; i++) {
          const glyph = GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
          const x = i * fontSize
          const y = drops[i] * fontSize
          ctx.fillStyle = Math.random() > 0.92 ? `rgb(${accent2})` : `rgb(${accent})`
          ctx.fillText(glyph, x, y)
          if (y > height && Math.random() > 0.976) drops[i] = Math.random() * -12
          drops[i] += 0.6 + (i % 5) * 0.08
        }
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
    // Theme is read once at mount via CSS vars; re-running on theme
    // change mid-rain is unnecessary.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onDone])

  return (
    <m.canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] h-full w-full"
      animate={{ opacity: fading ? 0 : 0.92 }}
      transition={{ duration: FADE_MS / 1000, ease: 'easeOut' }}
      data-theme-key={theme}
    />
  )
}
