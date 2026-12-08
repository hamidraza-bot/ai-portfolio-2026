import { Bot, Eye, MessageSquare, Workflow, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { profile, type ProjectCategory, type ProjectItem } from '../../data/profile'
import { cn } from '../../lib/utils'

const CATEGORY_ICONS: Record<ProjectCategory, LucideIcon> = {
  LLM: Bot,
  Vision: Eye,
  NLP: MessageSquare,
  MLOps: Workflow,
}

interface ProjectCoverProps {
  project: ProjectItem
  /** Position in the full project list — drives the giant numeral. */
  index: number
  className?: string
  /** Fill the parent's height instead of the default 16/10 aspect. */
  fill?: boolean
}

/**
 * Project cover visual (spec §5.5). Real cover images land in Phase 8:
 * when `project.cover` points at a loadable image it renders on top;
 * until then (or on load error) a premium data-driven cover shows —
 * theme gradient, blueprint grid, category icon and a giant outline
 * index numeral — so cards always look finished.
 */
export function ProjectCover({ project, index, className, fill = false }: ProjectCoverProps) {
  const [imageFailed, setImageFailed] = useState(false)
  const Icon = CATEGORY_ICONS[project.category]
  const numeral = String(index + 1).padStart(2, '0')
  const showImage = project.cover.length > 0 && !imageFailed

  return (
    <div
      className={cn(
        'relative w-full overflow-hidden bg-bg2',
        fill ? 'h-full' : 'aspect-[16/10]',
        className,
      )}
      aria-hidden="true"
    >
      {/* Generative cover (always beneath the photo when one exists) */}
      <div className="absolute inset-0 bg-gradient-to-br from-accent/25 via-bg2 to-accent2/15" />
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            'linear-gradient(rgb(var(--accent-rgb) / 0.09) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--accent-rgb) / 0.09) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />
      <div className="absolute -left-10 top-1/3 h-44 w-44 rounded-full bg-accent/25 blur-3xl" />
      <div className="absolute -right-8 -top-10 h-36 w-36 rounded-full bg-accent2/20 blur-3xl" />
      <Icon
        size={150}
        strokeWidth={0.7}
        className="absolute -bottom-6 left-3 text-accent/20"
      />
      <span className="text-outline absolute -right-1 bottom-0 select-none font-display text-[6.5rem] leading-none">
        {numeral}
      </span>
      <span className="glass absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
        <Icon size={12} />
        {project.category}
      </span>
      <span className="absolute right-4 top-4 font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
        {numeral} / {String(profile.projects.length).padStart(2, '0')}
      </span>
      {/* HUD corner brackets */}
      <span className="absolute bottom-3 left-3 h-4 w-4 border-b-2 border-l-2 border-accent/50" />
      <span className="absolute bottom-3 right-3 h-4 w-4 border-b-2 border-r-2 border-accent/50" />

      {showImage ? (
        <img
          src={project.cover}
          alt=""
          width={1280}
          height={800}
          loading="lazy"
          decoding="async"
          onError={() => setImageFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : null}
      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-bg/70 to-transparent" />
    </div>
  )
}
