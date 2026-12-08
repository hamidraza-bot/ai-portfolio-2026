import {
  AnimatePresence,
  m,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react'
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { GlassCard } from '../components/GlassCard'
import { Section } from '../components/Section'
import { CaseStudy } from '../components/projects/CaseStudy'
import { ProjectCard } from '../components/projects/ProjectCard'
import { profile, type ProjectItem } from '../data/profile'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { EASE, SPRING } from '../lib/motion'
import { projectCategories, type ProjectFilter } from '../lib/projectUtils'
import { getLenis, scrollToSection } from '../lib/scroll'
import { cn } from '../lib/utils'
import { useUIStore } from '../store/useUIStore'

const GitHubBlock = lazy(() =>
  import('../components/projects/GitHubBlock').then((mod) => ({
    default: mod.GitHubBlock,
  })),
)

interface GalleryProps {
  projects: ProjectItem[]
  onOpen: (slug: string) => void
}

function originalIndex(project: ProjectItem): number {
  return profile.projects.findIndex((item) => item.slug === project.slug)
}

/** Trailing call-to-action card that closes every gallery mode. */
function EndCard() {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  return (
    <m.article
      layout={!reducedMotion}
      initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.45, ease: EASE }}
      className="flex h-full w-full"
    >
      <GlassCard
        featured
        className="flex h-full w-full flex-col items-start justify-center p-6 md:p-8"
      >
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
          Next build
        </p>
        <h3 className="mt-3 font-display text-3xl uppercase leading-[0.95] tracking-tight text-ink md:text-4xl">
          Your project <span className="text-gradient">here</span>
        </h3>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
          Every build above started as a problem worth solving. Bring yours — the same
          test-first, honest-numbers approach applies.
        </p>
        <button
          type="button"
          onClick={() => scrollToSection('contact')}
          className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent2 px-6 py-3 text-sm font-semibold text-bg transition-[filter] duration-200 hover:brightness-110"
        >
          Start a project
          <ArrowUpRight size={16} aria-hidden="true" />
        </button>
      </GlassCard>
    </m.article>
  )
}

/**
 * Desktop pinned gallery (spec §5.5): a tall scroll track with a sticky
 * viewport; vertical scroll drives horizontal travel (spring 120/18).
 * Track height and travel distance recompute from the filtered set, so
 * category filters never break the scroll length.
 */
function PinnedGallery({ projects, onOpen }: GalleryProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const [distance, setDistance] = useState(0)
  const [activeIndex, setActiveIndex] = useState(0)

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  })
  const xRaw = useTransform(scrollYProgress, [0, 1], [0, -distance])
  const x = useSpring(xRaw, SPRING)
  const progressScale = useSpring(scrollYProgress, SPRING)

  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    const total = projects.length + 1
    setActiveIndex(Math.min(total - 1, Math.max(0, Math.round(value * (total - 1)))))
  })

  useEffect(() => {
    const strip = stripRef.current
    const viewport = viewportRef.current
    if (!strip || !viewport) return
    const measure = () => {
      setDistance(Math.max(0, strip.scrollWidth - viewport.clientWidth))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(strip)
    observer.observe(viewport)
    return () => observer.disconnect()
  }, [projects.length])

  const trackHeight = `calc(100svh + ${140 + projects.length * 44}vh)`
  const total = projects.length + 1

  return (
    <div
      ref={trackRef}
      className="relative ml-[calc(50%-50vw)] w-screen"
      style={{ height: trackHeight }}
    >
      <div
        ref={viewportRef}
        className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden"
      >
        <m.div
          ref={stripRef}
          style={{ x }}
          className="flex items-stretch gap-6 px-5 sm:px-8 md:px-12 lg:px-16"
        >
          <AnimatePresence mode="sync">
            {projects.map((project) => (
              <div
                key={project.slug}
                className="w-[min(540px,80vw)] shrink-0"
              >
                <ProjectCard project={project} index={originalIndex(project)} onOpen={onOpen} />
              </div>
            ))}
            <div key="end-card" className="w-[min(440px,72vw)] shrink-0">
              <EndCard />
            </div>
          </AnimatePresence>
        </m.div>

        <div className="pointer-events-none absolute inset-x-0 bottom-8 px-5 sm:px-8 md:px-12 lg:px-16">
          <div className="flex items-end justify-between gap-6">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted">
              <span className="text-accent">{String(activeIndex + 1).padStart(2, '0')}</span>
              {' / '}
              {String(total).padStart(2, '0')}
            </p>
            <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
              Keep scrolling
              <m.span
                animate={{ x: [0, 6, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                className="inline-flex"
              >
                <ArrowRight size={14} aria-hidden="true" className="text-accent" />
              </m.span>
            </p>
          </div>
          <div className="mt-3 h-[3px] overflow-hidden rounded-full bg-white/[0.08]">
            <m.div
              className="h-full w-full origin-left rounded-full bg-gradient-to-r from-accent to-accent2"
              style={{ scaleX: progressScale }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

/** Mobile / tablet swipeable snap carousel with progress dots. */
function SnapCarousel({ projects, onOpen }: GalleryProps) {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const total = projects.length + 1

  const cardStep = useCallback((): number => {
    const scroller = scrollerRef.current
    const first = scroller?.firstElementChild
    if (!scroller || !(first instanceof HTMLElement)) return 0
    return first.offsetWidth + 20
  }, [])

  const onScroll = () => {
    const scroller = scrollerRef.current
    const step = cardStep()
    if (!scroller || step === 0) return
    setActiveIndex(
      Math.min(total - 1, Math.max(0, Math.round(scroller.scrollLeft / step))),
    )
  }

  const scrollToIndex = (index: number) => {
    const scroller = scrollerRef.current
    const step = cardStep()
    if (!scroller || step === 0) return
    scroller.scrollTo({
      left: index * step,
      behavior: reducedMotion ? 'auto' : 'smooth',
    })
  }

  useEffect(() => {
    scrollerRef.current?.scrollTo({ left: 0 })
    setActiveIndex(0)
  }, [projects])

  return (
    <div className="relative ml-[calc(50%-50vw)] w-screen">
      <div
        ref={scrollerRef}
        onScroll={onScroll}
        className="no-scrollbar flex snap-x snap-mandatory items-stretch gap-5 overflow-x-auto px-5 pb-2 pt-1 sm:px-8"
        aria-label="Projects carousel"
      >
        <AnimatePresence mode="sync">
          {projects.map((project) => (
            <div
              key={project.slug}
              className="w-[85vw] max-w-[420px] shrink-0 snap-center"
            >
              <ProjectCard project={project} index={originalIndex(project)} onOpen={onOpen} />
            </div>
          ))}
          <div key="end-card" className="w-[85vw] max-w-[420px] shrink-0 snap-center">
            <EndCard />
          </div>
        </AnimatePresence>
      </div>

      <div className="mt-4 flex items-center justify-center gap-3 px-5">
        <button
          type="button"
          onClick={() => scrollToIndex(activeIndex - 1)}
          disabled={activeIndex === 0}
          aria-label="Previous project"
          className="glass grid h-11 w-11 place-items-center rounded-full text-ink transition-colors duration-200 hover:border-accent/50 hover:text-accent disabled:opacity-40"
        >
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <div className="flex items-center gap-1.5" role="group" aria-label="Project position">
          {Array.from({ length: total }, (_, i) => (
            <button
              key={`dot-${i}`}
              type="button"
              aria-current={i === activeIndex ? 'true' : undefined}
              aria-label={`Go to project ${i + 1} of ${total}`}
              onClick={() => scrollToIndex(i)}
              className="grid h-11 w-6 place-items-center"
            >
              <span
                className={cn(
                  'block h-1.5 rounded-full transition-all duration-300',
                  i === activeIndex ? 'w-6 bg-accent' : 'w-1.5 bg-white/25',
                )}
              />
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => scrollToIndex(activeIndex + 1)}
          disabled={activeIndex === total - 1}
          aria-label="Next project"
          className="glass grid h-11 w-11 place-items-center rounded-full text-ink transition-colors duration-200 hover:border-accent/50 hover:text-accent disabled:opacity-40"
        >
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

/** Reduced-motion fallback: a static, fully readable grid. */
function StaticGrid({ projects, onOpen }: GalleryProps) {
  return (
    <m.div layout className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      <AnimatePresence mode="popLayout">
        {projects.map((project) => (
          <ProjectCard
            key={project.slug}
            project={project}
            index={originalIndex(project)}
            onOpen={onOpen}
          />
        ))}
        <EndCard key="end-card" />
      </AnimatePresence>
    </m.div>
  )
}

function GitHubSkeleton() {
  return (
    <div className="mt-16 md:mt-20" aria-hidden="true">
      <div className="h-8 w-56 animate-pulse rounded bg-white/[0.07]" />
      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={`gh-skeleton-${i}`} className="glass h-36 rounded-3xl p-5">
            <div className="h-4 w-2/3 animate-pulse rounded bg-white/10" />
            <div className="mt-3 h-3 w-full animate-pulse rounded bg-white/[0.07]" />
            <div className="mt-2 h-3 w-5/6 animate-pulse rounded bg-white/[0.07]" />
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * Projects (spec §5.5): category filters with animated reordering, a
 * pinned horizontal gallery on desktop, a snap carousel below 1024px,
 * a static grid under reduced motion, shared-element case studies
 * with #project-<slug> deep links, and the live GitHub block.
 */
export function ProjectsSection() {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const [filter, setFilter] = useState<ProjectFilter>('All')
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null)

  const categories = useMemo(() => projectCategories(profile.projects), [])
  const filters: ProjectFilter[] = useMemo(() => ['All', ...categories], [categories])
  const filtered = useMemo(
    () =>
      filter === 'All'
        ? profile.projects
        : profile.projects.filter((project) => project.category === filter),
    [filter],
  )
  const selectedProject =
    profile.projects.find((project) => project.slug === selectedSlug) ?? null

  const openProject = useCallback((slug: string) => {
    setSelectedSlug(slug)
    window.history.replaceState(null, '', `#project-${slug}`)
  }, [])

  const closeProject = useCallback(() => {
    setSelectedSlug(null)
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
  }, [])

  /* Deep link: #project-<slug> opens its case study on load / navigation. */
  useEffect(() => {
    const syncFromHash = (scrollIntoPlace: boolean) => {
      const match = window.location.hash.match(/^#project-(.+)$/)
      const slug = match?.[1]
      const exists = slug
        ? profile.projects.some((project) => project.slug === slug)
        : false
      setSelectedSlug(exists && slug ? slug : null)
      if (exists && scrollIntoPlace) {
        const target = document.getElementById('projects')
        if (target) {
          const lenis = getLenis()
          if (lenis) lenis.scrollTo(target, { immediate: true })
          else target.scrollIntoView()
        }
      }
    }
    syncFromHash(true)
    const onHashChange = () => syncFromHash(false)
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const countFor = (value: ProjectFilter): number =>
    value === 'All'
      ? profile.projects.length
      : profile.projects.filter((project) => project.category === value).length

  return (
    <Section
      id="projects"
      index="05"
      label="Projects"
      title={[{ text: 'Selected' }, { text: 'Projects', gradient: true }]}
      intro={profile.projectsIntro}
    >
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Filter projects by category"
      >
        {filters.map((value) => {
          const active = filter === value
          return (
            <button
              key={value}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(value)}
              className={cn(
                'relative inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.18em] transition-colors duration-200',
                active ? 'text-bg' : 'glass text-muted hover:border-accent/50 hover:text-accent',
              )}
            >
              {active ? (
                <m.span
                  layoutId={reducedMotion ? undefined : 'project-filter-pill'}
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-accent to-accent2"
                  transition={{ duration: 0.4, ease: EASE }}
                  aria-hidden="true"
                />
              ) : null}
              <span className="relative">{value}</span>
              <span className={cn('relative', active ? 'text-bg/70' : 'text-accent')}>
                {countFor(value)}
              </span>
            </button>
          )
        })}
      </div>

      <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.22em] text-muted" role="status">
        Showing {filtered.length} of {profile.projects.length} projects
        {filter !== 'All' ? ` · ${filter}` : ''}
      </p>

      <div className="mt-8">
        {reducedMotion ? (
          <StaticGrid projects={filtered} onOpen={openProject} />
        ) : isDesktop ? (
          <PinnedGallery projects={filtered} onOpen={openProject} />
        ) : (
          <SnapCarousel projects={filtered} onOpen={openProject} />
        )}
      </div>

      <Suspense fallback={<GitHubSkeleton />}>
        <GitHubBlock />
      </Suspense>

      <AnimatePresence>
        {selectedProject ? (
          <CaseStudy
            key={selectedProject.slug}
            project={selectedProject}
            index={originalIndex(selectedProject)}
            onClose={closeProject}
          />
        ) : null}
      </AnimatePresence>
    </Section>
  )
}
