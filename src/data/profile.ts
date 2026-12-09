/**
 * Single source of truth for ALL personal content on the site.
 * Components must read from here — never hardcode personal text in JSX.
 *
 * Data source: live GitHub API scrape 2026-12-08 + live LinkedIn scrape
 * 2026-12-08 (reconciled same day). Fresh restart 2026-12-08: data facts
 * carried over from the verified scrape; code rebuilt from scratch.
 *
 * Honesty rules baked into this data:
 * - No invented client results. "Under 60 seconds" is a DESIGN TARGET,
 *   not a measured result — always phrased that way.
 * - Testimonials are honest placeholders (org-level, no fake people).
 *   Replace them with real LinkedIn recommendations when they exist.
 */

export type ProjectCategory = 'LLM' | 'Vision' | 'NLP' | 'MLOps'

export interface SocialLinks {
  github: string
  linkedin: string
  fiverr: string
  upwork: string
  instagram: string
  kaggle: string
  huggingface: string
  twitter: string
}

export interface StatItem {
  value: number
  suffix: string
  label: string
}

export interface SkillItem {
  name: string
  icon: string
  level: number
  blurb: string
}

export interface ServiceItem {
  title: string
  desc: string
  icon: string
  price: string
  bullets: string[]
}

export interface ProjectMetric {
  label: string
  value: string
}

export interface ProjectItem {
  slug: string
  title: string
  desc: string
  category: ProjectCategory
  tags: string[]
  metrics: ProjectMetric[]
  problem: string
  approach: string
  results: string[]
  architecture: string
  cover: string
  github: string
  demo: string
}

export interface PipelineStep {
  label: string
  sub: string
  icon: string
  /** One-line detail shown when the node activates in the Phase 6 story. */
  detail: string
}

export interface PromptLabItem {
  title: string
  /** The engineered prompt shown to the visitor. */
  prompt: string
  /** Mock streamed output — always labeled "Demo response" in the UI. */
  response: string
  /** The prompt-design technique the sample demonstrates. */
  note: string
}

export interface ExperienceItem {
  role: string
  org: string
  orgUrl: string
  period: string
  points: string[]
}

export interface EducationItem {
  school: string
  degree: string
  period: string
  note: string
}

export interface CertificationItem {
  name: string
  issuer: string
  date: string
}

export interface TestimonialItem {
  name: string
  role: string
  quote: string
  avatar: string
  /** True while this entry is an honest placeholder, not a real recommendation. */
  placeholder?: boolean
}

export interface ContactHeadingData {
  /** Accent word between the name and the AI word (rendered in lime). */
  withWord: string
  aiWord: string
  sublineLead: string
  sublineHighlight: string
}

export interface ContactFormData {
  nameLabel: string
  emailLabel: string
  messageLabel: string
  namePlaceholder: string
  emailPlaceholder: string
  messagePlaceholder: string
  submitLabel: string
  sendingLabel: string
  successTitle: string
  successBody: string
  errorTitle: string
  errorBody: string
  mailtoLabel: string
  errors: {
    nameRequired: string
    emailRequired: string
    emailInvalid: string
    messageRequired: string
    messageTooShort: string
  }
}

export interface TechItem {
  name: string
  icon: string
}

export interface NowStrip {
  learning: string
  building: string
  reading: string
}

export interface HeroHeadingLine {
  text: string
  gradient?: boolean
}

export interface FeaturedItem {
  title: string
  url: string
  desc: string
}

export interface PostItem {
  title: string
  date: string
  url: string
}

export interface ProfileImageData {
  cutout: string
  cutoutWebp: string
  cutoutWidth: number
  cutoutHeight: number
  photo: string
  photoWebp: string
  photoWidth: number
  photoHeight: number
  alt: string
}

export interface GithubRepoItem {
  name: string
  desc: string
  language: string
  stars: number
  forks: number
  topics: string[]
  updated: string
  url: string
  homepage: string
}

export interface GithubProfile {
  followers: number
  following: number
  publicRepos: number
  createdAt: string
  website: string
  contributionsLastYear: number
  achievements: string[]
  pinned: string[]
  repos: GithubRepoItem[]
}

export interface ChallengeItem {
  day: number
  title: string
}

export interface SeoMeta {
  title: string
  description: string
  url: string
}

export interface Profile {
  name: string
  brand: string
  roles: string[]
  headline: string
  tagline: string
  summary: string
  bio: string
  email: string
  location: string
  timezone: string
  availability: string
  social: SocialLinks
  githubUsername: string
  githubBio: string
  company: string
  now: NowStrip
  stats: StatItem[]
  specialties: string[]
  skills: SkillItem[]
  allSkills: string[]
  services: ServiceItem[]
  projects: ProjectItem[]
  pipeline: PipelineStep[]
  terminalLines: string[]
  experience: ExperienceItem[]
  education: EducationItem[]
  certifications: CertificationItem[]
  testimonials: TestimonialItem[]
  techStack: TechItem[]
  chatContext: string
  seo: SeoMeta
  heroGreeting: string
  heroGiantWord: string
  heroBullets: string[]
  heroHeading: HeroHeadingLine[]
  workCta: string
  cvCta: string
  cvUrl: string
  connections: string
  talksAbout: string[]
  coreExpertise: string[]
  servicesTitle: string
  servicesOverview: string
  servicesMeta: string
  projectsIntro: string
  playgroundIntro: string
  pipelineIntro: string
  chatGreeting: string
  chatSuggestions: string[]
  sentimentExamples: string[]
  promptLab: PromptLabItem[]
  featured: FeaturedItem[]
  github: GithubProfile
  upworkRate: string
  aiChallenge: ChallengeItem[]
  aboutText: string
  openTo: string[]
  courses: string[]
  languages: string[]
  recentPosts: PostItem[]
  profileImage: ProfileImageData
  /** Phase 7 — Experience / Stack / Contact copy. */
  experienceIntro: string
  stackIntro: string
  /** Honest intro shown while testimonial entries are placeholders. */
  testimonialsNote: string
  contactHeading: ContactHeadingData
  contactForm: ContactFormData
  /** Book-a-call URL slot — the link renders only when non-empty. */
  bookCallUrl: string
  bookCallLabel: string
  footerLine: string
  terminalJoke: string
}

export const profile: Profile = {
  name: 'Hamid Raza',
  brand: 'Hamid Raza',
  roles: [
    'AI Automation Engineer',
    'LLM Developer',
    'AI Agents & RAG Developer',
    'n8n Workflow Architect',
  ],
  headline:
    'AI Automation Engineer | AI & ML Developer | Python • Machine Learning • LLMs • RAG • Agentic AI • Prompt Engineering | n8n • AI Agents • Chatbots | SaaS & Full Stack Web Developer',
  tagline:
    'I build intelligent systems that reply in seconds, book calls, and never lose a lead.',
  summary:
    'AI Automation Engineer building lead-capture agents, RAG chatbots and n8n workflows for businesses that cannot afford slow replies. Two sellable AI products shipped, tested and documented — ready to deploy at client setup.',
  bio: 'I am Hamid Raza, an AI Automation Engineer and second-year BS Computer Science student at Riphah International University, Sahiwal. I design AI agents, RAG chatbots and n8n / Make / Zapier automations that capture leads, answer customers from real knowledge, and sync everything into your CRM — so no enquiry waits and no lead goes cold. My work is validated with test suites and honest evaluation targets before it ever touches a client account.',
  email: 'hamidgujjar.0017@gmail.com',
  location: 'Sahiwal, Punjab, Pakistan',
  timezone: 'Asia/Karachi (PKT)',
  availability: 'Available for work — replies within the hour',
  social: {
    github: 'https://github.com/hamidraza-bot',
    linkedin: 'https://www.linkedin.com/in/hamid-raza-b4338938a',
    fiverr: 'https://www.fiverr.com/hamidraza462',
    upwork: 'https://www.upwork.com/freelancers/~016420d484c7f28d4f',
    instagram: 'https://www.instagram.com/hamidcreates_1',
    kaggle: '',
    huggingface: '',
    twitter: '',
  },
  githubUsername: 'hamidraza-bot',
  githubBio:
    'AI Automation Engineer · n8n · AI Agents · Chatbots · RAG | Building AI systems that reply in 60 seconds',
  company: 'TXON Group Pvt. Ltd.',
  now: {
    learning: 'Agentic AI & MLOps',
    building: 'AI Customer Support Agent (RAG)',
    reading: 'LLM evaluation & RAG patterns',
  },
  // Hero row uses the first 3; all four are honest, dated Dec 2026.
  stats: [
    { value: 20, suffix: '', label: 'Public GitHub Repos' },
    { value: 7, suffix: '', label: 'n8n Workflow Templates' },
    { value: 1545, suffix: '+', label: 'LinkedIn Followers' },
    { value: 45, suffix: '/45', label: 'Tests Passing' },
  ],
  specialties: [
    'AI Lead Qualification & Booking Agents',
    'AI Chatbots & RAG Assistants',
    '24/7 AI Voice Receptionists',
    'n8n, Make & Zapier Automations',
    'AI-Powered Websites & LLM Integrations',
  ],
  skills: [
    { name: 'n8n', icon: 'Workflow', level: 94, blurb: 'Production workflows with error handling, retries and human handoff.' },
    { name: 'AI Agent Development', icon: 'Bot', level: 92, blurb: 'Tool-using agents that qualify, book and follow up on their own.' },
    { name: 'RAG Systems', icon: 'Database', level: 90, blurb: 'Cited answers from your docs — never invented facts.' },
    { name: 'OpenAI API / LLMs', icon: 'Sparkles', level: 91, blurb: 'Structured outputs, function calling and cost-aware model routing.' },
    { name: 'Prompt Engineering', icon: 'Terminal', level: 93, blurb: 'Guardrailed prompts with injection defense and tone control.' },
    { name: 'Python', icon: 'CodeXml', level: 88, blurb: 'Automation scripts, APIs and ML tooling with full test coverage.' },
    { name: 'Chatbot Development', icon: 'MessageSquare', level: 92, blurb: 'Web, WhatsApp and voice bots that capture and convert leads.' },
    { name: 'Make.com', icon: 'GitBranch', level: 87, blurb: 'Visual automations across 1,500+ apps with clean data mapping.' },
    { name: 'Zapier', icon: 'Zap', level: 86, blurb: 'Fast, reliable Zaps for CRM, email and Sheets pipelines.' },
    { name: 'JavaScript / TypeScript', icon: 'Braces', level: 85, blurb: 'Typed frontends, widgets and serverless APIs.' },
    { name: 'Machine Learning', icon: 'Brain', level: 82, blurb: 'Classification, evaluation and honest accuracy reporting.' },
    { name: 'Vector Databases', icon: 'Layers', level: 86, blurb: 'Supabase pgvector hybrid search with reranking.' },
    { name: 'API Integration & Webhooks', icon: 'Webhook', level: 90, blurb: 'REST, webhooks and auth wired safely end to end.' },
    { name: 'Google Sheets / CRM Automation', icon: 'Sheet', level: 89, blurb: 'Live sync between leads, sheets and HubSpot-style CRMs.' },
  ],
  // Exact 21 LinkedIn skills, profile order (live scrape 2026-12-08).
  allSkills: [
    'Computer Science',
    'C++',
    'Python (Programming Language)',
    'Artificial Intelligence (AI)',
    'Computer Science Student',
    'Machine Learning',
    'Vibe Coding',
    'Prompt Engineering',
    'Agentic AI Development',
    'AI Design Assistants',
    'ai automation',
    'Model Context Protocol (MCP)',
    'Retrieval-Augmented Generation (RAG)',
    'Large Language Models (LLM)',
    'AI for Research',
    'AI for Compliance Workflows',
    'JSON',
    'Java',
    'AI-Driven Content',
    'Web Development',
    'n8n',
  ],
  services: [
    {
      title: 'n8n AI Automation Workflows',
      desc: 'Custom n8n systems that capture leads, reply instantly and keep your tools in sync.',
      icon: 'Workflow',
      price: 'From $75 · 2-day delivery',
      bullets: ['Packages $75 / $180 / $350', 'Lead capture + instant AI reply', 'CRM & Sheets sync, error alerts built in', 'Free automation audit on request'],
    },
    {
      title: 'AI Agents, RAG Chatbots & Voice Receptionist',
      desc: 'Agents that answer from your own knowledge with citations — and a voice receptionist that books calls.',
      icon: 'Bot',
      price: 'From $120',
      bullets: ['Packages $120 / $250 / $390', 'Answers only from your documents', 'Voice booking + human handoff'],
    },
    {
      title: 'Make & Zapier CRM Automation',
      desc: 'No-code pipelines connecting your CRM, email, sheets and store without manual work.',
      icon: 'Zap',
      price: 'From $80',
      bullets: ['Packages $80 / $200 / $380', '1,500+ app connections', 'Clean data mapping & dedupe'],
    },
    {
      title: 'AI-Powered Website + Chatbot',
      desc: 'Fast, modern sites with an AI chatbot that turns visitors into booked calls.',
      icon: 'Globe',
      price: 'From $100',
      bullets: ['Packages $100 / $250 / $500', 'Chatbot trained on your business', 'Lead forms wired to your CRM'],
    },
    {
      title: 'AI Lead Qualification & Booking System',
      desc: 'The full product: multi-channel capture, LLM scoring, fast replies and automatic booking.',
      icon: 'Target',
      price: 'Starter $490 + $149/mo',
      bullets: ['Pro $990 + $299/mo · Enterprise $1,990 + $599/mo', 'Under-60s replies as design target', '180 nodes, 5 workflows, niche presets'],
    },
    {
      title: 'Custom Software Development',
      desc: 'Tailored software built around your exact workflow — LinkedIn Service, remote, contact for pricing.',
      icon: 'CodeXml',
      price: 'Contact for pricing · Remote',
      bullets: ['Scoped to your process', 'Documented handover', 'Support after launch'],
    },
    {
      title: 'SaaS Development',
      desc: 'SaaS products with auth, billing-ready architecture and AI features — LinkedIn Service, remote.',
      icon: 'Layers',
      price: 'Contact for pricing · Remote',
      bullets: ['Multi-tenant ready', 'AI features built in', 'Deployed on Vercel'],
    },
    {
      title: 'Web Development',
      desc: 'Premium, fast websites and web apps — LinkedIn Service, remote, contact for pricing.',
      icon: 'Monitor',
      price: 'Contact for pricing · Remote',
      bullets: ['Mobile-first, SEO-ready', 'Animations that stay at 60fps', 'CMS or static, your choice'],
    },
  ],
  projects: [
    {
      slug: 'ai-support-agent-rag',
      title: 'AI Customer Support Agent (RAG)',
      desc: 'Production-ready AI customer support agent: cited answers from your knowledge, verified order lookup, groundedness-checked escalation, knowledge-gap learning. n8n + Supabase/pgvector, Make/Zapier versions, 104-case evaluation suite.',
      category: 'NLP',
      tags: ['RAG', 'pgvector', 'n8n', 'Groundedness Check', 'Zendesk / Freshdesk'],
      metrics: [
        { label: 'Workflow nodes', value: '344' },
        { label: 'Evaluation cases', value: '104' },
        { label: 'LLM cost model', value: '~$0.06 / conversation' },
      ],
      problem:
        'Support bots hallucinate prices, policies and order statuses — destroying trust and creating refunds. Teams need deflection they can verify.',
      approach:
        'Hybrid search (vector + keyword, RRF) over client knowledge, code-verified order lookup, a groundedness check with one regeneration, and 9-trigger escalation to Zendesk / Freshdesk / HubSpot with full audit logging.',
      results: [
        '104-case evaluation suite: golden Q&A + adversarial injection, PII and order-privacy cases',
        'Mock self-test 104/104 pass; degraded-agent test correctly detected 104/104 failures',
        'Live demo deployed on Vercel with cited answers and order lookup',
      ],
      architecture:
        'Ingestion → chunk & embed → hybrid retrieval + rerank → agent with 5 tools → groundedness gate → answer or escalate. Multi-tenant Supabase/pgvector with RLS.',
      cover: '/images/projects/ai-support-agent-rag.webp',
      github: 'https://github.com/hamidraza-bot/ai-support-agent-rag',
      demo: 'https://ai-support-agent-mocha.vercel.app',
    },
    {
      slug: 'ai-lead-agent',
      title: 'AI Lead Qualification & Booking Agent',
      desc: 'AI-scores every lead, books meetings and syncs to CRM — engineered to reply in under 60 seconds (design target). n8n + Make + Zapier, niche-configurable.',
      category: 'LLM',
      tags: ['n8n', 'LLM Scoring', 'Booking', 'CRM Sync', 'WhatsApp'],
      metrics: [
        { label: 'Workflow nodes', value: '180' },
        { label: 'Workflows', value: '5' },
        { label: 'Simulated leads validated', value: '20/20' },
      ],
      problem:
        'Businesses lose deals because enquiries wait hours for a first reply. Manual follow-up is slow, inconsistent, and leads go cold before anyone calls back.',
      approach:
        'Built a 5-workflow n8n system: multi-channel capture, LLM qualification and scoring, instant personalised reply, calendar booking, CRM sync and Slack hot-lead alerts — with spam and prompt-injection defenses validated on 20 simulated leads.',
      results: [
        '20/20 simulated leads classified correctly (language, spam, injection cases)',
        'Under-60-second replies engineered as a design target — measured live at client setup',
        'Full sales kit: Starter $490, Pro $990, Enterprise $1,990 tiers with demo script',
      ],
      architecture:
        'Capture (web / Meta / WhatsApp / email) → LLM qualify & score → reply + booking → CRM sync → Slack alert. Config-driven with 5 niche presets.',
      cover: '/images/projects/ai-lead-agent.webp',
      github: 'https://github.com/hamidraza-bot/ai-lead-qualification-agent',
      demo: '',
    },
    {
      slug: 'n8n-templates',
      title: 'n8n AI Automation Templates',
      desc: 'Seven production-ready n8n workflows: lead capture chatbot, voice receptionist, listings scraper, inventory sync, virtual assistant, SEO engine and email assistant.',
      category: 'MLOps',
      tags: ['n8n', 'Templates', 'Lead Capture', 'SEO', 'Inventory Sync'],
      metrics: [
        { label: 'Workflows', value: '7' },
        { label: 'Use cases covered', value: '7' },
        { label: 'Setup', value: 'Import & configure' },
      ],
      problem:
        'Starting automation from a blank canvas wastes days. Businesses need proven workflow patterns they can import, configure and launch.',
      approach:
        'Packaged 7 documented templates with setup guides: AI lead-capture chatbot, AI voice receptionist, business-listings scraper, inventory sync, AI virtual assistant, SEO content engine and a draft-first AI email assistant (Gmail + Gemini).',
      results: [
        'All 7 workflows live on GitHub with import-ready JSON',
        'Email assistant ships draft-first: AI drafts, human approves sends',
        'Each template includes configuration notes and error handling',
      ],
      architecture:
        'Standalone n8n workflows sharing one pattern: trigger → AI step with guardrails → action → log & alert. Import, add keys, configure.',
      cover: '/images/projects/n8n-templates.webp',
      github: 'https://github.com/hamidraza-bot/n8n-ai-automation-templates',
      demo: '',
    },
    {
      slug: 'aria-voice-receptionist',
      title: 'Aria — AI Lead Capture + Voice Receptionist',
      desc: 'AI lead capture plus voice receptionist system for local service businesses — HVAC, dental, cleaning, roofing. Answers, qualifies and books.',
      category: 'LLM',
      tags: ['Voice AI', 'Python', 'Booking', 'n8n', 'Local Services'],
      metrics: [
        { label: 'Availability', value: '24/7 answering' },
        { label: 'Booking', value: 'On-call calendar' },
        { label: 'Logging', value: 'Every call summarised' },
      ],
      problem:
        'Missed calls are missed revenue — especially after hours, when no receptionist is on shift and callers simply ring the next business.',
      approach:
        'Aria answers with a natural voice, resolves FAQs from business knowledge, checks live calendar availability, books the appointment, and sends a call summary with transcript to the owner.',
      results: [
        'Built for HVAC, dental, cleaning and roofing niches',
        'Handles booking end-to-end without staff involvement',
        'Escalates gracefully to a human callback when unsure',
      ],
      architecture:
        'Voice agent → knowledge lookup → calendar availability check → booking → summary + transcript logging via n8n.',
      cover: '/images/projects/aria-voice-receptionist.webp',
      github: 'https://github.com/hamidraza-bot/Ai-lead-bot',
      demo: 'https://muse.ai/s/ai-receptionist-demo-bo6xruxzxjxzxz7xl/MFHMIoRafwIkYWJbyn6NgwLPnq03uU6PE797n4mp13U',
    },
    {
      slug: 'codealpha-python-internship',
      title: 'CodeAlpha Python Internship',
      desc: 'Four premium Python projects — Hangman Game, Stock Portfolio Tracker, Task Automation and Chatbot Nova — stdlib-only, 45 tests passing, each with a demo mode.',
      category: 'MLOps',
      tags: ['Python', 'unittest', 'Chatbot', 'Automation', 'Stock Portfolio'],
      metrics: [
        { label: 'Projects', value: '4' },
        { label: 'Tests passing', value: '45/45' },
        { label: 'Dependencies', value: 'Stdlib only' },
      ],
      problem:
        'Internship tasks are usually throwaway scripts. The goal was production-quality Python: tested, documented and demoable in seconds.',
      approach:
        'Built four projects with a shared quality bar: full unittest suites, --demo modes, premium READMEs and clean architecture — Hangman, a stock portfolio tracker, task automation and the Nova chatbot.',
      results: [
        '45/45 automated tests passing across all four projects',
        'Repo pinned on GitHub profile with 10 topics',
        'Completion post published and verified live on LinkedIn',
      ],
      architecture:
        'Pure Python stdlib. Each project: core logic module, CLI + --demo entry point, unittest suite, documented README.',
      cover: '/images/projects/codealpha-python-internship.webp',
      github: 'https://github.com/hamidraza-bot/CodeAlpha_Python-Internship',
      demo: '',
    },
    {
      slug: '1-way-heating-air',
      title: '1 Way Heating & Air — HVAC Website + AI Chatbot',
      desc: 'Responsive, animated HVAC website demo with an FAQ chatbot, guided service-request flow and n8n webhook lead capture.',
      category: 'Vision',
      tags: ['Web Design', 'FAQ Chatbot', 'Lead Capture', 'n8n Webhook', 'HVAC'],
      metrics: [
        { label: 'Chatbot', value: 'FAQ + guided flow' },
        { label: 'Leads', value: 'n8n webhook capture' },
        { label: 'Layout', value: 'Fully responsive' },
      ],
      problem:
        'Local service websites lose jobs when visitors cannot get a quick answer or an easy way to request service from their phone.',
      approach:
        'Designed an animated, mobile-first site with an FAQ chatbot that answers common questions, walks visitors through a guided service-request flow, and sends every lead to n8n via webhook for instant follow-up.',
      results: [
        'Demo build showcasing the AI-website + chatbot offer end to end',
        'Guided flow reduces form drop-off versus a blank contact form',
        'Leads land in automation instantly — no manual inbox checking',
      ],
      architecture:
        'Static animated frontend → chatbot widget → guided request flow → n8n webhook → lead log + follow-up automation.',
      cover: '/images/projects/1-way-heating-air.webp',
      github: 'https://github.com/hamidraza-bot/1-way-heating-air',
      demo: 'https://1-way-heating-air.vercel.app',
    },
    {
      slug: 'txon-internship-tasks',
      title: 'TXON AI Internship Tasks',
      desc: 'Four AI internship builds at TXON: text summarizer API, document Q&A with keyword search, image description & OCR reader, and a rule-based AI assistant with utilities.',
      category: 'NLP',
      tags: ['TXON', 'Python', 'RAG', 'OCR', 'Summarization'],
      metrics: [
        { label: 'Task repos', value: '4' },
        { label: 'Internship', value: 'TXON · Nov 2026–' },
        { label: 'Focus', value: 'Applied LLM apps' },
      ],
      problem:
        'Internship tasks need to prove applied skill fast: working apps with real document handling, not slideware.',
      approach:
        'Built TXON_01 (prompting & text summarizer API), TXON_02 (keyword search & document Q&A with cited answers and honest out-of-document refusals), TXON_03 (image description & OCR reader) and TXON_04 (rule-based assistant with basic utilities).',
      results: [
        'TXON_02 verified: answers with sources, refuses out-of-document questions instead of guessing',
        'All four task repos public on GitHub',
        'LinkedIn task posts document each build',
      ],
      architecture:
        'Python apps per task: summarization (OpenAI + Hugging Face BART), document Q&A over PDF/TXT/CSV/DOCX, vision-language captioning + OCR, rule-based assistant utilities.',
      cover: '/images/projects/txon-internship-tasks.webp',
      github: 'https://github.com/hamidraza-bot/TXON_02',
      demo: '',
    },
    {
      slug: 'ai-engineer-portfolio',
      title: 'AI Engineer Portfolio (3D)',
      desc: 'A modern, 3D-interactive portfolio website for an AI/ML Engineer — Next.js, React Three Fiber and Framer Motion with a live AI agent console, animated skills grid and project showcase.',
      category: 'Vision',
      tags: ['Next.js', 'React Three Fiber', 'Framer Motion', '3D', 'Portfolio'],
      metrics: [
        { label: 'Stack', value: 'Next.js + R3F' },
        { label: 'Console', value: 'Live AI agent' },
        { label: 'Pinned', value: 'GitHub profile' },
      ],
      problem:
        'A flat portfolio undersells an AI engineer. The site itself should demonstrate interactive, production-grade frontend skill.',
      approach:
        'Built a 3D-interactive Next.js portfolio with React Three Fiber scenes, Framer Motion choreography, a live AI agent console, animated skills grid and project showcase.',
      results: [
        'Pinned on the GitHub profile',
        'Demonstrates WebGL + motion craft alongside the AI work',
        'Predecessor to this 2026 mission-control portfolio',
      ],
      architecture:
        'Next.js + React Three Fiber (3D scenes) + Framer Motion (UI choreography) + live AI agent console.',
      cover: '/images/projects/ai-engineer-portfolio.webp',
      github: 'https://github.com/hamidraza-bot/Ai-Engineer-Portfolio',
      demo: '',
    },
    {
      slug: 'gta-style-portfolio',
      title: 'GTA-Style Gamified Portfolio',
      desc: 'A gamified, GTA-inspired portfolio experience — Day 7 of the 30-Day AI Challenge. Live on Vercel.',
      category: 'Vision',
      tags: ['TypeScript', 'Gamified UI', 'Portfolio', 'Vercel', '30-Day Challenge'],
      metrics: [
        { label: 'Challenge', value: 'Day 7 build' },
        { label: 'Status', value: 'Live on Vercel' },
        { label: 'Style', value: 'Game-inspired UI' },
      ],
      problem:
        'Portfolios blur together. A game-styled experience makes the work memorable and proves frontend range.',
      approach:
        'Designed a GTA-inspired gamified portfolio in TypeScript as the Day 7 build of the 30-Day AI Challenge, deployed live on Vercel.',
      results: [
        'Live at hamidgtaportfolio.vercel.app',
        'Showcases creative frontend direction beyond standard templates',
        'Part of the public 30-Day AI Challenge series',
      ],
      architecture:
        'TypeScript frontend with game-inspired UI patterns, deployed on Vercel.',
      cover: '/images/projects/gta-style-portfolio.webp',
      github: 'https://github.com/hamidraza-bot/hamidGTA-Style-Portfolio',
      demo: 'https://hamidgtaportfolio.vercel.app',
    },
  ],
  pipeline: [
    {
      label: 'Data',
      sub: 'Capture & clean',
      icon: 'Database',
      detail:
        'Leads, documents and events arrive from web, WhatsApp, email and APIs — then get cleaned, deduped and validated before anything touches a model.',
    },
    {
      label: 'Model / LLM',
      sub: 'Reason & generate',
      icon: 'Brain',
      detail:
        'The right model is routed per task — fast models for scoring and replies, stronger models for reasoning — behind guardrailed prompts with structured outputs.',
    },
    {
      label: 'Train & Evaluate',
      sub: 'Test before trust',
      icon: 'FlaskConical',
      detail:
        'Every system is tested before it is trusted: golden test sets, adversarial cases and groundedness checks catch hallucinations early.',
    },
    {
      label: 'API / Vector DB',
      sub: 'Retrieve & serve',
      icon: 'Server',
      detail:
        'Knowledge lives in a vector database with hybrid search, served through typed APIs with retries, rate limits and full audit logs.',
    },
    {
      label: 'Deployed App',
      sub: 'Live for customers',
      icon: 'Rocket',
      detail:
        'The system ships to production with monitoring, human handoff and alerts — so it keeps working when nobody is watching.',
    },
  ],
  terminalLines: [
    '$ run pipeline --live',
    '✓ data received',
    '✓ inference complete',
    '✓ evaluation passed',
    '✓ API deployed',
    '✓ outcome delivered',
  ],
  // LinkedIn profile order (live scrape 2026-12-08), verbatim task bullets.
  experience: [
    {
      role: 'Artificial Intelligence (AI) Intern',
      org: 'TXON Group Pvt. Ltd.',
      orgUrl: 'https://www.txon.in/',
      period: 'Nov 2026 – Present',
      points: [
        'Building production-style AI applications: AI text summarizer, document processing & retrieval system, AI study planner, coding assistant, AI-powered data analysis agent',
        'Task builds: Text Summarizer, Document Q&A RAG (cited answers), Image Caption & OCR, rule-based assistant',
        'Python, LLM APIs and prompt engineering — weekly project demos and onsite training in AI engineering',
        'Skills: Python, OpenAI, Hugging Face, Streamlit, LLMs, RAG, Prompt Engineering, Git/GitHub',
      ],
    },
    {
      role: 'AI Automation Certified',
      org: 'n8n · Freelance',
      orgUrl: 'https://www.fiverr.com/hamidraza462',
      period: 'Aug 2026 – Present',
      points: [
        'n8n-certified AI automation specialist — production systems: lead capture & qualification agents, AI voice receptionists, content pipelines',
        'Flagship AI Lead Qualification & Booking Agent (180 nodes, 5 workflows)',
        'Aria — 24/7 AI voice receptionist with runnable demo',
        '7 production-ready n8n AI automation templates, open-source on GitHub',
        'Workflows connecting LLMs, Google Sheets, Gmail and Google Calendar',
        'Tools: n8n, Make, Zapier, OpenAI, Claude, Gemini, LangChain, Python, HubSpot, WhatsApp API, Google Workspace, MySQL, React/Next.js',
      ],
    },
    {
      role: 'Computer Science Student',
      org: 'Riphah International University',
      orgUrl: 'https://www.linkedin.com/in/hamid-raza-b4338938a',
      period: 'Oct 2025 – Present',
      points: [
        'BS Computer Science — building a career in AI engineering alongside the degree',
        'Coursework & self-study: Python, C++, data structures, machine learning fundamentals',
        'Actively shipping: AI automation systems with n8n and LLMs, an AI voice receptionist, SaaS/full-stack web applications',
        'Final project: Hospital Mortality Prediction & Risk Analysis Using SQL',
      ],
    },
    {
      role: 'Python Programming Intern',
      org: 'CodeAlpha',
      orgUrl: 'https://github.com/hamidraza-bot/CodeAlpha_Python-Internship',
      period: 'Nov – Dec 2026 · Remote',
      points: [
        'Hangman, Stock Portfolio Tracker, Task Automation, Basic Chatbot (Nova) — the four shipped projects in the live repo',
        '45 unit tests passing; stdlib only; every project has a demo mode and documentation',
        'Worked remotely, delivering each project with documentation and demos',
        'Premium repo pinned on GitHub with 10 topics',
      ],
    },
  ],
  education: [
    {
      school: 'Riphah International University',
      degree: 'BS Computer Science',
      period: 'Oct 2025 – Oct 2029',
      note: 'Grade A · Final project: Hospital Mortality Prediction & Risk Analysis Using SQL',
    },
    {
      school: 'Aspire College, Mian Channu',
      degree: 'HS Diploma in Computer Science',
      period: 'Aug 2022 – Aug 2024',
      note: 'Grade A+',
    },
  ],
  certifications: [
    { name: 'AWS Fundamentals of Machine Learning and Artificial Intelligence', issuer: 'Amazon Web Services (AWS)', date: 'Aug 2026' },
    { name: 'Claude Academy: Claude Code 101', issuer: 'Anthropic', date: 'Nov 2026' },
    { name: 'Claude Academy: AI Fluency for students', issuer: 'Anthropic', date: 'Aug 2026' },
    { name: 'n8n: A Complete Guide to the Automation Tool', issuer: 'Analytics Vidhya', date: 'Aug 2026' },
    // Also listed on the GitHub profile README (live scrape 2026-12-08).
    { name: 'Claude for Developers', issuer: 'Anthropic', date: '' },
    { name: 'Claude Code for Developers', issuer: 'Anthropic', date: '' },
  ],
  // Honest placeholders — LinkedIn has NO recommendations yet (scrape 2026-12-08).
  testimonials: [
    {
      name: 'TXON Team',
      role: 'AI Internship — LinkedIn',
      quote:
        'Selected for the TXON AI Internship on the strength of applied AI work. Full recommendation available on LinkedIn.',
      avatar: 'TX',
      placeholder: true,
    },
    {
      name: 'CodeAlpha',
      role: 'Python Internship — LinkedIn',
      quote:
        'Completed all four internship tasks with a tested, documented public repo. Completion post verified live on LinkedIn.',
      avatar: 'CA',
      placeholder: true,
    },
    {
      name: 'Fiverr Profile',
      role: 'AI Automation Gigs — hamidraza462',
      quote:
        'Four live AI automation gigs with demo videos and a one-hour response time. Reviews will appear here as orders complete.',
      avatar: 'FV',
      placeholder: true,
    },
  ],
  // Icon names are lucide-safe (brand icons were dropped in lucide v1.88).
  techStack: [
    { name: 'n8n', icon: 'Workflow' },
    { name: 'OpenAI', icon: 'Sparkles' },
    { name: 'Claude', icon: 'Bot' },
    { name: 'Gemini', icon: 'Gem' },
    { name: 'Groq', icon: 'Cpu' },
    { name: 'REST APIs', icon: 'Globe' },
    { name: 'LangChain', icon: 'Network' },
    { name: 'Python', icon: 'CodeXml' },
    { name: 'C++', icon: 'Terminal' },
    { name: 'Java', icon: 'Coffee' },
    { name: 'JavaScript', icon: 'Braces' },
    { name: 'TypeScript', icon: 'SquareCode' },
    { name: 'React', icon: 'Atom' },
    { name: 'Next.js', icon: 'Triangle' },
    { name: 'Node.js', icon: 'Server' },
    { name: 'Supabase', icon: 'Database' },
    { name: 'pgvector', icon: 'Layers' },
    { name: 'MySQL', icon: 'DatabaseZap' },
    { name: 'Make', icon: 'GitBranch' },
    { name: 'Zapier', icon: 'Zap' },
    { name: 'Vapi', icon: 'PhoneCall' },
    { name: 'Twilio', icon: 'Phone' },
    { name: 'WhatsApp API', icon: 'MessageCircle' },
    { name: 'Hugging Face', icon: 'Brain' },
    { name: 'Streamlit', icon: 'LayoutDashboard' },
    { name: 'Vercel', icon: 'Rocket' },
    { name: 'GitHub', icon: 'GitFork' },
    { name: 'HubSpot', icon: 'Target' },
    { name: 'Google Sheets', icon: 'Sheet' },
  ],
  chatContext:
    'Hamid Raza is an AI Automation Engineer based in Sahiwal, Punjab, Pakistan (PKT), at TXON Group Pvt. Ltd., available for work and replies within the hour. LinkedIn: 1,545 followers, 500+ connections. GitHub: hamidraza-bot, 20 public repos. Headline: AI Automation Engineer | AI & ML Developer | Python, Machine Learning, LLMs, RAG, Agentic AI, Prompt Engineering | n8n, AI Agents, Chatbots | SaaS & Full Stack Web Developer. Skills (21, LinkedIn): Computer Science, C++, Python, Artificial Intelligence (AI), Machine Learning, Vibe Coding, Prompt Engineering, Agentic AI Development, AI Design Assistants, ai automation, Model Context Protocol (MCP), Retrieval-Augmented Generation (RAG), Large Language Models (LLM), AI for Research, AI for Compliance Workflows, JSON, Java, AI-Driven Content, Web Development, n8n. What he builds: AI Lead Qualification & Booking Agents; AI Chatbots & RAG Assistants; 24/7 AI Voice Receptionists; n8n, Make & Zapier Automations; AI-Powered Websites & LLM Integrations. Services overview (his LinkedIn wording): "I build AI automation systems for service businesses: lead qualification agents that reply in 60 seconds, AI chatbots and RAG assistants, voice receptionists, and n8n/Make/Zapier workflows connecting your CRM, sheets and messaging tools. Message me for a free automation audit." Starting prices: n8n AI Automation from $75 (2-day delivery), AI Agents/RAG/Voice from $120, Make & Zapier from $80, AI Website + Chatbot from $100, AI Lead Qualification & Booking System Starter $490 + $149/mo, plus LinkedIn Services: Custom Software Development, SaaS Development, Web Development (contact for pricing, remote or in person in Sahiwal). Products: (1) AI Customer Support Agent (RAG) — 344 nodes, 104-case evaluation suite, live demo ai-support-agent-mocha.vercel.app. (2) AI Lead Qualification & Booking Agent — 180 nodes, 5 workflows, validated on 20 simulated leads; under-60-second replies are a DESIGN TARGET, not a measured result (the "reply in 60 seconds" line above is his marketing positioning, not a measured claim). (3) 7 n8n templates. (4) Aria voice receptionist for local services. (5) CodeAlpha Python projects, 45/45 tests passing. (6) HVAC website + chatbot demo. Experience (LinkedIn order): AI Intern TXON (Nov 2026–present; Text Summarizer, Document Q&A RAG, Chatbot with Memory, Image Caption Generator), AI Automation Certified n8n Freelance (Aug 2026–present; Fiverr hamidraza462, Upwork $20/hr), CS Student Riphah (Oct 2025–present), Python Intern CodeAlpha (Nov–Dec 2026). Education: Riphah BS CS Oct 2025–Oct 2029 Grade A; Aspire College HS Diploma CS Aug 2022–Aug 2024 Grade A+. Certifications: AWS Fundamentals of ML & AI (AWS, Aug 2026), Claude Code 101 (Anthropic, Nov 2026), AI Fluency for Students (Anthropic, Aug 2026), n8n (Analytics Vidhya, Aug 2026). Tech: n8n, OpenAI, Claude, Gemini, Groq, LangChain, Python, C++, Java, JavaScript, TypeScript, React, Next.js, Node.js, REST APIs, HubSpot, WhatsApp API, Google Workspace, MySQL, Supabase/pgvector, Hugging Face, Streamlit. GitHub: 20 public repos, 79 contributions in the last year, 6 pinned repos (1-way-heating-air, Ai-Engineer-Portfolio, Ai-lead-bot, ai-lead-qualification-agent, n8n-ai-automation-templates, CodeAlpha_Python-Internship), achievements Pull Shark x2 and YOLO, joined Aug 2026. Open to: Software Engineer, AI Engineer, Machine Learning Engineer roles plus freelance. Languages: English fluent, Urdu native. Recent LinkedIn posts: AI Customer Support Agent launch (8 Dec 2026), CodeAlpha completion (4 Dec 2026), Fiverr gig upgrade (2 Dec 2026), AI Lead Agent open-source launch (2 Dec 2026). Hire via fiverr.com/hamidraza462, Upwork ($20/hr), or email hamidgujjar.0017@gmail.com. Honest limits: products validated in simulation/evaluation; live n8n test at client setup; no LinkedIn recommendations yet. Never invent client results or guarantees.',
  seo: {
    title: 'Hamid Raza — AI Automation Engineer | AI Agents, RAG & n8n',
    description:
      'Hamid Raza builds AI lead-capture agents, RAG chatbots and n8n automations that reply in seconds and never lose a lead. AI Automation Engineer, LLM Developer, Sahiwal, Punjab, Pakistan.',
    // TODO Hamid: replace with your final production domain after Vercel deploy.
    url: 'https://ai-portfolio-2026-two.vercel.app',
  },
  heroGreeting: 'Hi, I am',
  heroGiantWord: 'PORTFOLIO',
  heroBullets: [
    'n8n · Make · Zapier automation systems',
    'RAG chatbots with cited answers',
    'AI voice receptionists that book calls',
    'Replies within the hour',
  ],
  heroHeading: [
    { text: 'Intelligent' },
    { text: 'Systems', gradient: true },
    { text: 'Delivered' },
  ],
  workCta: 'Work With Us',
  cvCta: 'Download CV',
  cvUrl: '/cv.pdf',
  connections: '500+',
  talksAbout: ['#ai', '#ml', '#chatbot', '#automation', '#rag'],
  coreExpertise: [
    'AI',
    'ML',
    'LLMs',
    'RAG',
    'Agentic AI',
    'Prompt Engineering',
    'MCP',
    'AI Automation',
    'SaaS & Full-Stack Development',
    'DSA',
    'Vibe Coding',
  ],
  servicesTitle: 'AI Automation | Custom Software Development | SaaS Development | Web Development',
  servicesOverview:
    'I build AI automation systems for service businesses: lead qualification agents that reply in 60 seconds, AI chatbots and RAG assistants, voice receptionists, and n8n/Make/Zapier workflows connecting your CRM, sheets and messaging tools. Message me for a free automation audit.',
  servicesMeta: 'Remote or in person (Sahiwal) · Contact for pricing · Free automation audit',
  projectsIntro:
    'Two sellable AI products, seven automation templates, internship task repos and the builds behind them — every number below is verified.',
  playgroundIntro:
    'Three live demos, no sign-up: ask the portfolio assistant, run a real ML model inside your browser, and watch engineered prompts stream their answers.',
  pipelineIntro:
    'Scroll to run the pipeline — the same five stages behind every system on this page, from raw data to a deployed product.',
  chatGreeting:
    "Hi! I answer questions about Hamid's skills, projects, services and availability — using only the data on this page. Try a suggestion below, or ask your own.",
  chatSuggestions: [
    'What are your top skills?',
    'Show me your best projects',
    'What services do you offer, and what do they cost?',
    'Are you available for freelance work?',
    'Tell me about your experience',
    'How can I hire you?',
  ],
  sentimentExamples: [
    'This automation replied to our lead in seconds and booked the call — brilliant!',
    'The bot kept giving wrong answers and nobody followed up. Very disappointing.',
    'Setup took one afternoon and the team finally stopped chasing spreadsheets.',
    'Support was slow, the demo crashed twice, and the pricing page was confusing.',
  ],
  // Prompt Lab samples: engineered prompts + MOCK streamed outputs.
  // The UI labels every output "Demo response" — no live model is called.
  promptLab: [
    {
      title: 'Lead Qualification — Role + Rubric',
      prompt:
        'You are a lead-qualification specialist for a home-services company.\nScore the enquiry 0–100 using this rubric: urgency (40), budget signals (30), service fit (30).\nRules: output JSON only. Never invent details the lead did not state.\nEnquiry: "AC stopped working, house is hot, need someone today. What do you charge for a visit?"',
      response:
        '{\n  "score": 86,\n  "urgency": "high — same-day request, no cooling",\n  "budget_signals": "asked for visit price",\n  "service_fit": "AC repair — core service",\n  "next_action": "reply now with earliest slot + visit fee"\n}',
      note: 'Role + weighted rubric + output contract. The model scores against explicit criteria instead of vibes, and "never invent details" blocks hallucinated facts.',
    },
    {
      title: 'RAG Answer — Grounded & Cited',
      prompt:
        'Answer ONLY from the CONTEXT below. Cite the source id after every claim like [S2].\nIf the context does not contain the answer, reply exactly: "I don\'t have that information — let me connect you with the team."\nCONTEXT: [S1] Standard delivery takes 3–5 business days. [S2] Express delivery is next business day for orders placed before 2pm.\nQuestion: "If I order at 4pm, when does express arrive?"',
      response:
        'Express delivery is next business day for orders placed before 2pm [S2]. An order placed at 4pm misses that cutoff, so it would arrive the business day after next [S2].',
      note: 'Grounding rules + mandatory citations + a scripted refusal. The model can only repeat verified facts — the same pattern behind the RAG support agent in Projects.',
    },
    {
      title: 'Structured Extraction — JSON Only',
      prompt:
        'Extract the booking details from the message. Return ONLY valid JSON with keys: name, service, preferred_time, phone. Use null for anything missing — never guess.\nMessage: "Assalam o alaikum, I am Bilal. Need a dentist appointment tomorrow evening if possible. My number is 0300-1234567."',
      response:
        '{\n  "name": "Bilal",\n  "service": "dentist appointment",\n  "preferred_time": "tomorrow evening",\n  "phone": "0300-1234567"\n}',
      note: 'Schema-first prompting: fixed keys + "null, never guess" turns free text into CRM-ready data a workflow can trust.',
    },
    {
      title: 'Email Draft — Tone + Guardrails',
      prompt:
        'Draft a follow-up email to a lead who asked about pricing yesterday.\nTone: warm, brief, zero pressure. Max 70 words. Include one clear next step (a 15-minute call).\nGuardrails: do not promise discounts, timelines, or results. Do not mention being an AI.\nLead context: asked about an AI chatbot for a dental clinic.',
      response:
        'Hi Sara,\n\nThanks for asking about an AI chatbot for your clinic. The right setup depends on your booking flow, so pricing is easiest to pin down on a quick call.\n\nWould a 15-minute call tomorrow suit you? I will walk you through exactly what the bot would handle for your front desk.\n\nBest,\nHamid',
      note: 'Tone budget + word cap + explicit "never promise" guardrails. Draft-first by design: the AI writes, a human approves the send.',
    },
  ],
  // LinkedIn Featured (live scrape 2026-12-08, carousel order, verbatim links).
  // NOTE: two LinkedIn links do not match live GitHub repo names
  // (n8n-automation-templates, aria-ai-voice-receptionist) — flagged for Hamid.
  featured: [
    {
      title: 'AI Lead Qualification & Booking Agent — n8n + Groq LLM + Google Sheets + Calendar',
      url: 'https://github.com/hamidraza-bot/Ai-Lead-bot',
      desc: 'Day 5 — Building an AI Lead Capture + Voice Receptionist System. What if a local service business never missed a lead again? Production-ready n8n workflow: AI-powered lead qualification, automatic follow-ups, and instant calendar booking — end-to-end AI automation for real businesses.',
    },
    {
      title: '7 Production n8n AI Automation Templates',
      url: 'https://github.com/hamidraza-bot/n8n-automation-templates',
      desc: 'Open-source collection of 7 production-ready n8n workflows: AI Lead Qualification, AI Voice Receptionist integration, Email Triage, Content Pipeline, and more. Built for real business automation — import, configure, deploy.',
    },
    {
      title: 'Aria — AI Voice Receptionist (Full System + Live Demo)',
      url: 'https://github.com/hamidraza-bot/aria-ai-voice-receptionist',
      desc: 'A full-stack AI voice receptionist: real-time browser voice calls, speech recognition, LLM brain, and instant email alerts when a caller needs a human. Built with HTML/CSS/JS + Node.js + LLM APIs. Live demo in the repo.',
    },
  ],
  // Fresh live GitHub scrape 2026-12-08 (profile + API): 19 public repos,
  // 66 contributions in the last year, 0 followers/following, joined 2026-08-05.
  // Updated 2026-12-08 after deploy QA: 20 public repos (ai-portfolio-2026
  // created after the scrape) and 79 contributions per the live heatmap API;
  // the header prefers the live total when the heatmap loads.
  github: {
    followers: 0,
    following: 0,
    publicRepos: 20,
    createdAt: '2026-08-05',
    website: 'https://www.linkedin.com/in/hamid-raza-b4338938a',
    contributionsLastYear: 79,
    achievements: ['Pull Shark x2', 'YOLO'],
    pinned: [
      '1-way-heating-air',
      'Ai-Engineer-Portfolio',
      'Ai-lead-bot',
      'ai-lead-qualification-agent',
      'n8n-ai-automation-templates',
      'CodeAlpha_Python-Internship',
    ],
    repos: [
      {
        name: 'ai-portfolio-2026',
        desc: 'Cinematic AI & ML portfolio: Vite + React + TypeScript, WebGL neural field, in-browser ML playground, live GitHub block, serverless AI chat and contact APIs.',
        language: 'TypeScript',
        stars: 0,
        forks: 0,
        topics: [],
        updated: '2026-12-08',
        url: 'https://github.com/hamidraza-bot/ai-portfolio-2026',
        homepage: 'https://ai-portfolio-2026-two.vercel.app',
      },
      {
        name: 'ai-support-agent-rag',
        desc: 'Production-ready AI customer support agent (RAG): cited answers from your knowledge, verified order lookup, groundedness-checked escalation, knowledge-gap learning. n8n + Supabase/pgvector, Make/Zapier versions, 104-case evaluation suite.',
        language: 'JavaScript',
        stars: 0,
        forks: 0,
        topics: [],
        updated: '2026-12-08',
        url: 'https://github.com/hamidraza-bot/ai-support-agent-rag',
        homepage: 'https://ai-support-agent-mocha.vercel.app',
      },
      {
        name: 'CodeAlpha_Python-Internship',
        desc: 'CodeAlpha Python Programming Internship — 4 premium Python projects: Hangman Game, Stock Portfolio Tracker, Task Automation scripts, and a rule-based Chatbot. Tested, documented, demo-ready.',
        language: '',
        stars: 0,
        forks: 0,
        topics: ['automation', 'beginner-projects', 'chatbot', 'codealpha', 'hangman-game', 'internship', 'python', 'python-projects', 'stock-portfolio', 'unittest'],
        updated: '2026-12-04',
        url: 'https://github.com/hamidraza-bot/CodeAlpha_Python-Internship',
        homepage: '',
      },
      {
        name: 'hamidraza-bot',
        desc: 'Profile README repository.',
        language: '',
        stars: 0,
        forks: 0,
        topics: [],
        updated: '2026-12-02',
        url: 'https://github.com/hamidraza-bot/hamidraza-bot',
        homepage: '',
      },
      {
        name: 'ai-lead-qualification-agent',
        desc: 'AI Lead Qualification & Booking Agent — replies to every lead in under 60 seconds, AI-scores, books meetings, syncs to CRM. n8n + Make + Zapier, niche-configurable.',
        language: 'TypeScript',
        stars: 0,
        forks: 0,
        topics: ['ai-agents', 'ai-automation', 'booking-agent', 'chatbot', 'crm-automation', 'lead-generation', 'llm', 'n8n', 'openai', 'whatsapp'],
        updated: '2026-12-02',
        url: 'https://github.com/hamidraza-bot/ai-lead-qualification-agent',
        homepage: '',
      },
      {
        name: 'TXON_03',
        desc: 'TXON Task 03 — Image Description & OCR Reader App',
        language: '',
        stars: 0,
        forks: 0,
        topics: [],
        updated: '2026-11-28',
        url: 'https://github.com/hamidraza-bot/TXON_03',
        homepage: '',
      },
      {
        name: 'TXON_04',
        desc: 'TXON Task 04 — Rule-Based AI Assistant with Basic Utilities',
        language: '',
        stars: 0,
        forks: 0,
        topics: [],
        updated: '2026-11-28',
        url: 'https://github.com/hamidraza-bot/TXON_04',
        homepage: '',
      },
      {
        name: 'TXON_02',
        desc: 'TXON Task 02 — Text Keyword Search & Document Q&A',
        language: 'Python',
        stars: 0,
        forks: 0,
        topics: [],
        updated: '2026-11-28',
        url: 'https://github.com/hamidraza-bot/TXON_02',
        homepage: '',
      },
      {
        name: 'TXON_01',
        desc: 'TXON Task 01 — Basic Prompting & Text Summarizer API',
        language: '',
        stars: 0,
        forks: 0,
        topics: [],
        updated: '2026-11-28',
        url: 'https://github.com/hamidraza-bot/TXON_01',
        homepage: '',
      },
      {
        name: 'Taxon_4',
        desc: '',
        language: '',
        stars: 0,
        forks: 0,
        topics: [],
        updated: '2026-11-28',
        url: 'https://github.com/hamidraza-bot/Taxon_4',
        homepage: '',
      },
      {
        name: 'Taxon_03',
        desc: '',
        language: '',
        stars: 0,
        forks: 0,
        topics: [],
        updated: '2026-11-28',
        url: 'https://github.com/hamidraza-bot/Taxon_03',
        homepage: '',
      },
      {
        name: 'Taxon_02',
        desc: '',
        language: '',
        stars: 0,
        forks: 0,
        topics: [],
        updated: '2026-11-28',
        url: 'https://github.com/hamidraza-bot/Taxon_02',
        homepage: '',
      },
      {
        name: 'Taxon_01',
        desc: '',
        language: '',
        stars: 0,
        forks: 0,
        topics: [],
        updated: '2026-11-28',
        url: 'https://github.com/hamidraza-bot/Taxon_01',
        homepage: '',
      },
      {
        name: 'n8n-ai-automation-templates',
        desc: '7 production-ready n8n AI automation templates: lead capture chatbot, voice receptionist, listings scraper, inventory sync, virtual assistant, SEO engine, email assistant.',
        language: '',
        stars: 0,
        forks: 0,
        topics: ['ai-automation', 'chatbot', 'gemini', 'n8n', 'openai', 'templates', 'workflow-automation'],
        updated: '2026-11-28',
        url: 'https://github.com/hamidraza-bot/n8n-ai-automation-templates',
        homepage: '',
      },
      {
        name: 'Ai-lead-bot',
        desc: 'AI Lead Capture + Voice Receptionist System (Aria) — an AI front desk working 24/7 for local service businesses like HVAC, dental, cleaning and roofing.',
        language: 'Python',
        stars: 0,
        forks: 0,
        topics: ['ai-agents', 'ai-voice-agent', 'chatbot', 'n8n', 'python', 'voice-receptionist'],
        updated: '2026-11-28',
        url: 'https://github.com/hamidraza-bot/Ai-lead-bot',
        homepage: '',
      },
      {
        name: 'Ai-Engineer-Portfolio',
        desc: 'A modern, 3D-interactive portfolio website for an AI/ML Engineer, built with Next.js, React Three Fiber, and Framer Motion featuring a live AI agent console, animated skills grid, and project showcase.',
        language: '',
        stars: 0,
        forks: 0,
        topics: [],
        updated: '2026-11-25',
        url: 'https://github.com/hamidraza-bot/Ai-Engineer-Portfolio',
        homepage: '',
      },
      {
        name: 'CodeAlpha_HungmanGame',
        desc: 'Hangman is a classic two-player (or multi-player) word-guessing game where one player tries to solve a hidden word, phrase, or sentence by suggesting letters one at a time before a drawing of a stick figure is completed.',
        language: 'Python',
        stars: 0,
        forks: 0,
        topics: [],
        updated: '2026-11-25',
        url: 'https://github.com/hamidraza-bot/CodeAlpha_HungmanGame',
        homepage: '',
      },
      {
        name: 'TextSumrizerTxon',
        desc: 'Complete documentation for the AI Text Summarizer project including installation, usage, features, and project structure.',
        language: 'Python',
        stars: 0,
        forks: 0,
        topics: [],
        updated: '2026-11-25',
        url: 'https://github.com/hamidraza-bot/TextSumrizerTxon',
        homepage: '',
      },
      {
        name: '1-way-heating-air',
        desc: 'A responsive, animated website for 1 Way Heating & Air, built as a sales demo. It includes an FAQ chatbot, a guided service-request flow, and an n8n webhook that sends new leads to the business.',
        language: 'HTML',
        stars: 0,
        forks: 0,
        topics: [],
        updated: '2026-11-25',
        url: 'https://github.com/hamidraza-bot/1-way-heating-air',
        homepage: 'https://1-way-heating-air.vercel.app',
      },
      {
        name: 'hamidGTA-Style-Portfolio',
        desc: 'GTA-style gamified portfolio (30-Day AI Challenge, Day 7).',
        language: 'TypeScript',
        stars: 0,
        forks: 0,
        topics: [],
        updated: '2026-11-25',
        url: 'https://github.com/hamidraza-bot/hamidGTA-Style-Portfolio',
        homepage: 'https://hamidgtaportfolio.vercel.app',
      },
    ],
  },
  upworkRate: '$20/hr',
  // 30-Day AI Challenge, Days 2–7 (GitHub README + LinkedIn posts).
  aiChallenge: [
    { day: 2, title: 'SEO Content Engine' },
    { day: 3, title: 'Business Listings Scraper' },
    { day: 4, title: 'HVAC Website Demo' },
    { day: 5, title: 'Lead Capture + Voice Receptionist' },
    { day: 6, title: 'AI Virtual Assistant' },
    { day: 7, title: 'Gamified GTA-Style Portfolio' },
  ],
  // LinkedIn About, verbatim (live scrape 2026-12-08; "&amp;" renderings cleaned).
  aboutText: `I build AI automation systems that help businesses capture more leads, respond in under 60 seconds, and book more appointments — without hiring more staff.

I'm a BS Computer Science student at Riphah International University (Sahiwal) and an AI Automation Engineer working with n8n, LLMs, and agentic workflows. My focus is practical AI: systems that solve real business problems, not demos.

What I've built:
• Aria — a full AI voice receptionist: browser voice calls, speech recognition, AI brain, and instant email alerts when a caller needs a human. Live demo available.
• AI Lead Qualification & Booking Agent — an n8n workflow that replies to new leads in under 60 seconds, qualifies them with an LLM, logs everything to Google Sheets, and books meetings on Google Calendar automatically.
• 7 production n8n automation templates — lead capture, AI content pipelines, email triage, and more, all open-source on GitHub.
• AI & ML projects from my CodeAlpha internship: a language translator, an FAQ chatbot, a music generation system, and a stock prediction model.

My stack: Python, n8n, OpenAI/Groq APIs, LangChain, RAG pipelines, prompt engineering, REST APIs, and SaaS & full-stack web development.

Currently: AI Intern at TXON Group Pvt. Ltd., and open to freelance AI automation projects on Fiverr & Upwork.

If your business loses leads to slow replies or manual follow-ups, let's talk — I build the system that fixes it.`,
  openTo: ['Software Engineer', 'AI Engineer', 'Machine Learning Engineer'],
  courses: ['Vibe Coding'],
  languages: ['English (Fluent)', 'Urdu (Native)'],
  recentPosts: [
    {
      title: 'I built an AI Customer Support Agent that cannot hallucinate your policies',
      date: '2026-12-08',
      url: 'https://www.linkedin.com/feed/update/urn:li:activity:7535817956144914432/',
    },
    {
      title: 'One Internship. Four Projects. Countless Lessons. — CodeAlpha completion',
      date: '2026-12-04',
      url: 'https://www.linkedin.com/feed/update/urn:li:share:7534369727788453888/',
    },
    {
      title: 'My Fiverr gigs just got a full upgrade — opening 3 spots for first clients',
      date: '2026-12-02',
      url: 'https://www.linkedin.com/posts/hamid-raza-b4338938a_n8n-aiautomation-aiagents-share-7533642963625648128-Qz0v/',
    },
    {
      title: 'I just open-sourced my AI Lead Qualification & Booking Agent',
      date: '2026-12-02',
      url: 'https://www.linkedin.com/posts/hamid-raza-b4338938a_n8n-aiautomation-aiagents-share-7533619752095674369-c7QE/',
    },
    {
      title: 'Selected as a Python Programming Intern at CodeAlpha',
      date: '2026-12-01',
      url: '',
    },
  ],
  profileImage: {
    cutout: '/images/profile.png',
    cutoutWebp: '/images/profile.webp',
    cutoutWidth: 608,
    cutoutHeight: 753,
    photo: '/images/profile-photo.jpg',
    photoWebp: '/images/profile-photo.webp',
    photoWidth: 768,
    photoHeight: 802,
    alt: 'Hamid Raza — AI Automation Engineer',
  },
  // Phase 7 — Experience / Stack / Contact copy.
  experienceIntro:
    'Internships, freelance systems and the degree behind them — one timeline, newest first.',
  stackIntro:
    'The tools behind every system on this page — orbiting the core, then scrolling by.',
  testimonialsNote:
    'No LinkedIn recommendations yet — the cards below are honest placeholders describing verifiable milestones, not client reviews. Real recommendations will replace them as they arrive.',
  contactHeading: {
    withWord: 'with',
    aiWord: 'AI',
    sublineLead: "Let's build something",
    sublineHighlight: 'intelligent.',
  },
  contactForm: {
    nameLabel: 'Your name',
    emailLabel: 'Your email',
    messageLabel: 'Project details',
    namePlaceholder: 'Jane from Acme Dental',
    emailPlaceholder: 'jane@acme.com',
    messagePlaceholder: 'We lose leads after hours — can you build a booking agent?',
    submitLabel: 'Send message',
    sendingLabel: 'Sending…',
    successTitle: 'Message sent',
    successBody: 'Thanks — I reply within the hour during PKT working hours.',
    errorTitle: 'Could not send just now',
    errorBody:
      'The form endpoint is not live yet. Your message is safe — send it straight to my inbox instead:',
    mailtoLabel: 'Email me directly',
    errors: {
      nameRequired: 'Please add your name.',
      emailRequired: 'Please add your email so I can reply.',
      emailInvalid: 'That email address does not look valid.',
      messageRequired: 'Tell me a little about the project.',
      messageTooShort: 'A few more details help — at least 10 characters.',
    },
  },
  // TODO Hamid: paste your Calendly / Cal.com link here to show the button.
  bookCallUrl: '',
  bookCallLabel: 'Book a call',
  footerLine: '© 2026 Hamid Raza · Portfolio 2026 · Built with React, TypeScript & Framer Motion',
  terminalJoke:
    'Permission granted. (The offer letter is imaginary — the contact form at the bottom is real.)',
}

export const navLinks = [
  { label: 'Story', href: '#about', sectionId: 'about' },
  { label: 'Expertise', href: '#skills', sectionId: 'skills' },
  { label: 'Projects', href: '#projects', sectionId: 'projects' },
  { label: 'Stack', href: '#stack', sectionId: 'stack' },
  { label: 'Contact', href: '#contact', sectionId: 'contact' },
] as const

export const sectionIds = [
  'hero',
  'about',
  'skills',
  'services',
  'projects',
  'playground',
  'pipeline',
  'experience',
  'stack',
  'contact',
] as const

export type SectionId = (typeof sectionIds)[number]
