# Hamid Raza — AI Portfolio 2026

Awwwards-level single-page portfolio for an AI Automation Engineer: dark
"AI mission-control" HUD, neon emerald/lime, glassmorphism, 60fps motion,
Lenis smooth scroll. Built in 8 strict phases — see `PROGRESS.md` and
`SPEC.md`.

## Stack

Vite + React 18 + TypeScript · Tailwind CSS 3 · framer-motion · lenis ·
lucide-react · zustand · @vercel/analytics · @vercel/speed-insights.
Heavy features are lazy-loaded chunks: three.js / react-three-fiber
(hero WebGL neural field), @xenova/transformers (in-browser sentiment
lab), command palette, terminal easter egg, matrix rain.

## Develop

```bash
npm install
npm run dev
```

## Build & verify

```bash
npx tsc --noEmit   # zero errors required
npm run build      # zero errors/warnings required
npm run preview    # smoke-test the production build
```

## Structure

```
src/data/profile.ts     single source of truth for ALL personal content
src/sections/           Hero, Projects, Playground, Pipeline, Experience,
                        TechStack, Contact (+ Phase 4 placeholders)
src/components/         HUD, cursor, preloader, cards, palette, terminal…
src/lib/                chat engine, GitHub data, form validation, utils
api/                    Vercel serverless functions (chat, contact)
public/                 og-image.png, cv.pdf, project covers, icons, SEO files
```

## Content

All personal content lives in `src/data/profile.ts` (typed, no `any`) —
sourced from live GitHub + LinkedIn scrapes. Components never hardcode
personal text. Media in `public/` (OG image, CV, project covers) is
generated from that data file.

## Deploy

See `DEPLOY.md` — Vercel dashboard or CLI steps, the env-var table
(`LLM_API_KEY`, `RESEND_API_KEY` / `WEB3FORMS_KEY`, `CONTACT_TO_EMAIL`),
and the post-deploy checklist (real domain, Lighthouse, browser QA).

## Status

Phases 1–3 and 5–8 complete. Phase 4 (About / Skills / Services) was
blocked during the build and those sections currently render
data-driven placeholders — see `PROGRESS.md` for the full history.
