import { m, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowUpRight, Download, Mouse } from 'lucide-react'
import { Suspense, lazy, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react'
import { profile } from '../data/profile'
import { EASE } from '../lib/motion'
import { scrollToSection } from '../lib/scroll'
import { Counter } from '../components/Counter'
import { GlassCard } from '../components/GlassCard'
import { Heading } from '../components/Heading'
import { MagneticButton } from '../components/MagneticButton'
import { ProfileImage } from '../components/ProfileImage'
import { Reveal } from '../components/Reveal'
import { RoleTypewriter } from '../components/RoleTypewriter'
import { ScrambleText } from '../components/ScrambleText'
import { useUIStore } from '../store/useUIStore'

const NeuralField = lazy(() => import('../components/NeuralField'))

interface NavigatorConnection {
  saveData?: boolean
}

function webglAllowed(reducedMotion: boolean): boolean {
  if (reducedMotion || typeof window === 'undefined') return false
  if ((navigator.hardwareConcurrency ?? 0) < 4) return false
  const connection = (navigator as Navigator & { connection?: NavigatorConnection }).connection
  if (connection?.saveData) return false
  return true
}

/**
 * Hero (spec §5.1): giant outline PORTFOLIO with gradient sweep +
 * shimmer, cutout subject layered in front with rim light and depth
 * parallax, lazy WebGL neural field (2D particle fallback from the
 * Phase 2 background), scramble name, role typewriter, glowing-dot
 * bullets, lime Summary card, specialties, availability chip, stats,
 * CTAs, clip-reveal heading and scroll indicator. All choreography
 * waits for the preloader curtains (`booted`).
 */
export function Hero() {
  const booted = useUIStore((s) => s.booted)
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const lowPower = useUIStore((s) => s.lowPower)
  const sectionRef = useRef<HTMLElement>(null)
  const heroStats = profile.stats.slice(0, 3)

  // Depth parallax: mouse-driven springs (desktop), scroll drift (all).
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const springX = useSpring(mx, { stiffness: 120, damping: 18 })
  const springY = useSpring(my, { stiffness: 120, damping: 18 })
  const giantX = useTransform(springX, (v) => v * -10)
  const photoX = useTransform(springX, (v) => v * 16)
  const photoY = useTransform(springY, (v) => v * 10)
  const glowX = useTransform(springX, (v) => v * 10)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })
  const scrollPhotoY = useTransform(scrollYProgress, [0, 1], [0, 70])
  const { scrollY } = useScroll()
  const indicatorOpacity = useTransform(scrollY, [0, 120], [1, 0])

  const [finePointer, setFinePointer] = useState(false)
  useEffect(() => {
    const media = window.matchMedia('(pointer: fine)')
    setFinePointer(media.matches)
    const onChange = (e: MediaQueryListEvent) => setFinePointer(e.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  const rafRef = useRef(0)
  const onMouseMove = (event: ReactMouseEvent) => {
    if (!finePointer || reducedMotion) return
    const rect = sectionRef.current?.getBoundingClientRect()
    if (!rect) return
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1
    cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(() => {
      mx.set(nx)
      my.set(ny)
    })
  }

  // Low-power mode (Phase 7, spec §6.5) also gates the WebGL field.
  const showNeural = booted && !lowPower && webglAllowed(reducedMotion)

  return (
    <section
      id="hero"
      ref={sectionRef}
      aria-labelledby="hero-heading"
      className="relative overflow-hidden"
      onMouseMove={onMouseMove}
    >
      {showNeural ? (
        <Suspense fallback={null}>
          <NeuralField />
        </Suspense>
      ) : null}

      {/* Giant outline word with gradient sweep */}
      <div
        className="pointer-events-none absolute left-1/2 top-[9%] z-[1] -translate-x-1/2 select-none whitespace-nowrap"
        aria-hidden="true"
      >
        <m.div style={{ x: reducedMotion ? 0 : giantX }}>
          <span className="relative font-display leading-none text-[clamp(4rem,18vw,16rem)]">
            <span className="text-outline">{profile.heroGiantWord}</span>
            {reducedMotion ? (
              <span className="giant-fill absolute inset-0">{profile.heroGiantWord}</span>
            ) : (
              <m.span
                className="giant-fill absolute inset-0"
                initial={{ clipPath: 'inset(0 100% 0 0)' }}
                animate={booted ? { clipPath: 'inset(0 0% 0 0)' } : undefined}
                transition={{ duration: 1.4, delay: 0.25, ease: EASE }}
              >
                {profile.heroGiantWord}
              </m.span>
            )}
          </span>
        </m.div>
      </div>

      {/* Subject cutout — in front of the giant word, rim-lit */}
      <m.div
        style={{ x: reducedMotion ? 0 : photoX, y: reducedMotion ? 0 : scrollPhotoY }}
        className="relative z-[2] mx-auto mt-28 w-52 sm:w-60 lg:absolute lg:left-[50%] lg:top-[13%] lg:mt-0 lg:w-[320px] xl:w-[360px]"
      >
        <m.div
          style={{ x: reducedMotion ? 0 : glowX }}
          className="absolute -inset-8 rounded-full bg-accent/20 blur-3xl"
          aria-hidden="true"
        />
        <m.div style={{ y: reducedMotion ? 0 : photoY }} className="relative">
          <m.div
            animate={reducedMotion ? undefined : { y: [0, -6, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div style={{ filter: 'drop-shadow(0 0 26px rgb(var(--accent-rgb) / 0.35))' }}>
              <ProfileImage variant="cutout" eager className="aspect-[608/753]" />
            </div>
          </m.div>
        </m.div>
      </m.div>

      <div className="relative z-10 mx-auto flex min-h-screen-svh w-full max-w-rail flex-col justify-center px-5 pb-24 pt-10 sm:px-8 md:px-12 lg:pt-40">
        <div className="flex items-center gap-4" aria-hidden="true">
          <span className="font-mono text-xs font-bold tracking-[0.22em] text-accent">01</span>
          <span className="hud-label">Intro</span>
          <span className="h-px flex-1 bg-line" />
        </div>

        <div className="mt-10 grid items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Reveal index={0} start={booted}>
              <p className="-rotate-2 font-script text-3xl text-accent md:text-4xl">
                {profile.heroGreeting}
              </p>
            </Reveal>
            <Reveal index={1} start={booted}>
              <h1
                id="hero-heading"
                className="mt-2 font-display uppercase leading-[0.88] tracking-tight text-ink text-[clamp(3rem,9vw,6.5rem)]"
              >
                <ScrambleText text={profile.name} start={booted} />
              </h1>
            </Reveal>
            <Reveal index={2} start={booted}>
              <div className="mt-5">
                <RoleTypewriter start={booted} />
              </div>
            </Reveal>
            <Reveal index={3} start={booted}>
              <ul className="mt-4 space-y-2.5">
                {profile.heroBullets.map((bullet) => (
                  <li key={bullet} className="flex items-center gap-3 text-sm text-ink/90 md:text-base">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full bg-accent shadow-[0_0_10px_rgb(var(--accent-rgb)/0.9)]"
                      aria-hidden="true"
                    />
                    {bullet}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal index={4} start={booted}>
              <GlassCard featured className="mt-7 max-w-xl bg-accent/5 p-5 md:p-6">
                <p className="hud-label text-accent">Summary</p>
                <p className="mt-2 text-base text-ink/90">{profile.summary}</p>
              </GlassCard>
            </Reveal>
            <Reveal index={5} start={booted}>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <MagneticButton
                  variant="primary"
                  onClick={() => scrollToSection('contact')}
                  className="px-7 py-3.5 text-base sm:text-lg"
                >
                  {profile.workCta}
                  <ArrowUpRight size={19} aria-hidden="true" />
                </MagneticButton>
                <MagneticButton
                  variant="ghost"
                  href={profile.cvUrl}
                  download
                  className="px-6 py-3.5 text-base"
                >
                  <Download size={17} aria-hidden="true" />
                  {profile.cvCta}
                </MagneticButton>
              </div>
            </Reveal>
          </div>

          <div className="flex flex-col lg:col-span-3 lg:col-start-10 lg:pt-2">
            <Reveal index={3} start={booted}>
              <p className="hud-label">Specialties</p>
              <ul className="mt-4 space-y-3.5">
                {profile.specialties.map((item, i) => (
                  <li
                    key={item}
                    className={
                      i === profile.specialties.length - 1
                        ? 'flex items-start gap-3 opacity-40'
                        : 'flex items-start gap-3'
                    }
                  >
                    <span className="mt-0.5 font-mono text-xs font-bold text-accent">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="text-sm font-medium text-ink/90 md:text-base">{item}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal index={4} start={booted}>
              <p className="glass mt-8 inline-flex items-center gap-3 rounded-full py-2 pl-2 pr-4 text-sm text-ink/90">
                <ProfileImage variant="circle" className="h-9 w-9 shrink-0" />
                <span className="font-semibold">{profile.brand}</span>
                <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                  <span className="absolute h-full w-full rounded-full bg-accent/60 animate-pulse-ring" />
                  <span className="h-2.5 w-2.5 rounded-full bg-accent" />
                </span>
                <span className="text-muted">{profile.availability}</span>
              </p>
            </Reveal>
          </div>
        </div>

        <Reveal index={6} start={booted}>
          <dl className="mt-14 flex flex-wrap justify-end gap-5 sm:gap-8 md:gap-10">
            {heroStats.map((stat) => (
              <div key={stat.label} className="text-right">
                <dd className="font-semibold text-ink text-[clamp(1.5rem,5vw,3.5rem)]">
                  {booted ? (
                    <Counter value={stat.value} suffix={stat.suffix} />
                  ) : (
                    <span>0</span>
                  )}
                </dd>
                <dt className="mt-1 text-[10px] uppercase tracking-widest text-muted sm:text-xs md:text-sm">
                  {stat.label}
                </dt>
              </div>
            ))}
          </dl>
        </Reveal>

        <div className="mt-14">
          <Reveal index={7} start={booted}>
            <p className="max-w-xl text-lg text-muted md:text-xl">{profile.tagline}</p>
          </Reveal>
          <div className="mt-6">
            <Heading lines={profile.heroHeading} sizeClass="text-[clamp(2rem,9vw,9rem)]" />
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <m.button
        type="button"
        onClick={() => scrollToSection('about')}
        style={{ opacity: reducedMotion ? 1 : indicatorOpacity }}
        className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 font-mono text-[11px] uppercase tracking-[0.3em] text-muted transition-colors duration-200 hover:text-accent"
        aria-label="Scroll to About section"
      >
        Scroll
        <Mouse size={20} aria-hidden="true" className="text-accent" />
        <span className="scroll-line block h-8 w-px bg-gradient-to-b from-accent to-transparent" aria-hidden="true" />
      </m.button>
    </section>
  )
}
