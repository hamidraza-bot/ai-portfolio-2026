import { animate, m, useMotionValue } from 'framer-motion'
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { profile } from '../../data/profile'
import { EASE, SPRING } from '../../lib/motion'
import { cn } from '../../lib/utils'
import { useUIStore } from '../../store/useUIStore'

/**
 * Testimonials carousel (spec §5.8): horizontal drag with snap,
 * prev/next buttons, dots, and arrow-key support. Entries flagged
 * `placeholder` in profile.ts are labeled as such — never presented
 * as real recommendations.
 */
export function Testimonials() {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const items = profile.testimonials
  const hasPlaceholders = items.some((item) => item.placeholder)
  const [index, setIndex] = useState(0)
  const viewportRef = useRef<HTMLDivElement>(null)
  const [slideWidth, setSlideWidth] = useState(0)
  const x = useMotionValue(0)

  useEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const measure = () => setSlideWidth(el.clientWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const goTo = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(items.length - 1, next))
      setIndex(clamped)
      animate(x, -clamped * slideWidth, reducedMotion ? { duration: 0 } : { ...SPRING, type: 'spring' })
    },
    [items.length, slideWidth, x, reducedMotion],
  )

  // Keep the snap position correct when the viewport resizes.
  useEffect(() => {
    x.set(-index * slideWidth)
  }, [slideWidth, index, x])

  const onDragEnd = (_: unknown, info: { offset: { x: number }; velocity: { x: number } }) => {
    const threshold = Math.min(90, slideWidth * 0.22)
    if (info.offset.x < -threshold || info.velocity.x < -450) goTo(index + 1)
    else if (info.offset.x > threshold || info.velocity.x > 450) goTo(index - 1)
    else goTo(index)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      goTo(index + 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      goTo(index - 1)
    }
  }

  return (
    <div className="mt-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="hud-label">Recommendations</p>
          <h3 className="mt-2 font-display text-2xl uppercase tracking-tight text-ink md:text-3xl">
            What the record <span className="text-gradient">shows</span>
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            disabled={index === 0}
            aria-label="Previous testimonial"
            className="glass grid h-11 w-11 place-items-center rounded-full text-ink transition-colors duration-200 hover:border-accent/50 hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={19} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            disabled={index === items.length - 1}
            aria-label="Next testimonial"
            className="glass grid h-11 w-11 place-items-center rounded-full text-ink transition-colors duration-200 hover:border-accent/50 hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight size={19} aria-hidden="true" />
          </button>
        </div>
      </div>

      {hasPlaceholders ? (
        <p className="mt-4 max-w-3xl text-sm text-muted">{profile.testimonialsNote}</p>
      ) : null}

      <div
        ref={viewportRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Testimonials"
        tabIndex={0}
        onKeyDown={onKeyDown}
        className="mt-6 overflow-hidden rounded-3xl focus-visible:outline-none"
      >
        <m.div
          className="flex cursor-grab active:cursor-grabbing"
          style={{ x }}
          drag="x"
          dragConstraints={{
            left: -(items.length - 1) * slideWidth,
            right: 0,
          }}
          dragElastic={reducedMotion ? 0 : 0.08}
          onDragEnd={onDragEnd}
          data-cursor="drag"
        >
          {items.map((item, i) => (
            <article
              key={`${item.name}-${item.role}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${items.length}`}
              aria-hidden={i !== index}
              className="w-full shrink-0 px-0.5"
            >
              <div className="glass spotlight relative h-full overflow-hidden rounded-3xl p-6 md:p-8">
                <Quote size={28} className="text-accent/70" aria-hidden="true" />
                <blockquote className="mt-4 text-base leading-relaxed text-ink/95 md:text-lg">
                  {item.quote}
                </blockquote>
                <footer className="mt-6 flex flex-wrap items-center gap-3">
                  <span
                    className="grid h-11 w-11 place-items-center rounded-full border border-accent/40 bg-accent/10 font-mono text-sm font-bold text-accent"
                    aria-hidden="true"
                  >
                    {item.avatar}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-ink">{item.name}</span>
                    <span className="block text-xs text-muted">{item.role}</span>
                  </span>
                  {item.placeholder ? (
                    <span className="ml-auto rounded-full border border-accent2/40 bg-accent2/10 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-accent2">
                      Placeholder
                    </span>
                  ) : null}
                </footer>
              </div>
            </article>
          ))}
        </m.div>
      </div>

      <div className="mt-5 flex items-center justify-center gap-2" role="group" aria-label="Choose testimonial">
        {items.map((item, i) => (
          <button
            key={`${item.name}-dot`}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`Go to testimonial ${i + 1}`}
            aria-current={i === index ? 'true' : undefined}
            className="grid h-11 w-11 place-items-center"
          >
            <m.span
              className={cn(
                'block h-2 w-[26px] origin-center rounded-full',
                i === index ? 'bg-accent' : 'bg-white/25',
              )}
              animate={{ scaleX: i === index ? 1 : 0.31, opacity: i === index ? 1 : 0.6 }}
              transition={{ duration: reducedMotion ? 0 : 0.3, ease: EASE }}
              aria-hidden="true"
            />
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        Testimonial {index + 1} of {items.length}: {items[index]?.name}
      </p>
    </div>
  )
}
