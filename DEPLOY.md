# Deploy — Vercel

The site is a Vite SPA plus two Node serverless functions in `api/`
(`chat.ts`, `contact.ts`). `vercel.json` already carries the build
command, output directory, security headers/CSP and cache rules.

## Option A — Vercel dashboard (recommended)

1. Push this folder to a GitHub repository.
2. Vercel → **Add New → Project** → import the repository.
3. Framework preset: **Vite** (auto-detected). Build command
   `npm run build`, output directory `dist` — both already set in
   `vercel.json`, leave the dashboard fields at their defaults.
4. Add the environment variables below (Production + Preview).
5. Deploy. Vercel Analytics and Speed Insights activate automatically
   (the `@vercel/analytics` and `@vercel/speed-insights` packages are
   already wired in `src/main.tsx`).

## Option B — Vercel CLI

```bash
npm i -g vercel
vercel link        # link or create the project
vercel env add LLM_API_KEY production
vercel env add RESEND_API_KEY production
vercel env add CONTACT_TO_EMAIL production
vercel --prod
```

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `LLM_API_KEY` | For live chat | Enables `POST /api/chat`. Without it the endpoint returns 503 and the site answers from its offline on-page engine. |
| `LLM_API_URL` | No | OpenAI-compatible chat-completions URL. Default `https://api.openai.com/v1/chat/completions`. |
| `LLM_MODEL` | No | Model name. Default `gpt-4o-mini`. |
| `RESEND_API_KEY` | One of the two | Contact-form delivery via Resend (preferred). |
| `WEB3FORMS_KEY` | One of the two | Contact-form delivery via Web3Forms (used when no Resend key). |
| `CONTACT_TO_EMAIL` | With Resend | Inbox that receives contact-form mail. |
| `CONTACT_FROM_EMAIL` | No | Resend sender. Default `onboarding@resend.dev`; verify a domain in Resend to send from your own address. |

Never commit real values — `.env*` is git-ignored except `.env.example`.

## Post-deploy checklist

1. **Real domain:** ✅ Done 2026-12-08 — production domain is
   `https://ai-portfolio-2026-two.vercel.app`; `seo.url` in
   `src/data/profile.ts`, the absolute URLs in `index.html` (canonical,
   `og:url`, `og:image`, JSON-LD), `public/robots.txt` and
   `public/sitemap.xml` all point to it. Repeat this step if a custom
   domain is added later.
2. **Chat:** ask the assistant a question — the "Offline demo mode"
   badge should disappear once `LLM_API_KEY` is set. Ask something
   off-topic; it must politely refuse.
3. **Contact form:** submit a test message and confirm delivery to
   `CONTACT_TO_EMAIL`. Without a provider key the form shows the honest
   error state with a mailto fallback.
4. **Downloads & assets:** `/cv.pdf`, `/og-image.png`, `/sitemap.xml`,
   `/robots.txt`, `/manifest.webmanifest` all return 200; project cards
   show the generated covers.
5. **Lighthouse:** run desktop + mobile (targets: Performance ≥95/90,
   Accessibility 100, Best Practices 100, SEO 100). It could not be run
   in the build environment (no Chrome) — this is the first real run.
6. **Browser QA pass** (deferred since Phase 2): preloader curtains and
   post-boot scrolling, custom cursor states (VIEW/COPY/DRAG), HUD
   counter + clock, theme persistence, pinned project gallery +
   case-study deep links, playground tabs + sentiment model load,
   pipeline scroll story, Cmd/Ctrl+K palette, terminal (backtick),
   Konami rain, mobile dock/menu at 360–390px, reduced-motion mode.
7. **Phase 4 gap:** About/Skills/Services still render the Phase 1
   data-driven placeholders (the Phase 4 build was blocked on
   2026-12-08; see `PROGRESS.md`). The site is deployable as-is;
   replacing those three sections is the remaining content work.
8. **Social previews:** paste the URL into a link-preview checker to
   confirm the OG image renders; submit the sitemap in Google Search
   Console.
