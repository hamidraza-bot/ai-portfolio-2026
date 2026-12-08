import { m } from 'framer-motion'
import { CircleCheck, CloudOff, LoaderCircle, RefreshCw, ScanText, ThumbsDown, ThumbsUp } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { profile } from '../../data/profile'
import { SPRING } from '../../lib/motion'
import { cn } from '../../lib/utils'
import { useUIStore } from '../../store/useUIStore'

/**
 * In-browser sentiment classifier (spec §5.6). transformers.js is
 * dynamic-imported on first tab open (own lazy chunk); the model
 * downloads once with a progress bar, then runs fully on-device.
 * The library surface is typed locally — no `any`.
 */

const MODEL_ID = 'Xenova/distilbert-base-uncased-finetuned-sst-2-english'
const MAX_CHARS = 1000

interface ProgressEvent {
  status?: string
  file?: string
  progress?: number
}

interface ClassifierResult {
  label: string
  score: number
}

type Classifier = (text: string) => Promise<ClassifierResult[]>

interface TransformersModule {
  pipeline: (
    task: string,
    model: string,
    options: { quantized: boolean; progress_callback: (event: ProgressEvent) => void },
  ) => Promise<Classifier>
  env: { allowLocalModels: boolean }
}

let classifierPromise: Promise<Classifier> | null = null

function loadClassifier(onProgress: (event: ProgressEvent) => void): Promise<Classifier> {
  if (!classifierPromise) {
    classifierPromise = (async () => {
      const mod = (await import('@xenova/transformers')) as unknown as TransformersModule
      mod.env.allowLocalModels = false
      return mod.pipeline('sentiment-analysis', MODEL_ID, {
        quantized: true,
        progress_callback: onProgress,
      })
    })()
    classifierPromise.catch(() => {
      classifierPromise = null
    })
  }
  return classifierPromise
}

type Phase = 'loading' | 'ready' | 'error'

interface Verdict {
  label: 'POSITIVE' | 'NEGATIVE'
  positive: number
  negative: number
}

function narrowResult(raw: ClassifierResult[]): Verdict | null {
  const first = raw[0]
  if (!first || typeof first.score !== 'number') return null
  const score = Math.min(1, Math.max(0, first.score))
  const label = first.label.toUpperCase() === 'POSITIVE' ? 'POSITIVE' : 'NEGATIVE'
  return {
    label,
    positive: label === 'POSITIVE' ? score : 1 - score,
    negative: label === 'NEGATIVE' ? score : 1 - score,
  }
}

function ConfidenceBar({ label, value, tone, active }: { label: string; value: number; tone: 'pos' | 'neg'; active: boolean }) {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const pct = Math.round(value * 100)
  return (
    <div>
      <div className="flex items-center justify-between font-mono text-xs uppercase tracking-widest">
        <span className={cn(active ? 'text-ink' : 'text-muted')}>{label}</span>
        <span className={cn(active ? 'text-accent' : 'text-muted')}>{pct}%</span>
      </div>
      <div
        className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${label} confidence`}
      >
        <m.div
          className={cn(
            'h-full origin-left rounded-full',
            tone === 'pos' ? 'bg-gradient-to-r from-accent to-accent2' : 'bg-gradient-to-r from-red-400 to-amber-400',
          )}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: value }}
          transition={reducedMotion ? { duration: 0 } : { type: 'spring', ...SPRING }}
        />
      </div>
    </div>
  )
}

export function SentimentLab() {
  const [phase, setPhase] = useState<Phase>('loading')
  const [progress, setProgress] = useState(0)
  const [progressFile, setProgressFile] = useState('')
  const [text, setText] = useState('')
  const [verdict, setVerdict] = useState<Verdict | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [inputError, setInputError] = useState('')
  const classifierRef = useRef<Classifier | null>(null)
  const fileProgressRef = useRef(new Map<string, number>())
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const startLoad = useCallback(() => {
    setPhase('loading')
    setProgress(0)
    setProgressFile('')
    fileProgressRef.current.clear()
    loadClassifier((event) => {
      if (!mountedRef.current) return
      if (event.file && typeof event.progress === 'number') {
        fileProgressRef.current.set(event.file, event.progress)
        const values = Array.from(fileProgressRef.current.values())
        const overall = values.reduce((sum, value) => sum + value, 0) / Math.max(1, values.length)
        setProgress(Math.round(overall))
        setProgressFile(event.file.split('/').pop() ?? event.file)
      }
      if (event.status === 'ready') setProgress(100)
    })
      .then((classifier) => {
        if (!mountedRef.current) return
        classifierRef.current = classifier
        setProgress(100)
        setPhase('ready')
      })
      .catch(() => {
        if (!mountedRef.current) return
        setPhase('error')
      })
  }, [])

  useEffect(() => {
    startLoad()
  }, [startLoad])

  const analyze = useCallback(async (value: string) => {
    const trimmed = value.trim()
    if (!trimmed) {
      setInputError('Type or paste a sentence first — or tap an example below.')
      return
    }
    setInputError('')
    const classifier = classifierRef.current
    if (!classifier) return
    setAnalyzing(true)
    try {
      const raw = await classifier(trimmed.slice(0, MAX_CHARS))
      if (!mountedRef.current) return
      const result = narrowResult(raw)
      if (result) {
        setVerdict(result)
      } else {
        setInputError('The model returned an unexpected result — try a different sentence.')
      }
    } catch {
      if (!mountedRef.current) return
      setPhase('error')
    } finally {
      if (mountedRef.current) setAnalyzing(false)
    }
  }, [])

  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full border border-accent/40 bg-accent/10">
          <ScanText size={19} className="text-accent" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-base font-semibold text-ink">Sentiment Lab</p>
          <p className="text-xs text-muted">A real ML model running 100% in your browser — text never leaves this device.</p>
        </div>
        {phase === 'ready' ? (
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-accent">
            <CircleCheck size={12} aria-hidden="true" />
            Model loaded
          </span>
        ) : null}
      </div>

      <p className="mt-4 font-mono text-[11px] uppercase tracking-widest text-muted">
        Model · {MODEL_ID} · quantized
      </p>

      {phase === 'loading' ? (
        <div className="mt-6 rounded-2xl border border-line bg-bg2/60 p-5" role="status" aria-label="Loading sentiment model">
          <div className="flex items-center gap-3 text-sm text-ink/90">
            <LoaderCircle size={18} className="animate-spin text-accent" aria-hidden="true" />
            <span>
              Downloading the model once (~65 MB) — after that it runs offline.
              {progressFile ? <span className="text-muted"> Fetching {progressFile}…</span> : null}
            </span>
            <span className="ml-auto font-mono text-sm font-bold text-accent">{progress}%</span>
          </div>
          <div
            className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Model download progress"
          >
            <div
              className="h-full origin-left rounded-full bg-gradient-to-r from-accent to-accent2 transition-transform duration-300"
              style={{ transform: `scaleX(${progress / 100})` }}
            />
          </div>
        </div>
      ) : null}

      {phase === 'error' ? (
        <div className="mt-6 rounded-2xl border border-red-400/30 bg-red-400/5 p-5" role="alert">
          <div className="flex items-start gap-3">
            <CloudOff size={20} className="mt-0.5 shrink-0 text-red-300" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-ink">The model could not be downloaded.</p>
              <p className="mt-1 text-sm text-muted">
                This demo fetches the model from the Hugging Face CDN on first open. Check your connection and try
                again — the other two demos work without it.
              </p>
              <button
                type="button"
                onClick={startLoad}
                className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-to-br from-accent to-accent2 px-5 py-2.5 text-sm font-semibold text-bg transition-opacity duration-200 hover:opacity-90"
              >
                <RefreshCw size={15} aria-hidden="true" />
                Retry download
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <div className="mt-6">
        <label htmlFor="sentiment-input" className="hud-label">
          Text to classify
        </label>
        <textarea
          id="sentiment-input"
          value={text}
          onChange={(event) => setText(event.target.value.slice(0, MAX_CHARS))}
          rows={3}
          maxLength={MAX_CHARS}
          disabled={phase !== 'ready'}
          placeholder="Type a review, a tweet, a support message…"
          className="glass mt-2 w-full resize-none rounded-2xl p-4 text-sm text-ink outline-none placeholder:text-muted disabled:opacity-50"
          aria-describedby={inputError ? 'sentiment-error' : undefined}
        />
        <div className="mt-1 flex items-center justify-between">
          <span className="font-mono text-[10px] text-muted">
            {text.length}/{MAX_CHARS}
          </span>
          {inputError ? (
            <p id="sentiment-error" role="alert" className="text-xs text-red-300">
              {inputError}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2" aria-label="Example sentences">
        {profile.sentimentExamples.map((example) => (
          <button
            key={example}
            type="button"
            disabled={phase !== 'ready' || analyzing}
            onClick={() => {
              setText(example)
              void analyze(example)
            }}
            className="glass min-h-[44px] max-w-full rounded-full px-4 py-2 text-left text-xs font-medium text-ink/90 transition-colors duration-200 hover:border-accent/50 hover:text-accent disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="line-clamp-1">{example}</span>
          </button>
        ))}
      </div>

      <button
        type="button"
        disabled={phase !== 'ready' || analyzing}
        onClick={() => void analyze(text)}
        className="mt-5 inline-flex min-h-[48px] items-center justify-center gap-2 self-start rounded-full bg-gradient-to-br from-accent to-accent2 px-7 py-3 text-sm font-semibold text-bg transition-opacity duration-200 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {analyzing ? (
          <LoaderCircle size={17} className="animate-spin" aria-hidden="true" />
        ) : (
          <ScanText size={17} aria-hidden="true" />
        )}
        {analyzing ? 'Analyzing…' : 'Analyze sentiment'}
      </button>

      {verdict ? (
        <div className="glass mt-6 rounded-2xl p-5" aria-live="polite">
          <div className="flex items-center gap-3">
            <span
              className={cn(
                'grid h-10 w-10 place-items-center rounded-full border',
                verdict.label === 'POSITIVE'
                  ? 'border-accent/40 bg-accent/10 text-accent'
                  : 'border-red-400/40 bg-red-400/10 text-red-300',
              )}
              aria-hidden="true"
            >
              {verdict.label === 'POSITIVE' ? <ThumbsUp size={18} /> : <ThumbsDown size={18} />}
            </span>
            <p className="text-base font-semibold text-ink">
              {verdict.label === 'POSITIVE' ? 'Positive sentiment' : 'Negative sentiment'}
            </p>
            <span className="ml-auto font-mono text-xs uppercase tracking-widest text-muted">
              DistilBERT · SST-2
            </span>
          </div>
          <div className="mt-5 space-y-4">
            <ConfidenceBar label="Positive" value={verdict.positive} tone="pos" active={verdict.label === 'POSITIVE'} />
            <ConfidenceBar label="Negative" value={verdict.negative} tone="neg" active={verdict.label === 'NEGATIVE'} />
          </div>
        </div>
      ) : phase === 'ready' ? (
        <p className="mt-6 text-sm text-muted">Results will appear here — try an example chip for an instant run.</p>
      ) : null}
    </div>
  )
}
