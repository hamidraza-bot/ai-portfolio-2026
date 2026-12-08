import { AnimatePresence, m, useInView } from 'framer-motion'
import {
  ArrowUp,
  ArrowUpRight,
  CalendarClock,
  Check,
  CircleCheck,
  Copy,
  LoaderCircle,
  Mail,
  MapPin,
  Send,
} from 'lucide-react'
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'
import { GlassCard } from '../components/GlassCard'
import { HexLogo } from '../components/HexLogo'
import { MagneticButton } from '../components/MagneticButton'
import { Reveal } from '../components/Reveal'
import { Section } from '../components/Section'
import { profile } from '../data/profile'
import { copyToClipboard } from '../lib/clipboard'
import { burstConfetti } from '../lib/confetti'
import {
  hasErrors,
  validateContactForm,
  type ContactErrors,
  type ContactField,
  type ContactValues,
} from '../lib/contactForm'
import { EASE } from '../lib/motion'
import { scrollToTop } from '../lib/scroll'
import { cn } from '../lib/utils'
import { useUIStore } from '../store/useUIStore'



/** Glowing email pill: types the address on view, copies with a burst. */
function EmailPill() {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const [typed, setTyped] = useState(reducedMotion ? profile.email : '')
  const [copied, setCopied] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const copyTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    if (reducedMotion) {
      setTyped(profile.email)
      return
    }
    if (!inView) return
    let i = 0
    const interval = window.setInterval(() => {
      i++
      setTyped(profile.email.slice(0, i))
      if (i >= profile.email.length) window.clearInterval(interval)
    }, 34)
    return () => window.clearInterval(interval)
  }, [inView, reducedMotion])

  useEffect(() => () => window.clearTimeout(copyTimer.current), [])

  const onCopy = async () => {
    const ok = await copyToClipboard(profile.email)
    if (!ok) return
    setCopied(true)
    const rect = buttonRef.current?.getBoundingClientRect()
    if (rect && !reducedMotion) {
      burstConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2)
    }
    window.clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => setCopied(false), 2600)
  }

  return (
    <div ref={ref} className="relative">
      <div className="glass flex items-center gap-2 rounded-full py-2 pl-5 pr-2 shadow-[0_0_36px_rgb(var(--accent-rgb)/0.18)]">
        <Mail size={19} className="shrink-0 text-accent" aria-hidden="true" />
        <a
          href={`mailto:${profile.email}`}
          data-cursor="copy"
          className="min-w-0 flex-1 truncate py-2 text-left font-mono text-sm text-ink transition-colors duration-200 hover:text-accent sm:text-base"
          aria-label={`Email ${profile.name} at ${profile.email}`}
        >
          {typed}
          {!reducedMotion && typed.length < profile.email.length ? (
            <span className="caret-blink text-accent" aria-hidden="true">
              ▌
            </span>
          ) : null}
        </a>
        <button
          ref={buttonRef}
          type="button"
          onClick={() => void onCopy()}
          aria-label={copied ? 'Email address copied' : 'Copy email address'}
          className={cn(
            'inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-200',
            copied
              ? 'bg-accent2 text-bg'
              : 'bg-gradient-to-br from-accent to-accent2 text-bg hover:opacity-90',
          )}
        >
          {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          {copied ? 'Copied ✓' : 'Copy'}
        </button>
      </div>
      <p aria-live="polite" className="sr-only">
        {copied ? 'Email address copied to clipboard' : ''}
      </p>
    </div>
  )
}

type FormState = 'idle' | 'sending' | 'success' | 'error'

const EMPTY_VALUES: ContactValues = { name: '', email: '', message: '', company: '' }

function ContactForm() {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const copy = profile.contactForm
  const [values, setValues] = useState<ContactValues>(EMPTY_VALUES)
  const [errors, setErrors] = useState<ContactErrors>({})
  const [touched, setTouched] = useState<Partial<Record<ContactField, boolean>>>({})
  const [state, setState] = useState<FormState>('idle')

  const setField = (field: ContactField) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const next = { ...values, [field]: event.target.value }
    setValues(next)
    if (touched[field]) setErrors(validateContactForm(next, copy))
  }

  const blurField = (field: ContactField) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }))
    setErrors(validateContactForm(values, copy))
  }

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    // Honeypot filled → almost certainly a bot: fake success, send nothing.
    if (values.company.trim()) {
      setState('success')
      return
    }
    const nextErrors = validateContactForm(values, copy)
    setErrors(nextErrors)
    setTouched({ name: true, email: true, message: true })
    if (hasErrors(nextErrors)) return

    setState('sending')
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 8000)
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          message: values.message.trim(),
        }),
        signal: controller.signal,
      })
      window.clearTimeout(timeout)
      setState(response.ok ? 'success' : 'error')
    } catch {
      window.clearTimeout(timeout)
      setState('error')
    }
  }

  const reset = () => {
    setValues(EMPTY_VALUES)
    setErrors({})
    setTouched({})
    setState('idle')
  }

  const mailtoHref = `mailto:${profile.email}?subject=${encodeURIComponent(
    `Project enquiry from ${values.name.trim() || 'your portfolio'}`,
  )}&body=${encodeURIComponent(values.message.trim())}`

  const fieldError = (field: ContactField) => (touched[field] ? errors[field] : undefined)

  const inputClass = (field: ContactField) =>
    cn(
      'peer w-full rounded-2xl border bg-white/[0.03] px-4 pb-2.5 pt-6 text-base text-ink outline-none transition-colors duration-200 placeholder:text-transparent focus:border-accent/60',
      fieldError(field) ? 'border-rose-400/70' : 'border-line',
    )
  const labelClass =
    'pointer-events-none absolute left-4 top-2 font-mono text-[11px] uppercase tracking-widest text-accent transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:font-sans peer-placeholder-shown:text-base peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-placeholder-shown:text-muted peer-focus:top-2 peer-focus:font-mono peer-focus:text-[11px] peer-focus:uppercase peer-focus:tracking-widest peer-focus:text-accent'

  return (
    <GlassCard featured className="h-full p-6 md:p-8">
      <AnimatePresence mode="wait" initial={false}>
        {state === 'success' ? (
          <m.div
            key="success"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="flex h-full flex-col items-center justify-center py-10 text-center"
            role="status"
          >
            <m.span
              initial={reducedMotion ? false : { scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 220, damping: 16, delay: 0.08 }}
              className="grid h-16 w-16 place-items-center rounded-full border border-accent/50 bg-accent/10 text-accent"
            >
              <CircleCheck size={32} aria-hidden="true" />
            </m.span>
            <h3 className="mt-5 font-display text-2xl uppercase tracking-tight text-ink">
              {copy.successTitle}
            </h3>
            <p className="mt-2 max-w-sm text-sm text-muted">{copy.successBody}</p>
            <button
              type="button"
              onClick={reset}
              className="glass mt-6 inline-flex min-h-[44px] items-center rounded-full px-5 py-2.5 text-sm font-semibold text-ink transition-colors duration-200 hover:border-accent/50 hover:text-accent"
            >
              Send another message
            </button>
          </m.div>
        ) : (
          <m.form
            key="form"
            onSubmit={(event) => void onSubmit(event)}
            noValidate
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <div className="relative">
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder={copy.namePlaceholder}
                    value={values.name}
                    onChange={setField('name')}
                    onBlur={blurField('name')}
                    aria-invalid={fieldError('name') ? true : undefined}
                    aria-describedby={fieldError('name') ? 'contact-name-error' : undefined}
                    className={inputClass('name')}
                  />
                  <label htmlFor="contact-name" className={labelClass}>
                    {copy.nameLabel}
                  </label>
                </div>
                {fieldError('name') ? (
                  <p id="contact-name-error" role="alert" className="mt-1.5 text-xs text-rose-300">
                    {fieldError('name')}
                  </p>
                ) : null}
              </div>
              <div>
                <div className="relative">
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder={copy.emailPlaceholder}
                    value={values.email}
                    onChange={setField('email')}
                    onBlur={blurField('email')}
                    aria-invalid={fieldError('email') ? true : undefined}
                    aria-describedby={fieldError('email') ? 'contact-email-error' : undefined}
                    className={inputClass('email')}
                  />
                  <label htmlFor="contact-email" className={labelClass}>
                    {copy.emailLabel}
                  </label>
                </div>
                {fieldError('email') ? (
                  <p id="contact-email-error" role="alert" className="mt-1.5 text-xs text-rose-300">
                    {fieldError('email')}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="mt-4">
              <div className="relative">
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  placeholder={copy.messagePlaceholder}
                  value={values.message}
                  onChange={setField('message')}
                  onBlur={blurField('message')}
                  aria-invalid={fieldError('message') ? true : undefined}
                  aria-describedby={fieldError('message') ? 'contact-message-error' : undefined}
                  className={cn(inputClass('message'), 'resize-y pt-7')}
                />
                <label htmlFor="contact-message" className={labelClass}>
                  {copy.messageLabel}
                </label>
              </div>
              {fieldError('message') ? (
                <p id="contact-message-error" role="alert" className="mt-1.5 text-xs text-rose-300">
                  {fieldError('message')}
                </p>
              ) : null}
            </div>

            {/* Honeypot: hidden from humans, irresistible to bots. */}
            <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
              <label htmlFor="contact-company">Company</label>
              <input
                id="contact-company"
                name="company"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={values.company}
                onChange={(event) => setValues((prev) => ({ ...prev, company: event.target.value }))}
              />
            </div>

            {state === 'error' ? (
              <div
                role="alert"
                className="mt-5 rounded-2xl border border-rose-400/40 bg-rose-400/10 p-4 text-sm"
              >
                <p className="font-semibold text-rose-200">{copy.errorTitle}</p>
                <p className="mt-1 text-rose-100/80">{copy.errorBody}</p>
                <a
                  href={mailtoHref}
                  className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-rose-300 px-4 py-2 font-semibold text-bg transition-opacity duration-200 hover:opacity-90"
                >
                  <Mail size={15} aria-hidden="true" />
                  {copy.mailtoLabel}
                </a>
              </div>
            ) : null}

            <button
              type="submit"
              disabled={state === 'sending'}
              className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-br from-accent to-accent2 px-6 py-3 text-base font-semibold text-bg transition-opacity duration-200 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {state === 'sending' ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
                  {copy.sendingLabel}
                </>
              ) : (
                <>
                  <Send size={17} aria-hidden="true" />
                  {copy.submitLabel}
                </>
              )}
            </button>
          </m.form>
        )}
      </AnimatePresence>
    </GlassCard>
  )
}

const SOCIAL_ENTRIES: { label: string; url: string }[] = [
  { label: 'GitHub', url: profile.social.github },
  { label: 'LinkedIn', url: profile.social.linkedin },
  { label: 'Fiverr', url: profile.social.fiverr },
  { label: 'Upwork', url: profile.social.upwork },
  { label: 'Instagram', url: profile.social.instagram },
  { label: 'Kaggle', url: profile.social.kaggle },
  { label: 'Hugging Face', url: profile.social.huggingface },
  { label: 'X', url: profile.social.twitter },
].filter((entry) => entry.url.length > 0)

/**
 * Contact (spec §5.10): hex logo, "Name with AI" headline, glowing
 * type-on-view email pill with copy burst, validated form posting to
 * /api/contact (Phase 8 endpoint; honest mailto fallback until then),
 * social row, role tags.
 */
export function ContactSection() {
  const heading = profile.contactHeading
  return (
    <Section id="contact" index="10" label="Contact" intro={profile.servicesMeta}>
      <div className="mx-auto max-w-3xl text-center">
        <Reveal index={0}>
          <HexLogo size={76} />
          <h2 className="mt-6 font-display text-[clamp(2.4rem,7vw,5rem)] uppercase leading-[0.95] tracking-tight text-ink">
            {profile.name} <span className="text-accent2">{heading.withWord}</span> {heading.aiWord}
          </h2>
          <p className="mt-4 text-xl text-muted md:text-2xl">
            {heading.sublineLead}{' '}
            <span className="text-gradient font-semibold">{heading.sublineHighlight}</span>
          </p>
        </Reveal>
        <Reveal index={1} className="mx-auto mt-8 max-w-xl">
          <EmailPill />
          <p className="mt-4 inline-flex flex-wrap items-center justify-center gap-2 text-sm text-muted">
            <MapPin size={15} className="text-accent" aria-hidden="true" />
            {profile.location} · {profile.timezone}
            <span className="inline-flex items-center gap-1.5 text-accent">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute h-full w-full animate-pulse-ring rounded-full bg-accent" />
                <span className="h-2 w-2 rounded-full bg-accent" />
              </span>
              {profile.availability}
            </span>
          </p>
        </Reveal>
      </div>

      <div className="mt-12 grid gap-5 lg:grid-cols-12">
        <Reveal index={0} className="lg:col-span-7">
          <ContactForm />
        </Reveal>
        <Reveal index={1} className="lg:col-span-5">
          <GlassCard className="flex h-full flex-col p-6 md:p-8">
            <p className="hud-label">Find me</p>
            <ul className="mt-4 flex flex-wrap gap-2.5">
              {SOCIAL_ENTRIES.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noreferrer"
                    className="glass inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2.5 font-mono text-xs uppercase tracking-widest text-ink/90 transition-colors duration-200 hover:border-accent/50 hover:text-accent"
                  >
                    {social.label}
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>

            <p className="hud-label mt-8">Open to</p>
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Open to roles">
              {profile.openTo.map((role) => (
                <li
                  key={role}
                  className="rounded-full border border-accent/30 bg-accent/10 px-3.5 py-1.5 text-sm font-medium text-accent"
                >
                  {role}
                </li>
              ))}
            </ul>

            <p className="mt-8 text-sm leading-relaxed text-muted">{profile.servicesOverview}</p>

            {profile.bookCallUrl ? (
              <a
                href={profile.bookCallUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-gradient-to-br from-accent to-accent2 px-6 py-3 font-semibold text-bg transition-opacity duration-200 hover:opacity-90"
              >
                <CalendarClock size={18} aria-hidden="true" />
                {profile.bookCallLabel}
              </a>
            ) : null}

            <p className="mt-auto pt-8 font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
              {profile.talksAbout.join(' ')}
            </p>
          </GlassCard>
        </Reveal>
      </div>
    </Section>
  )
}

function SettingSwitch({
  label,
  hint,
  checked,
  onToggle,
}: {
  label: string
  hint: string
  checked: boolean
  onToggle: () => void
}) {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  return (
    <div className="flex items-center gap-3 text-left">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onToggle}
        className={cn(
          'relative h-8 w-14 shrink-0 rounded-full border transition-colors duration-200',
          checked ? 'border-accent/60 bg-accent/25' : 'border-line bg-white/[0.04]',
        )}
      >
        <m.span
          className={cn(
            'absolute top-1/2 h-5 w-5 rounded-full',
            checked ? 'bg-accent' : 'bg-muted',
          )}
          style={{ y: '-50%' }}
          animate={{ x: checked ? 28 : 4 }}
          transition={{ duration: reducedMotion ? 0 : 0.25, ease: EASE }}
          aria-hidden="true"
        />
      </button>
      <span>
        <span className="block text-sm font-medium text-ink">{label}</span>
        <span className="block text-xs text-muted">{hint}</span>
      </span>
    </div>
  )
}

/**
 * Site footer (spec §5.10 + §6.5): giant outlined name, copyright
 * line, reduce-motion / low-power toggles, magnetic back-to-top.
 */
export function SiteFooter() {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const osReducedMotion = useUIStore((s) => s.osReducedMotion)
  const motionOverride = useUIStore((s) => s.motionOverride)
  const setMotionOverride = useUIStore((s) => s.setMotionOverride)
  const lowPower = useUIStore((s) => s.lowPower)
  const setLowPower = useUIStore((s) => s.setLowPower)

  return (
    <footer className="relative z-10 overflow-hidden border-t border-line">
      <div className="mx-auto w-full max-w-rail px-5 pb-32 pt-12 sm:px-8 md:px-12 md:pb-24">
        <p
          className="text-outline select-none text-center font-display uppercase leading-[0.85] tracking-tight text-[clamp(3rem,13vw,11rem)]"
          aria-hidden="true"
        >
          {profile.name}
        </p>
        <p className="sr-only">{profile.name}</p>

        <div className="mt-10 flex flex-col items-center gap-8">
          <div className="flex flex-wrap items-start justify-center gap-x-10 gap-y-5">
            <SettingSwitch
              label="Reduce motion"
              hint={
                osReducedMotion
                  ? 'On via your OS setting'
                  : 'Calms animations across the site'
              }
              checked={reducedMotion}
              onToggle={() => setMotionOverride(osReducedMotion ? true : !motionOverride)}
            />
            <SettingSwitch
              label="Low power"
              hint="Pauses the video + WebGL background"
              checked={lowPower}
              onToggle={() => setLowPower(!lowPower)}
            />
          </div>

          <MagneticButton variant="ghost" onClick={scrollToTop} ariaLabel="Back to top">
            <ArrowUp size={16} aria-hidden="true" />
            Back to top
          </MagneticButton>

          <p className="max-w-xl text-center text-sm text-muted">{profile.headline}</p>
          <p className="text-center font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
            {profile.footerLine}
          </p>
        </div>
      </div>
    </footer>
  )
}
