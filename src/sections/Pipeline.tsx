import { GlassCard } from '../components/GlassCard'
import { Reveal } from '../components/Reveal'
import { Section } from '../components/Section'
import { PipelineStory } from '../components/pipeline/PipelineStory'
import { TerminalPanel } from '../components/pipeline/TerminalPanel'
import { profile } from '../data/profile'
import { iconFor } from '../lib/icons'
import { useUIStore } from '../store/useUIStore'

/**
 * Pipeline (07 · spec §5.7). Motion-safe visitors get the pinned
 * scroll story; reduced-motion visitors get the complete static
 * state — every node active, the full terminal output, no pinning.
 */
export function PipelineSection() {
  const reducedMotion = useUIStore((s) => s.reducedMotion)

  return (
    <Section
      id="pipeline"
      index="07"
      label="Pipeline"
      title={[{ text: 'From Data' }, { text: 'To Deployment', gradient: true }]}
      intro={profile.pipelineIntro}
    >
      {reducedMotion ? (
        <>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {profile.pipeline.map((step, index) => {
              const Icon = iconFor(step.icon)
              return (
                <Reveal key={step.label} index={index % 5}>
                  <GlassCard className="h-full p-5 text-center">
                    <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border-2 border-accent bg-accent/15 text-accent" aria-hidden="true">
                      <Icon size={24} />
                    </span>
                    <h3 className="mt-3 text-sm font-semibold text-ink">{step.label}</h3>
                    <p className="mt-1 font-mono text-[11px] uppercase tracking-widest text-accent">{step.sub}</p>
                    <p className="mt-2 text-xs leading-relaxed text-muted">{step.detail}</p>
                  </GlassCard>
                </Reveal>
              )
            })}
          </ol>
          <Reveal index={1}>
            <div className="mt-6">
              <TerminalPanel
                lines={profile.terminalLines}
                visibleCount={profile.terminalLines.length}
                reducedMotion
              />
            </div>
          </Reveal>
        </>
      ) : (
        <PipelineStory />
      )}
    </Section>
  )
}
