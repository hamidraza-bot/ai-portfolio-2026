import { m, useScroll, useSpring } from 'framer-motion'
import { ArrowUpRight, Award, Briefcase, GraduationCap } from 'lucide-react'
import { useRef } from 'react'
import { GlassCard } from '../components/GlassCard'
import { Reveal } from '../components/Reveal'
import { Section } from '../components/Section'
import { Testimonials } from '../components/experience/Testimonials'
import { profile } from '../data/profile'
import { SPRING } from '../lib/motion'
import { buildTimeline, type TimelineItem } from '../lib/timeline'
import { cn } from '../lib/utils'
import { useUIStore } from '../store/useUIStore'

function TimelineCard({ item }: { item: TimelineItem }) {
  if (item.kind === 'education') {
    const edu = item.entry
    return (
      <GlassCard className="h-full p-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent2">{edu.period}</p>
        <h3 className="mt-2 text-lg font-semibold text-ink">{edu.degree}</h3>
        <p className="mt-1 text-sm font-medium text-accent">{edu.school}</p>
        <p className="mt-3 text-sm leading-relaxed text-muted">{edu.note}</p>
      </GlassCard>
    )
  }
  const job = item.entry
  return (
    <GlassCard className="h-full p-6">
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent">{job.period}</p>
      <h3 className="mt-2 text-lg font-semibold text-ink">{job.role}</h3>
      <a
        href={job.orgUrl}
        target="_blank"
        rel="noreferrer"
        className="mt-1 inline-flex min-h-[44px] items-center gap-1 text-sm font-medium text-accent2 transition-colors duration-200 hover:text-accent"
      >
        {job.org}
        <ArrowUpRight size={14} aria-hidden="true" />
      </a>
      <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-muted">
        {job.points.map((point) => (
          <li key={point} className="flex gap-2">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
            {point}
          </li>
        ))}
      </ul>
    </GlassCard>
  )
}

/**
 * Experience & Education (spec §5.8): a glowing timeline whose line
 * draws on scroll, work + education interleaved newest-first,
 * certifications as badges, then the testimonials carousel.
 */
export function ExperienceSection() {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const timeline = buildTimeline(profile.experience, profile.education)
  const trackRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start 0.8', 'end 0.55'],
  })
  const lineScale = useSpring(scrollYProgress, SPRING)

  return (
    <Section
      id="experience"
      index="08"
      label="Journey"
      title={[{ text: 'Experience &' }, { text: 'Education', gradient: true }]}
      intro={profile.experienceIntro}
    >
      <div ref={trackRef} className="relative">
        {/* Base line + scroll-drawn glow line (scaleY only). */}
        <div
          className="absolute bottom-0 left-[19px] top-0 w-px bg-line md:left-1/2"
          aria-hidden="true"
        />
        <m.div
          className="absolute bottom-0 left-[18px] top-0 w-[3px] origin-top rounded-full bg-gradient-to-b from-accent to-accent2 shadow-[0_0_16px_rgb(var(--accent-rgb)/0.55)] md:left-[calc(50%-1.5px)]"
          style={{ scaleY: reducedMotion ? 1 : lineScale }}
          aria-hidden="true"
        />

        <ol className="relative space-y-8 md:space-y-12">
          {timeline.map((item, i) => {
            const leftSide = i % 2 === 0
            const Icon = item.kind === 'education' ? GraduationCap : Briefcase
            const key =
              item.kind === 'work'
                ? `work-${item.entry.org}-${item.entry.role}`
                : `edu-${item.entry.school}-${item.entry.degree}`
            return (
              <li key={key} className="relative pl-14 md:pl-0">
                {/* Node dot on the line */}
                <span
                  className={cn(
                    'absolute left-[19px] top-6 z-10 grid h-10 w-10 -translate-x-1/2 place-items-center rounded-full border bg-bg2 shadow-[0_0_18px_rgb(var(--accent-rgb)/0.35)] md:left-1/2',
                    item.kind === 'education'
                      ? 'border-accent2/60 text-accent2'
                      : 'border-accent/60 text-accent',
                  )}
                  aria-hidden="true"
                >
                  <Icon size={17} />
                </span>
                <Reveal
                  index={i % 2}
                  className={cn(
                    'md:w-[calc(50%-3rem)]',
                    leftSide ? 'md:mr-auto' : 'md:ml-auto',
                  )}
                >
                  <TimelineCard item={item} />
                </Reveal>
              </li>
            )
          })}
        </ol>
      </div>

      {/* Certifications as badges */}
      <Reveal index={0} className="mt-16">
        <p className="hud-label">Certifications</p>
        <ul className="mt-5 flex flex-wrap gap-3" aria-label="Certifications">
          {profile.certifications.map((cert) => (
            <li
              key={cert.name}
              className="glass inline-flex max-w-full items-center gap-2.5 rounded-2xl px-4 py-3 transition-colors duration-200 hover:border-accent/50"
            >
              <Award size={17} className="shrink-0 text-accent2" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-ink">{cert.name}</span>
                <span className="block font-mono text-[10px] uppercase tracking-widest text-muted">
                  {cert.issuer}
                  {cert.date ? ` · ${cert.date}` : ''}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </Reveal>

      <Testimonials />
    </Section>
  )
}
