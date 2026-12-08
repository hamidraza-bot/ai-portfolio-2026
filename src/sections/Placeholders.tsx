import { profile } from '../data/profile'
import { iconFor } from '../lib/icons'
import { GlassCard } from '../components/GlassCard'
import { Reveal } from '../components/Reveal'
import { Section } from '../components/Section'

/**
 * Phase 1 data-driven placeholders for sections 02–04 (About, Skills,
 * Services) — Phase 4 is blocked (see PROGRESS.md), so these remain
 * until Hamid directs otherwise. Sections 05–10 have their full
 * builds in their own files.
 */

function PhaseNote({ text }: { text: string }) {
  return (
    <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.22em] text-accent/80">
      {text}
    </p>
  )
}

export function AboutSection() {
  return (
    <Section
      id="about"
      index="02"
      label="Story"
      title={[{ text: 'I Build' }, { text: 'Intelligent', gradient: true }, { text: 'Systems' }]}
    >
      <div className="grid gap-10 lg:grid-cols-12">
        <Reveal index={0} className="lg:col-span-7">
          <div className="max-w-2xl space-y-4">
            {profile.aboutText.split('\n\n').map((paragraph) => {
              const lines = paragraph.split('\n')
              const bullets = lines.filter((line) => line.startsWith('•'))
              if (bullets.length > 0) {
                return (
                  <div key={paragraph.slice(0, 24)}>
                    <p className="text-base font-semibold text-ink">{lines[0]}</p>
                    <ul className="mt-2 space-y-2 text-base text-ink/90">
                      {bullets.map((line) => (
                        <li key={line.slice(0, 32)} className="flex gap-2">
                          <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                          {line.replace('• ', '')}
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              }
              return (
                <p key={paragraph.slice(0, 24)} className="text-base text-ink/90 md:text-lg">
                  {paragraph}
                </p>
              )
            })}
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {profile.coreExpertise.map((item) => (
              <span
                key={item}
                className="glass rounded-full px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest text-muted"
              >
                {item}
              </span>
            ))}
          </div>
          <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
            Open to: {profile.openTo.join(' · ')} · {profile.languages.join(' · ')}
          </p>
        </Reveal>
        <Reveal index={1} className="lg:col-span-5">
          <GlassCard className="p-5 md:p-6">
            <p className="hud-label">Currently</p>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex gap-3">
                <dt className="w-24 shrink-0 font-mono text-xs uppercase tracking-widest text-accent">Learning</dt>
                <dd className="text-ink/90">{profile.now.learning}</dd>
              </div>
              <div className="flex gap-3">
                <dt className="w-24 shrink-0 font-mono text-xs uppercase tracking-widest text-accent">Building</dt>
                <dd className="text-ink/90">{profile.now.building}</dd>
              </div>
              <div className="flex gap-3">
                <dt className="w-24 shrink-0 font-mono text-xs uppercase tracking-widest text-accent">Reading</dt>
                <dd className="text-ink/90">{profile.now.reading}</dd>
              </div>
            </dl>
          </GlassCard>
        </Reveal>
      </div>
      <PhaseNote text="Full build — Phase 4 · Orbiting-ring photo + scroll-linked statement" />
    </Section>
  )
}

export function SkillsSection() {
  return (
    <Section
      id="skills"
      index="03"
      label="Expertise"
      title={[{ text: 'Skills &' }, { text: 'Expertise', gradient: true }]}
      intro={`${profile.skills.length} capabilities — plus the full ${profile.allSkills.length}-skill LinkedIn set below.`}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {profile.skills.map((skill, i) => {
          const Icon = iconFor(skill.icon)
          return (
            <Reveal key={skill.name} index={i % 3}>
              <GlassCard className="h-full p-5">
                <div className="flex items-center justify-between">
                  <Icon size={22} className="text-accent" aria-hidden="true" />
                  <span className="font-mono text-xs font-bold text-accent2">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-semibold text-ink">{skill.name}</h3>
                <p className="mt-1 text-sm text-muted">{skill.blurb}</p>
                <div
                  className="mt-4 h-1 overflow-hidden rounded-full bg-white/10"
                  role="progressbar"
                  aria-valuenow={skill.level}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${skill.name} proficiency`}
                >
                  <div
                    className="h-full origin-left rounded-full bg-gradient-to-r from-accent to-accent2"
                    style={{ transform: `scaleX(${skill.level / 100})` }}
                  />
                </div>
              </GlassCard>
            </Reveal>
          )
        })}
      </div>
      <Reveal index={1}>
        <ul className="mt-8 flex flex-wrap gap-2" aria-label="All LinkedIn skills">
          {profile.allSkills.map((skill) => (
            <li
              key={skill}
              className="glass rounded-full px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest text-muted"
            >
              {skill}
            </li>
          ))}
        </ul>
      </Reveal>
      <PhaseNote text="Full build — Phase 4 · Bento grid + interactive neural visualizer" />
    </Section>
  )
}

export function ServicesSection() {
  return (
    <Section
      id="services"
      index="04"
      label="Services"
      title={[{ text: 'Services' }, { text: 'I Offer', gradient: true }]}
      intro={profile.servicesOverview}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {profile.services.map((service, i) => {
          const Icon = iconFor(service.icon)
          return (
            <Reveal key={service.title} index={i % 4}>
              <GlassCard className="h-full p-5">
                <div className="flex items-center justify-between">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-accent2 font-mono text-sm font-bold text-bg">
                    {i + 1}
                  </span>
                  <Icon size={20} className="text-accent" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-base font-semibold leading-snug text-ink">{service.title}</h3>
                <p className="mt-2 font-mono text-xs uppercase tracking-widest text-accent">{service.price}</p>
                <p className="mt-2 text-sm text-muted">{service.desc}</p>
              </GlassCard>
            </Reveal>
          )
        })}
      </div>
      <PhaseNote text="Full build — Phase 4 · Expanding cards + mobile stacked deck" />
    </Section>
  )
}
