/**
 * Tiny canvas confetti burst (spec §5.10 copy-email + §6.2 sudo
 * hire-me). Theme colors are read from CSS variables so the burst
 * always matches the active theme. Transform-free canvas drawing;
 * callers skip it entirely under reduced motion.
 */

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  rotation: number
  vr: number
  color: string
  life: number
  maxLife: number
  circle: boolean
}

function themeColors(): string[] {
  const styles = getComputedStyle(document.documentElement)
  const accent = styles.getPropertyValue('--accent-rgb').trim() || '16 240 122'
  const accent2 = styles.getPropertyValue('--accent2-rgb').trim() || '198 241 53'
  return [`rgb(${accent})`, `rgb(${accent2})`, '#ffffff', `rgb(${accent} / 0.6)`]
}

/**
 * Fire a burst from viewport coordinates (x, y). A single fixed
 * canvas is created, animated for ~1.3s, then removed.
 */
export function burstConfetti(originX: number, originY: number, count = 90): void {
  if (typeof document === 'undefined') return
  const canvas = document.createElement('canvas')
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = window.innerWidth * dpr
  canvas.height = window.innerHeight * dpr
  canvas.style.cssText =
    'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:95'
  canvas.setAttribute('aria-hidden', 'true')
  document.body.appendChild(canvas)
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    canvas.remove()
    return
  }
  ctx.scale(dpr, dpr)

  const colors = themeColors()
  const particles: Particle[] = Array.from({ length: count }, (_, i) => {
    const angle = Math.random() * Math.PI * 2
    const speed = 2.2 + Math.random() * 6.5
    return {
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 4.2,
      size: 3 + Math.random() * 5,
      rotation: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      color: colors[i % colors.length],
      life: 0,
      maxLife: 55 + Math.random() * 35,
      circle: Math.random() > 0.55,
    }
  })

  let frame = 0
  const tick = () => {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
    let alive = false
    for (const p of particles) {
      if (p.life >= p.maxLife) continue
      alive = true
      p.life++
      p.vy += 0.16
      p.vx *= 0.985
      p.x += p.vx
      p.y += p.vy
      p.rotation += p.vr
      const alpha = Math.max(0, 1 - p.life / p.maxLife)
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.translate(p.x, p.y)
      ctx.rotate(p.rotation)
      ctx.fillStyle = p.color
      if (p.circle) {
        ctx.beginPath()
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2)
        ctx.fill()
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2)
      }
      ctx.restore()
    }
    if (alive) {
      frame = requestAnimationFrame(tick)
    } else {
      cancelAnimationFrame(frame)
      canvas.remove()
    }
  }
  frame = requestAnimationFrame(tick)
}
