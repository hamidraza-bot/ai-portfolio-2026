import { m } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import type { ProjectItem } from '../../data/profile'
import { EASE } from '../../lib/motion'
import { impactLine } from '../../lib/projectUtils'
import { useUIStore } from '../../store/useUIStore'
import { GlassCard } from '../GlassCard'
import { ProjectCover } from './ProjectCover'

interface ProjectCardProps {
  project: ProjectItem
  /** Position in the full project list (cover numeral + featured border). */
  index: number
  onOpen: (slug: string) => void
}

/**
 * Large project card (spec §5.5): cover visual with a shared-element
 * layoutId into the case study, one-line impact, metric badges, tag
 * chips and external links. The title is a real button (keyboard path
 * into the case study); the whole card is clickable for pointer users.
 */
export function ProjectCard({ project, index, onOpen }: ProjectCardProps) {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const open = () => onOpen(project.slug)

  return (
    <m.article
      layout={!reducedMotion}
      initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.45, ease: EASE }}
      data-cursor="view"
      onClick={open}
      className="group flex h-full w-full cursor-pointer"
    >
      <GlassCard
        featured={index < 2}
        className="flex h-full w-full flex-col overflow-hidden transition-colors duration-200 group-hover:border-accent/40"
      >
        <m.div
          layoutId={reducedMotion ? undefined : `project-cover-${project.slug}`}
          className="shrink-0"
        >
          <ProjectCover project={project} index={index} />
        </m.div>

        <div className="flex flex-1 flex-col p-5 md:p-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
            {project.category}
          </p>
          <h3 className="mt-2 text-xl font-semibold leading-snug text-ink md:text-2xl">
            <button
              id={`project-open-${project.slug}`}
              type="button"
              aria-haspopup="dialog"
              aria-label={`Open case study: ${project.title}`}
              onClick={(event) => {
                event.stopPropagation()
                open()
              }}
              className="text-left transition-colors duration-200 hover:text-accent"
            >
              {project.title}
            </button>
          </h3>
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
            {impactLine(project.desc)}
          </p>

          <ul
            className="mt-4 flex flex-wrap gap-2"
            aria-label={`${project.title} key metrics`}
          >
            {project.metrics.slice(0, 3).map((metric) => (
              <li
                key={metric.label}
                className="rounded-xl border border-line bg-white/[0.03] px-2.5 py-1.5"
              >
                <span className="block text-sm font-semibold leading-tight text-accent2">
                  {metric.value}
                </span>
                <span className="block text-[9px] uppercase tracking-widest text-muted">
                  {metric.label}
                </span>
              </li>
            ))}
          </ul>

          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={`${project.title} tags`}>
            {project.tags.slice(0, 4).map((tag) => (
              <li
                key={tag}
                className="rounded-full border border-line px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-muted"
              >
                {tag}
              </li>
            ))}
            {project.tags.length > 4 ? (
              <li className="rounded-full border border-line px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-accent">
                +{project.tags.length - 4}
              </li>
            ) : null}
          </ul>

          <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-5">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
              Case study
              <ArrowUpRight
                size={15}
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </span>
            <a
              href={project.github}
              target="_blank"
              rel="noreferrer"
              onClick={(event) => event.stopPropagation()}
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-muted transition-colors duration-200 hover:text-accent"
            >
              GitHub
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            {project.demo ? (
              <a
                href={project.demo}
                target="_blank"
                rel="noreferrer"
                onClick={(event) => event.stopPropagation()}
                className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-muted transition-colors duration-200 hover:text-accent"
              >
                Live Demo
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            ) : null}
          </div>
        </div>
      </GlassCard>
    </m.article>
  )
}
