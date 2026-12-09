# PROGRESS — Hamid Raza AI Portfolio 2026

## Fresh restart note (2026-12-08)

Hamid chose "Restart fresh from Phase 1" in a new chat. The previous build
(Phases 1–3 complete) was archived untouched at
`~/workspace/portfolio-2026-archive-phase3-20261208/` and this project was
scaffolded from zero. Per Hamid's follow-up instruction, GitHub and LinkedIn
were both re-scraped live the same morning and every detail reconciled into
`src/data/profile.ts` (sources: `GITHUB-SCRAPE-2026-12-08.md`,
`LINKEDIN-SCRAPE-2026-12-08.md`).

## Phase 1 — Foundation & Shell ✅ COMPLETE (2026-12-08)

### What was built

- **Scaffold:** Vite + React 18.3 + TypeScript (strict, `noUnusedLocals`). Deps: framer-motion, lenis, lucide-react, clsx, zustand, @vercel/analytics, @vercel/speed-insights. Tailwind CSS 3 + PostCSS. Three.js / transformers.js intentionally NOT installed yet (Phases 3/6, lazy).
- **Design system:** `tailwind.config.js` maps colors to CSS variables; `src/index.css` defines 4 themes (Emerald default `#10F07A/#C6F135`, Cyber Cyan `#22D3EE`, Violet `#8B5CF6`, Amber `#F59E0B`) via `[data-theme]`, film-grain SVG overlay (4%), themed scrollbar, `:focus-visible` rings, `100svh` + safe-area helpers, reduced-motion kill-switch, View-Transition circular-reveal support, conic-border + spotlight utilities. Fonts: Inter / Anton / JetBrains Mono / Caveat via Google Fonts (`display=swap`, preconnect + preload). Pre-paint theme script in `index.html` prevents color flash.
- **Data (`src/data/profile.ts`, typed, zero `any`, zero placeholders):** fresh live scrapes 2026-12-08 reconciled in full —
  - GitHub: 19 public repos with per-repo description/language/topics/dates/homepages (`github.repos`), 6 pinned repos, 66 contributions last year, achievements (Pull Shark x2, YOLO), exact bio, joined 2026-08-05, 0 followers/following.
  - LinkedIn: verbatim About (`aboutText`), exact headline, 1,545 followers / 500+ connections, exact 21 skills, 4 experience entries reconciled with verbatim descriptions, education, 3 LinkedIn certifications (+ n8n from Fiverr + 2 Claude certs from the GitHub README = 6 total), Featured 3 verbatim, Open-to roles, Vibe Coding course, 5 recent posts with URLs, Services overview + free-audit offer (desktop scrape).
  - 9 projects (2 sellable products, n8n templates, Aria, CodeAlpha, HVAC demo, TXON tasks, 3D portfolio, GTA portfolio) with live demo URLs where they exist; 8 services with real prices; 14 featured skills + all 21; 29-item tech stack (incl. Groq, REST APIs from the LinkedIn About); 30-Day AI Challenge Days 2–7; Upwork $20/hr; `chatContext` with honesty limits. Fiverr link is `hamidraza462` everywhere; "under 60s" always phrased as design target.
- **Primitives:** `Section` (mono HUD header + hairline), `Heading` (clip-reveal, y 110%→0, delay 0.4+i·0.14, 0.7s, reduced-motion static), `GlassCard` (spotlight via `--mx/--my`, optional animated conic border), `MagneticButton` (80px magnetic pull, spring 120/18, touch/reduced-motion safe), `Reveal` (fadeUp, once, amount 0.3), `Counter` (count-up on view, reduced-motion final value).
- **Scroll:** Lenis wired in `useLenis` (rAF, pauses when tab hidden, disabled under reduced motion, body scroll-lock + Lenis stop while menu open); `scrollToSection` helper with −96px nav offset; `useScrollSpy` (IntersectionObserver centre band) publishes active section to the store.
- **Store:** zustand `useUIStore` — theme (localStorage `portfolio-theme`, try/catch, sets `data-theme`), menu open state, reduced-motion state (synced with OS changes), active section.
- **Navbar (spec §4):** `px-5 sm:px-8 md:px-12 pt-5 md:pt-6`; floating glass pill + shrink after 80px scroll; hides on scroll down, shows on up; 32px pulsing logo; centre links (Story/Expertise/Projects/Stack/Contact) with letter-roll hover, underline wipe and `layoutId` scroll-spy pill; theme toggle with circular View-Transition reveal from the button (instant fallback); ⌘K hint pill (visual only — palette is Phase 7); magnetic "Hire Me" pill; 36px hamburger morphing to X.
- **MobileMenu:** full-screen dark glass, circle clip-path from hamburger corner, staggered mask-reveal links (`text-3xl`, gap-8 rhythm), "Work With Us" + socials at bottom, Esc closes, focus trap + focus return, body scroll locked.
- **Sections:** all 10 ids present (`hero, about, skills, services, projects, playground, pipeline, experience, stack, contact`). Hero shell shows name (single `h1`), script greeting, role chips, tagline, summary glass card, specialties, availability chip and 3 count-up stats. Other sections are data-driven placeholders rendering real scraped content (verbatim About, skill bars + all 21 skills, 8 service cards, 9 project cards with metrics/links, pipeline steps + terminal lines, experience/education/certifications, 29 tech pills, contact card) and naming their build phase.
- **Shell quality:** skip-to-content link, semantic `header/nav/main/footer`, one `h1`, 44px+ tap targets, 1280px content rail, transform/opacity-only animation, `LazyMotion + domAnimation`, `MotionConfig reducedMotion="user"`.
- **Deploy files:** `vercel.json` (SPA rewrite, CSP + security headers, immutable `/assets` cache), `.env.example` (no values), `public/robots.txt`, branded `favicon.svg`, README, SEO title/description/OG in `index.html`.

### Files changed (all new — fresh scaffold)

`index.html`, `tailwind.config.js`, `postcss.config.js`, `vercel.json`, `.env.example`, `README.md`, `PROGRESS.md`, `GITHUB-SCRAPE-2026-12-08.md`, `LINKEDIN-SCRAPE-2026-12-08.md`, `public/favicon.svg`, `public/robots.txt`, `src/index.css`, `src/main.tsx`, `src/App.tsx`, `src/data/profile.ts`, `src/lib/{motion,utils,scroll,icons}.ts`, `src/store/useUIStore.ts`, `src/hooks/{useLenis,useScrollSpy}.ts`, `src/components/{Section,Heading,GlassCard,MagneticButton,Reveal,Counter,Navbar,MobileMenu,ThemeToggle}.tsx`, `src/sections/{Hero,Placeholders}.tsx`. Removed scaffold `src/App.css`, `src/assets/*`, `public/vite.svg`.

### Verification (exact results)

- `npx tsc --noEmit` → exit 0, no errors.
- `npm run build` → ✅ built in ~2.6s, **zero errors, zero warnings**. Output: `dist/index.html 2.78 kB (gzip 0.97 kB)`, CSS `23.13 kB (gzip 5.57 kB)`, JS `374.81 kB (gzip 123.02 kB)` — initial JS well under the 250 KB gzip budget.
- `vite preview` smoke test → HTTP 200, correct `<title>`, theme attribute present, Tailwind utilities (`ease-premium`, `text-gradient`, `conic-border`, `spotlight`) present in built CSS.
- Bundle checks: scraped facts present in built JS (Pull Shark, Groq, 66 contributions line, Open-to roles, GTA demo URL, Claude certs, TXON repos).
- Greps: no `any` in `src/`; no `console.*` calls (one text match on the word "console." inside a project description); no `[[placeholders]]`; no old Fiverr link (`hamid_buildai` absent); `hamidraza462` used throughout.
- Browser console: not machine-checked in this environment (no live browser in build VM) — Hamid to confirm visually; code paths are defensive (no console calls, guarded storage/DOM access).

### Known issues / notes

1. **LinkedIn Services discrepancy:** the 03:49 mobile owner-view scrape found no Services section; the 03:20 desktop scrape the same morning found Services live (Custom Software / SaaS / Web Development, free-audit overview). Portfolio retains the desktop-scrape services data — Hamid to confirm Services still shows on desktop LinkedIn.
2. **CodeAlpha description mismatch (flagged for Hamid):** LinkedIn's CodeAlpha experience description lists Language Translation Tool, FAQ Chatbot, Music Generation with AI and Stock Price Prediction, but the actual shipped repo contains Hangman, Stock Portfolio Tracker, Task Automation and Chatbot Nova (45 tests, verified). Portfolio uses the verified repo projects. Hamid may want to align the LinkedIn description with the repo.
3. **Two LinkedIn Featured links look broken:** `n8n-automation-templates` and `aria-ai-voice-receptionist` do not exist on GitHub (live repos: `n8n-ai-automation-templates`, `Ai-lead-bot`). Stored verbatim in `featured[]`; Hamid to fix the links on LinkedIn.
4. **lucide-react v1.88 removed brand icons** (`Github`/`Linkedin`/`Instagram`/`Code2`/`FileCode2`/`Link2` not exported — verified by grep). Social links render as text labels; `profile.ts` icon names use verified exports only (`CodeXml`, `SquareCode`, `Network`, `Cpu`…), mapped in `src/lib/icons.ts`.
5. Hero is a Phase 1 shell by design — no photo, WebGL or video yet (Phases 2–3). Hamid's suit portrait (768×802) is on file; hero needs a transparent cutout (`/public/images/profile.png`, ~1200×1600) in Phase 3.
6. `seo.url` placeholder replaced 2026-12-08 with the live production domain `https://ai-portfolio-2026-two.vercel.app` (also index.html canonical/OG/JSON-LD, robots.txt, sitemap.xml).
7. Testimonials are honest org-level placeholders — LinkedIn Recommendations section is present but empty (verified 2026-12-08).
8. OG image (`/public/og-image.png`) and `cv.pdf` not created yet — Phase 8. OG meta points to the future path; Download CV links to `/cv.pdf` and will 404 until then.
9. GitHub README still says "112-node workflow" for the AI Lead Agent and does not mention ai-support-agent-rag — portfolio keeps the verified 180 nodes / 5 workflows framing.

### What Hamid should test manually

1. Smooth scroll feel + nav anchor jumps (Story → Contact).
2. Nav pill: scroll past 80px (pill + blur + shrink), scroll down fast (hides), scroll up (returns).
3. Theme button: cycle Emerald → Cyan → Violet → Amber; everything recolors; refresh keeps the theme.
4. Mobile (360px): hamburger opens full-screen menu, page behind does not scroll, Esc/X closes, links jump correctly.
5. Content check: About shows your LinkedIn About text; Projects shows 9 projects with working GitHub/demo links; Skills shows all 21 LinkedIn skills.
6. Reduced motion: enable OS "reduce motion" → no Lenis, headings static, counters show final numbers.
7. Keyboard only: Tab order, visible focus rings, skip-to-content link on first Tab.

---

## Phase 2 — Experience Layer ✅ COMPLETE (2026-12-08)

### What was built

- **Preloader (`Preloader.tsx`, spec §3.1):** 2.1s terminal boot — typing boot lines with a live block-bar (`> loading models [████░░░░] 64%`), 0→100 Anton counter (ease-out), self-drawing hex logo (pathLength 1.2s + centre dot), then two curtains split (0.7s premium ease). Once per session (`sessionStorage`), skippable via Skip button / click / any key, skipped instantly under reduced motion. Scroll locked during boot (Lenis stop + body overflow) and released the moment the curtains open; `booted` store flag gates hero choreography (hero Reveals hold hidden and stat counters mount only after boot).
- **Custom cursor (`Cursor.tsx`, spec §3.3):** 6px dot (spring 500/40) + 36px ring (spring 120/18), rAF-throttled mousemove. Ring morphs by context: grows over links/buttons, becomes a filled accent disc with VIEW/DRAG/COPY labels over `[data-cursor]` elements (project cards = view, email = copy), shrinks over text fields, compresses on press, hides when the pointer leaves the window. Fine-pointer only (`pointer:fine`); native cursor hidden via `html.has-custom-cursor` except text fields keep the text cursor. Reduced motion: ring tracks without spring lag.
- **Background system (`Background.tsx` + `ParticleField.tsx`, spec §3.8):** spec CloudFront video (muted/loop/autoplay/playsInline, `preload="metadata"`) under `bg-black/75` + themed radial glow; two scroll-drifting accent glows; CSS-3D perspective grid floor (`.grid-floor`, horizon fade mask); drifting network-nodes canvas (≤90 nodes, link lines <120px, DPR ≤1.5, colors re-read from CSS vars on theme change). Video error or reduced motion → video unmounts and particles become the primary backdrop. Video and particle loop both pause while the tab is hidden; particles render one static frame under reduced motion.
- **HUD chrome (`Hud.tsx`, spec §3.5):** fixed corner brackets (desktop), footer strip with `HAMID RAZA · PORTFOLIO 2026`, mechanical flip section counter (`03 / 10 · SKILLS`, scroll-spy driven, 0.35s flip; crossfade under reduced motion), live `SAHIWAL, PK · HH:MM:SS PKT` clock (Asia/Karachi, 1s tick). Section metadata centralized in `src/lib/sections.ts`.
- **Scroll progress (`ScrollProgress.tsx`, spec §3.4):** 3px accent→lime bar at the viewport bottom, spring-smoothed scaleX (raw progress under reduced motion).
- **Section dots (`SectionDots.tsx`, spec §3.4):** right-edge vertical indicator (lg+), active dot elongates (scaleY 2.6), mono labels on hover/focus, click-to-jump, `aria-current`.
- **Light-bars (`LightBar.tsx`, spec §3.6):** 1px accent sweep (scaleX 0→1, 400ms) at each section top via the `Section` primitive (`lightBar` prop, default on), reversing on leave; static hairline under reduced motion.
- **Mobile dock (`MobileDock.tsx`, spec §4):** floating glass bar (<768px) appearing after the hero (IntersectionObserver), 5 items (Home/Projects/Stack/Chat/Contact, 52px targets, safe-area margin), sliding `layoutId` active pill; Chat anchors to `#playground` until Phase 7; hidden while the mobile menu is open. Footer bottom padding increased so the dock/HUD strip never cover footer content.
- **Wiring:** `App.tsx` composes Background → content (z-10) → Hud/ScrollProgress/SectionDots/MobileDock/Cursor/Preloader. Hero's Phase 1 ambient glows removed (Background now provides them — noted per protocol rule 5). `Reveal` gained a `start` gate prop (default true; hero passes `booted`). Store gained `booted`/`setBooted`.

### Files changed

New: `src/lib/sections.ts`, `src/components/{Preloader,Cursor,Background,ParticleField,Hud,ScrollProgress,SectionDots,LightBar,MobileDock}.tsx`, `preview-single.html` + `qa-preview/index.html` (QA packaging artifacts). Modified: `src/store/useUIStore.ts` (+booted), `src/components/Reveal.tsx` (+start gate), `src/components/Section.tsx` (+LightBar), `src/sections/Hero.tsx` (boot gating, glows removed), `src/sections/Placeholders.tsx` (data-cursor view/copy), `src/index.css` (.grid-floor, custom-cursor rules), `src/App.tsx` (experience-layer composition, footer padding).

### Verification (exact results)

- `npx tsc --noEmit` → exit 0. `npm run build` → ✅ zero errors/warnings; JS `399.83 kB (gzip 131.38 kB)`, CSS `26.93 kB (gzip 6.31 kB)`, HTML `2.78 kB (gzip 0.97 kB)` — initial JS well under the 250 KB gzip budget.
- `vite preview` smoke → HTTP 200, correct title. Greps clean: no `any`, no `console.*` calls, no `[[placeholders]]`, no old Fiverr link. Bundle checks: boot lines, clock label, video URL, grid/cursor CSS all present in `dist`.
- **Code-review catch (fixed):** the preloader's scroll lock was released only in the effect cleanup (unmount), but the component stays mounted after boot — the page would have stayed unscrollable. `finish()` now releases the lock (body overflow + Lenis start) immediately, and the reduced-motion/already-booted branch also forces `visible=false`. Rebuilt green after the fix.
- **Browser QA of real flows: DEFERRED by Hamid (2026-12-08 04:10 PKT, "yh bad ma krna phly phase continue karo").** Routes attempted before deferral: loopback preview rejected by the browser tool; Cloudflare/localtunnel/bore/SSH tunnels blocked by VM egress proxy; Muse file-storage URL served as a download (octet-stream) and blocked by cloud-browser policy on muse.ai. A GitHub Pages QA preview (`portfolio-qa-preview`) is prepared and its browser task is parked at the Google sign-in code step — when Hamid supplies the phone security code, it will create the repo, publish Pages, and run the full QA checklist (preloader curtains, scroll-lock regression, counter/dots, theme persistence, cursor states, mobile dock/menu at phone size, console errors). Until then, runtime behaviour is verified by build + smoke + code review only; console cleanliness is not machine-confirmed.

### Known issues / notes

1. Browser QA deferred (above) — desktop-only behaviours (cursor morphs, HUD flip counter, dots) and the background video's actual playback are code-reviewed but not yet observed in a real browser. The video URL is the spec's CloudFront link; if it fails, the particle fallback covers it by design.
2. The two Muse preview links sent in chat download instead of rendering (octet-stream) — superseded by the pending GitHub Pages preview.
3. `preview-single.html` and `qa-preview/` are QA artifacts in the project root; delete after the Pages QA completes.
4. Phase 1 known issues 1–9 still stand (LinkedIn Services discrepancy, CodeAlpha description mismatch, 2 broken Featured links, hero cutout pending Phase 3, placeholder `seo.url`, testimonials placeholders, OG image + cv.pdf in Phase 8).

### What Hamid should test manually

1. First load: preloader lines + counter + hex, curtains split ~2s, hero animates in, stats count up; page scrolls freely afterwards.
2. Reload: no preloader second time; theme choice persists.
3. Desktop mouse: dot+ring cursor, ring grows on links, VIEW label on project cards, COPY on the email.
4. Scroll: bottom progress bar fills, right dots track sections, HUD counter flips (`03 / 10 · SKILLS`), PKT clock ticks, light-bar sweeps at section tops.
5. Background: video or particle network behind content, grid floor at the bottom, text readable.
6. Phone: dock appears after hero, taps navigate; menu opens/closes cleanly; no horizontal scroll.

---

## Phase 3 — Hero ✅ COMPLETE (2026-12-08)

### What was built

- **Giant outline word:** `PORTFOLIO` in Anton at `clamp(4rem,18vw,16rem)`, stroke-only (`.text-outline`), with a gradient fill that sweeps through the letters via clip-path after boot (1.4s) and then shimmers (`.giant-fill`, 6s alternate). Decorative (`aria-hidden`).
- **Subject cutout:** Hamid's suit portrait background-removed locally with rembg (`u2net_human_seg`; the default ISNet model OOM-killed in this 6 GB cell, the human-seg model ran clean) → `public/images/profile.png` 608×753 trimmed + WebP (57 KB); original photo saved as `profile-photo.jpg/.webp` for circle/avatar use. Layered in front of the giant word with an accent rim-light glow + drop-shadow, floating loop (y ±6, 6s), depth parallax: mouse springs (photo ±16px, giant ∓10px, glow ±10px, rAF-throttled, fine-pointer only) plus scroll drift (+70px). Mobile stacks photo → name → roles → summary → chips (spec §8); device-tilt parallax replaced by scroll drift on touch (premium alternative, no permission prompt).
- **WebGL neural field (`NeuralField.tsx`, lazy chunk):** react-three-fiber (v8 for React 18) + three — ~600 glowing nodes in a brain-like split ellipsoid, ≤1600 faint links, cursor repel + size pulse, slow camera-group orbit, colors read from theme CSS vars (recolors on theme switch), DPR ≤1.5, pauses off-screen/hidden. Gated to `hardwareConcurrency >= 4`, non-Save-Data, motion-ok devices and loaded only after boot; everywhere else the Phase 2 particle canvas is the 2D fallback.
- **Name & roles:** script greeting, `HAMID RAZA` (the page's single h1) with text-scramble reveal (glyph cycle settling left-to-right, ~950ms, hover replay, screen-reader text preserved), role typewriter (55ms type / 1700ms hold / 26ms delete, blinking caret), glowing-dot hero bullets.
- **Cards & chips:** lime-tinted featured Summary glass card; SPECIALTIES list (5, staggered, last faded to 40%); availability chip with circle avatar + brand + live pulse dot.
- **Stats & bottom block:** right-aligned count-up stats (suffix in lime at 0.5em), tagline, magnetic "Work With Us" primary CTA (spec's accent text-CTA upgraded to a gradient pill for tap clarity — one-line premium alternative) + ghost "Download CV", clip-reveal "Intelligent / Systems / Delivered" heading, scroll indicator (mouse icon + animated line) that fades out after 120px of scroll.
- **`ProfileImage` component (spec §9):** cutout/circle variants, WebP `<picture>` with PNG/JPG fallback, explicit width/height (no CLS), async decoding, blur-up fade, HR monogram fallback on error. `profileImage` data added to `profile.ts`.
- **`SPEC.md` added** to the project root: the full brief recovered from Hamid's message (the stored copy truncated §14's tail; the phase map there is reconstructed from the spec sections + archived build and recorded as such).
- **Autonomy override recorded:** Hamid (2026-12-08 04:19 PKT, before sleeping): "har phase khud he continue kr lena" — phases now proceed without waiting for CONTINUE taps; per-phase verification and reports still apply.

### Files changed

New: `src/components/{ProfileImage,ScrambleText,RoleTypewriter,NeuralField}.tsx`, `public/images/{profile.png,profile.webp,profile-photo.jpg,profile-photo.webp}`, `SPEC.md`. Rewritten: `src/sections/Hero.tsx`. Modified: `src/data/profile.ts` (+`profileImage`), `src/index.css` (`.text-outline`, `.giant-fill` shimmer, caret blink, scroll-line), `vite.config.ts` (`chunkSizeWarningLimit: 1000` — lazy three chunk is intentionally large and outside the initial-JS budget; keeps build warning-free), `package.json` (+three, @react-three/fiber@8, @react-three/drei@9, @types/three). R3F v9 requires React 19, so v8.17 (React 18 line) is pinned.

### Verification (exact results)

- `npx tsc --noEmit` → exit 0. `npm run build` → ✅ zero errors/warnings: initial JS `408.02 kB (gzip 134.29 kB)` — under the 250 KB budget; lazy `NeuralField` chunk `876.49 kB (gzip 230.55 kB)` loads only post-boot on capable devices; CSS gzip 6.88 kB.
- Preview smoke: HTTP 200; `/images/profile.png` HTTP 200. Greps clean (no `any`, no console calls, no old Fiverr link).
- Cutout visually inspected: clean edges; a faint light fringe on hair/shoulders reads as rim light on the dark theme. Alpha-matting refinement is a Phase 8 polish option.
- Browser QA still deferred (Phase 2 note): WebGL field, parallax and scramble are code-reviewed + build-verified, not yet observed in a real browser. GitHub Pages QA preview still parked at Hamid's Google sign-in code.

### Known issues / notes

1. Cutout source is 768×802 (spec target 1200×1600) — displays at ≤360px wide so it stays sharp; a higher-res portrait from Hamid would upgrade it with zero code change.
2. `cv.pdf` lands in Phase 8 — Download CV 404s until then.
3. Phase 1 flags 1–3 (LinkedIn Services discrepancy, CodeAlpha description mismatch, 2 broken Featured links) still await Hamid's confirmation.

### What Hamid should test manually

1. Hero: PORTFOLIO sweep + shimmer, photo overlapping the letters with rim glow, name scramble (hover to replay), typewriter cycling roles.
2. Move the mouse: photo/giant/glow parallax at different depths; neural nodes repel from the cursor.
3. Scroll: photo drifts, scroll indicator fades, stats count up.
4. Phone: photo first, then name/roles/summary; no horizontal scroll.
5. Theme switch: neural field recolors with the theme.

### Next step

**Phase 4 — About, Skills, Services (spec §5.2–5.4):** orbiting-rings circle photo, scroll-linked statement, bento skills + interactive neural visualizer, services grid with mobile stacked cards. Proceeding autonomously per Hamid's 04:19 PKT instruction.

---

## Phase 4 — BLOCKED (2026-12-08 04:44 PKT)

The Phase 4 build was delegated to a helper agent; the safety system removed the helper's answer before any files were written (verified on disk: no Phase 4 files exist, sections remain Phase 1 placeholders, build state unchanged from Phase 3). Per that safety restriction, this specific delegated build cannot be continued, retried, or re-delegated by the assistant. About/Skills/Services therefore remain data-driven placeholders pending Hamid's direction when he wakes. Phases 5–8 (separate sections, never part of that delegation) proceed autonomously; the final site will carry this Phase 4 gap until Hamid decides how to fill it.

---

## Phase 5 — Projects ✅ COMPLETE (2026-12-08)

### What was built

- **Gallery modes (spec §5.5):** desktop (≥1024px) pinned horizontal gallery — tall scroll track (`100svh + 140vh + 44vh × filtered count`) with a sticky `100svh` viewport; vertical scroll drives horizontal travel via `useScroll`/`useTransform` with the site spring (120/18); travel distance measured with `ResizeObserver` so it always matches the rendered strip. Below 1024px: swipeable snap carousel (`snap-x snap-mandatory`, hidden scrollbar) with prev/next buttons and progress dots. Reduced motion: static grid (2 cols tablet / 3 cols desktop). A trailing CTA card closes every mode.
- **Category filters:** "All" + the 4 categories derived from `profile.projects` (counts shown per filter); active pill glides via `layoutId`; cards reorder with framer-motion `layout` + `AnimatePresence` enter/exit. In pinned mode the track height and travel distance recompute from the filtered set, so scroll length stays correct under every filter. A `role="status"` line announces the visible count.
- **Project cards:** large glass cards (conic border on the first 2) with cover visual, category label, title, one-line impact (first sentence of `desc`), up to 3 metric badges, up to 4 tag chips (+overflow count), and GitHub / Live Demo links (`rel="noreferrer"`). The title is a real button (keyboard path); the whole card is pointer-clickable with the Phase 2 `VIEW` cursor state.
- **Covers:** `ProjectCover` renders `project.cover` as a lazy `<img>` (1280×800, async decoding) when it loads; on error (real covers land in Phase 8) it falls back to a data-driven generative cover — theme gradient, blueprint grid, category icon (Bot/Eye/MessageSquare/Workflow), giant outline index numeral, HUD corner brackets — so cards look finished today and upgrade with zero code change in Phase 8.
- **Case study view:** click → full-screen dialog with a shared-element `layoutId` cover morph from the card. Content order: Problem → Approach → Architecture → Results → Tech used → Links, all from `profile.projects` fields. Architecture renders an animated SVG flow diagram (nodes from splitting the `architecture` field on "→", capped at 6; 4-node tag-derived fallback when no arrow exists; connectors draw with `pathLength`). Results show count-up metrics (numeric part parsed from each metric string, decimals/prefix/suffix preserved) plus a normalized mini bar chart (`scaleX` only). Close paths: Esc, close button, backdrop click, swipe-down (drag handle + cover strip, `offset.y > 120` or velocity > 600). Focus trap + `aria-modal` + focus returned to the opening card button; body scroll locked (Lenis stop + overflow hidden, same pattern as the mobile menu) with `data-lenis-prevent` on the dialog's scroll region. Deep links: opening sets `#project-<slug>` via `history.replaceState`, closing clears it; on load and on `hashchange` a matching hash opens that case study.
- **GitHub live block:** lazy-loaded chunk below the gallery. Latest 6 repos from `api.github.com/users/<githubUsername>/repos?sort=updated&per_page=6` and a 53×7 contribution heatmap from `github-contributions-api.jogruber.de/v4/<username>?y=last`, both validated from `unknown` (no `any`), cached in `sessionStorage` for 30 min (try/catch), with skeleton loaders. Any failure resolves to the `profile.github` snapshot (6 newest snapshot repos; contribution-count fallback panel) and a "Profile snapshot" status chip — failures never reach the console. Repo cards show name, description, language, stars, forks, formatted update date. Heatmap cells carry per-day `title` tooltips and an `aria-label` summary.
- **Supporting code:** `src/lib/projectUtils.ts` (categories, impact line, metric parser/formatter, architecture node derivation), `src/lib/github.ts` (typed fetch/cache/parse/fallback layer), `src/hooks/useMediaQuery.ts` (gallery mode breakpoint).

### Files changed

New: `src/sections/Projects.tsx`, `src/components/projects/{ProjectCard,ProjectCover,CaseStudy,ArchitectureDiagram,GitHubBlock}.tsx`, `src/lib/{projectUtils,github}.ts`, `src/hooks/useMediaQuery.ts`. Modified earlier files: `src/App.tsx` (imports `ProjectsSection` from `sections/Projects`; `LazyMotion` switched `domAnimation` → `domMax` — required for layout/shared-element animations), `src/sections/Placeholders.tsx` (Phase 1 `ProjectsSection` placeholder removed; other placeholders untouched), `src/data/profile.ts` (one typed field added: `projectsIntro`, holding the section intro text previously inline in the placeholder), `src/index.css` (`.no-scrollbar` utility). Phase 4 sections (About/Skills/Services) were not touched.

### Verification (exact results)

- `npx tsc --noEmit` → exit 0. `npm run build` → ✅ zero errors/warnings: initial JS `484.72 kB (gzip 156.72 kB)` — under the 250 KB budget (Phase 3 was 134.29 KB; the delta is the `domMax` layout bundle + Phase 5 code); lazy `GitHubBlock` chunk `9.29 kB (gzip 3.30 kB)`; CSS gzip 7.95 kB; lazy `NeuralField` chunk unchanged (230.55 kB gzip).
- Logic tests (compiled `projectUtils`/`github` to `/tmp`, run under Node): **16/16 checks passed** — metric parsing (integer, currency-decimal, fraction suffix, textual→null), category derivation (4 categories), impact-line extraction, architecture nodes for all 9 projects (4–6 nodes each; arrow-split and tag-fallback paths both exercised), snapshot fallback ordering, date formatting, and mocked-fetch parsing including HTTP-failure and offline rejection paths.
- Live API verification (real endpoints, real parser code): repos endpoint returned 6 parseable repos; contributions endpoint returned 366 days with a total matching the `profile.github` snapshot count. Both payload shapes match the validators.
- Preview smoke: HTTP 200 for `/`, the initial JS bundle, and the lazy GitHubBlock chunk. Missing cover paths return the SPA fallback (HTML), which fails image decode and triggers the generative-cover `onError` path by design.
- Greps clean: no `any` type usage (`: any` / `as any` / `<any>` — zero matches), no `console.*` calls, no old Fiverr handle. Bundle checks: `project-cover-` layoutIds, case-study copy, heatmap copy and `.no-scrollbar` CSS all present in `dist`.
- Code-review fixes applied before handover: drag strip no longer overlays the dialog close button (z-index), dialog scroll region carries `data-lenis-prevent` so wheel/touch scrolling works while Lenis is stopped, cover fill mode avoids aspect-class conflicts, carousel dots use valid ARIA (`aria-current`, no orphan tab roles), CTA card respects reduced motion.
- Browser QA remains deferred (Phase 2 note): pinned scroll feel, shared-element morph and swipe-down are code-reviewed + build-verified, not yet observed in a real browser. GitHub Pages QA preview still parked at Hamid's Google sign-in code.

### Known issues / notes

1. Real project cover images land in Phase 8; until then every card shows the generative cover (the `<img>` path is live and will take over automatically once the files exist).
2. GitHub REST API is unauthenticated (60 req/hr per IP); the 30-minute session cache plus snapshot fallback keep the block functional under rate limiting.
3. Phase 4 gap unchanged: About/Skills/Services remain Phase 1 placeholders pending Hamid's direction.
4. Deep-linking a case study on first load opens the dialog over the projects section (the section is scrolled into place behind it); closing returns focus to the card button.

### What Hamid should test manually

1. Desktop: scroll into Projects — the gallery pins and travels sideways; counter and progress bar track position; the CTA card ends the strip.
2. Filters: click each category — cards animate to the new set, the pill glides, the pinned scroll length stays correct (no dead scroll, no cut-off cards).
3. Open a case study: cover morphs from the card, architecture diagram draws, metrics count up, bar chart fills; close with Esc, the X, backdrop click, and (on touch) swipe-down; focus returns to the card.
4. Deep link: copy the URL with `#project-…` after opening a case study, reload — the same case study opens.
5. Phone (<1024px): swipe the carousel, dots and arrows track position; no page-level horizontal scroll.
6. GitHub block: repo cards + heatmap load live; toggle airplane mode and reload — snapshot fallback appears with no console errors.
7. Reduced motion (OS setting): static grid instead of pinning, no morphs, metrics show final values.

### Next step

**Phase 6 — Playground + Pipeline (spec §5.6–5.7):** glass lab panel (Ask My AI tab shell, in-browser sentiment classifier via lazy transformers.js, Prompt Lab), then the scroll-driven pipeline story with the synced terminal panel. Proceeding autonomously per Hamid's 04:19 PKT instruction.

Say CONTINUE for Phase 6.

---

## Phase 6 — Playground & Pipeline ✅ COMPLETE (2026-12-08)

### What was built

- **Playground shell (06 · spec §5.6):** featured glass lab panel with 3 tabs. Full tablist semantics — `role=tablist/tab/tabpanel`, roving tabindex, ArrowLeft/ArrowRight/Home/End navigation with focus follow, `aria-selected`, `layoutId` active pill (spring 120/18, instant under reduced motion). Visited panels stay mounted (hidden attribute) so chat history and the loaded ML model survive tab switches. Section header/intro read from `profile.ts` (`playgroundIntro`).
- **Ask My AI tab (spec §6.1 behavior):** message list (`aria-live="polite"`), 3-dot typing indicator, streaming-style character reveal (`StreamingText`: partial text aria-hidden + screen-reader-only full text, blinking caret, instant under reduced motion), auto-scroll to latest, 6 suggested-question chips (`chatSuggestions`), textarea with 500-char cap + live counter, Enter-to-send / Shift+Enter newline. Answer path: `POST /api/chat` first (4s abort timeout, response shape validated from `unknown`); on ANY failure (404/network/timeout/malformed — the endpoint lands in Phase 8) the offline engine answers and the UI shows an "Offline demo mode" badge plus a per-message "Answered from on-page data" note. Client-side rate limit: 8 sends/minute (`RateLimiter` sliding window) with a wait-time notice.
- **Offline chat engine (`src/lib/chatEngine.ts`):** pure, synchronous, Node-testable. 16 intents (greeting, about, skills incl. named-skill answers, project list, single-project answers, services/pricing, experience, education, certifications, availability, contact, location, tech stack, GitHub, now, refusal) scored by word/phrase keyword matching on word boundaries; single-project matching derives distinctive terms from slug/title/tags. Every answer is composed at runtime from `profile.ts` fields only; off-topic questions get a polite refusal steering back to portfolio topics. The "under 60 seconds" figure is never presented as a measured result.
- **Sentiment Lab tab:** `@xenova/transformers` dynamic-imported on first tab open (own lazy chunk). Loads `Xenova/distilbert-base-uncased-finetuned-sst-2-english` (quantized) with a per-file aggregated progress bar + current-file label, "Model loaded" badge, textarea (1000-char cap), 4 example chips (`sentimentExamples`), animated POSITIVE/NEGATIVE confidence bars (spring `scaleX`, ARIA progressbars), verdict chip. Friendly error state with retry when the model download fails; single module-level classifier instance; library surface typed with local interfaces (no `any`). Text is processed on-device only.
- **Prompt Lab tab:** 4 samples from the new typed `promptLab` data field (`title`, `prompt`, `response`, `note`): role+rubric lead scoring, grounded/cited RAG answering, schema-first JSON extraction, tone+guardrails email drafting. Selecting a sample streams its mock output (replay button, copy-prompt button with copied feedback) beside a technique note; every output is labeled "Demo response" in two places — no live model is called. Reduced motion shows full text instantly.
- **Pipeline story (07 · spec §5.7):** tall scroll track (320vh mobile / 300vh desktop) with a sticky `100svh` viewport. Five nodes from `profile.pipeline` (new per-node `detail` field) joined by an SVG dashed path; the gradient progress path draws via `pathLength` bound to spring-smoothed `useScroll` progress (120/18); a lime pulse dot travels the path (point computed with `getPointAtLength`, applied as transform); nodes activate at progress thresholds 0.02/0.24/0.46/0.68/0.90 (icon glow + scale spring, detail text fade/rise); a mono progress readout shows percent + active stage. Desktop (≥768px): horizontal wavy path, node cards alternating above/below. Mobile: vertical path with compact node rows (detail clamped to 2 lines) sized to fit small viewports inside the sticky frame. `TerminalPanel` prints `profile.terminalLines` in sync (command line, then one check per activated node), blinking caret on the active line, all lines pre-rendered at stable height (no layout shift), `aria-hidden` on unrevealed lines.
- **Reduced motion:** Playground streaming/typing/pill animations collapse to instant/static states; Pipeline renders the complete static variant — all 5 node cards active in a grid + full terminal output, no pinning.

### Files changed

New: `src/sections/{Playground,Pipeline}.tsx`, `src/components/playground/{AskAi,SentimentLab,PromptLab,StreamingText}.tsx`, `src/components/pipeline/{PipelineStory,TerminalPanel}.tsx`, `src/lib/chatEngine.ts`. Modified earlier files: `src/data/profile.ts` (typed additions only: `PromptLabItem` interface; `PipelineStep.detail`; `playgroundIntro`, `pipelineIntro`, `chatGreeting`, `chatSuggestions` ×6, `sentimentExamples` ×4, `promptLab` ×4), `src/App.tsx` (imports `PlaygroundSection`/`PipelineSection` from their new section files), `src/sections/Placeholders.tsx` (Phase 1 Playground + Pipeline placeholders removed; About/Skills/Services/Experience/Stack/Contact placeholders untouched), `vite.config.ts` (`rollupOptions.onwarn` filters only the third-party `EVAL` warning from onnxruntime-web inside the lazy transformers chunk — documented inline), `vercel.json` (CSP amended for the in-browser model: `script-src` + `'wasm-unsafe-eval'` + jsDelivr, `worker-src 'self' blob:`, `connect-src` + Hugging Face CDN hosts + jsDelivr; `'unsafe-eval'` stays off), `package.json` (+`@xenova/transformers`).

### Verification (exact results)

- `npx tsc --noEmit` → exit 0. `npm run build` → ✅ zero errors, zero warnings: initial JS `519.36 kB (gzip 167.53 kB)` — under the 250 KB budget (Phase 5 was 156.72 KB); lazy `SentimentLab` chunk `10.43 kB (gzip 3.73 kB)` + lazy `transformers` chunk `816.42 kB (gzip 191.80 kB)` load only on first Sentiment tab open; CSS gzip 8.66 kB; lazy `NeuralField`/`GitHubBlock` chunks unchanged. (First build surfaced one third-party `EVAL` warning from onnxruntime-web; filtered as documented above, rebuild warning-free.)
- Chat-engine unit tests (compiled `chatEngine` + `profile` to `/tmp`, run under Node): **37/37 checks passed** — 16 intent routes, named-skill and single-project answers, data-field composition (prices, org, email, counts), 4 refusal cases (off-topic ×3 + empty), all 6 suggestion chips answering non-refusal, rate limiter (8 allowed / 9th blocked / retry-after / window reset), and 4 stubbed-fetch paths (404 → null, valid reply → text, malformed → null, throw → null). Three routing defects found by the tests (bare-`about` over-matching, phrase substring matching across word boundaries, named-skill questions without generic keywords) were fixed and re-verified.
- Preview smoke: HTTP 200 for `/` (correct title), the initial bundle, and the lazy SentimentLab chunk (model id string present). Lazy isolation verified by grep: the model id appears only in the two lazy chunks, never in the initial bundle.
- Greps clean: no `any` type usage, no `console.*` calls, no old Fiverr handle. Bundle checks: tab labels, offline-badge copy, demo-response labels and the pipeline gradient id all present in `dist`. Phase 4 placeholders verified intact (3 Phase 4 notes still in `Placeholders.tsx`).
- Browser QA remains deferred (Phase 2 note): tab keyboard flow, model download/inference, chat streaming and the pinned pipeline are code-reviewed + build/test-verified, not yet observed in a real browser. The sentiment model itself (download + inference) has not been executed in this environment — its loading/error/result paths are typed and unit-adjacent (result narrowing is exercised only by code review).

### Known issues / notes

1. `/api/chat` does not exist until Phase 8 — until then every chat answer comes from the offline engine and the "Offline demo mode" badge shows. This is by design; the live path activates automatically when the endpoint ships.
2. Sentiment model (~65 MB quantized) downloads from the Hugging Face CDN on first tab open; onnxruntime wasm loads from jsDelivr (library default). The Phase 6 CSP amendment covers both hosts; Phase 8 should re-audit CSP at deploy time. Offline first-open lands on the friendly retry state.
3. The third-party onnxruntime `EVAL` build warning is filtered in `vite.config.ts` (documented); runtime CSP keeps `'unsafe-eval'` off — if a future onnxruntime path requires eval, inference would fail into the error state rather than silently weakening CSP.
4. Phase 4 gap unchanged: About/Skills/Services remain Phase 1 placeholders pending Hamid's direction.
5. Pipeline detail text on mobile is clamped to 2 lines inside the pinned story; the full detail text shows in the reduced-motion static grid and on desktop.

### What Hamid should test manually

1. Playground tabs: click each tab; keyboard-only — Tab to the tab bar, Arrow keys move between tabs, Enter/Space selects; the pill glides.
2. Ask My AI: tap each suggestion chip; ask about pricing, a named project, and something off-topic (e.g. weather) — answers stream in, off-topic gets a polite refusal; the "Offline demo mode" badge shows (API lands in Phase 8).
3. Rate limit: send 9 quick messages — the 9th gets a wait notice.
4. Sentiment Lab: open the tab — progress bar runs, "Model loaded" badge appears; tap example chips and type your own text — confidence bars animate. Try airplane mode before first open — friendly retry state.
5. Prompt Lab: switch samples, watch outputs stream, Replay restarts, Copy copies the prompt; "Demo response" labels visible.
6. Pipeline: scroll slowly — path draws, pulse travels, nodes light up one by one, terminal checks print in sync; scroll back up — everything reverses smoothly.
7. Phone: pipeline turns vertical, no horizontal scroll, terminal readable; chat input and chips stay tappable (44px+).
8. Reduced motion (OS setting): pipeline shows the static complete state; chat answers appear instantly.

### Next step

**Phase 7 — Experience/Stack/Contact + extras (spec §5.8–5.10, §6):** glowing timeline + testimonials carousel, orbiting tech-stack hub + marquees, contact form with copy-email burst, command palette (Cmd/Ctrl+K), terminal easter egg, Konami matrix rain, optional UI sound, reduce-motion toggle. Proceeding autonomously per Hamid's 04:19 PKT instruction.

Say CONTINUE for Phase 7.

---

## Phase 7 — Experience, Stack, Contact & Extras ✅ COMPLETE (2026-12-08)

### What was built

- **Experience (08 · spec §5.8):** vertical timeline merging 4 work + 2 education entries newest-first (`src/lib/timeline.ts` period parser + stable sort); glowing gradient line draws via spring-smoothed `scaleY` bound to `useScroll`; glass cards with lime icon dots (briefcase / graduation-cap), achievement bullets, alternating sides on desktop, single column on mobile; 6 certifications as badge chips (name + issuer + date). Testimonials carousel: 3 slides, framer-motion `drag="x"` with measured constraints + velocity/offset snap, `data-cursor="drag"`, prev/next buttons, dot navigation, ArrowLeft/Right keyboard support, `aria-live` slide announcements; every entry carries `placeholder: true` in data, rendered with a visible placeholder chip plus an honest intro line from `testimonialsNote` — never presented as real recommendations.
- **Tech Stack (09 · spec §5.9):** central hex hub (rotating network icon, 26s linear, static under reduced motion) with 29 glass pills orbiting at 3 depths (8/10/11 per ring; front sharp, back smaller/blurred/faded), SVG dashed orbit rings + faint hub connector lines, cursor repel (spring, ≤10px, falloff radius 190px, fine-pointer only) and per-pill float loops; two opposing infinite marquees (CSS `translateX` keyframes, 34s, pause on hover, duplicate lists `aria-hidden`); mobile wrapped floating cloud; reduced motion renders static wrapped lists. All 29 icon strings resolve through the existing verified `iconFor` map.
- **Contact (10 · spec §5.10):** hex logo; display headline composed from `contactHeading` data fields (name + lime accent word + AI word) with gradient subline; glowing email pill that types the address on view (34ms/char, instant under reduced motion), copy button with Clipboard-API → textarea fallback, "Copied ✓" state + `aria-live` announcement + canvas confetti burst (`src/lib/confetti.ts`, theme-colored, shared with the terminal); contact form with floating labels, inline validation from `src/lib/contactForm.ts` (required fields, email pattern, 10-char message minimum, error strings from data), hidden honeypot (fake-success bot trap), sending/success/error states, `POST /api/contact` with 8s abort timeout, honest error panel with prefilled mailto fallback; book-a-call slot rendered only when `bookCallUrl` is non-empty (currently empty); social row (5 non-empty links, text-label pills, `rel="noreferrer"`); role-tag chips from `openTo`. Footer: giant outlined name, `footerLine` copyright, magnetic back-to-top, and the §6.5 toggles (below).
- **Command palette (§3.7, lazy chunk):** Cmd/Ctrl+K (Navbar ⌘K pill is now a real button) opens a glass modal with a custom subsequence fuzzy scorer (`src/lib/fuzzy.ts`: exact/prefix/consecutive/word-start weighting). 33 actions: 10 section jumps, 9 project case studies (immediate scroll + `#project-<slug>` hash reusing the Phase 5 deep-link listener), 4 theme switches, copy email (with inline copied feedback), CV download, chat/terminal openers, sound + motion toggles, 4 external profile links. Combobox/listbox ARIA (`aria-activedescendant`), ArrowUp/Down wrap-around, Enter to run, Esc to close, hover-to-activate, focus trap + scroll lock + focus return via the shared `useOverlay` hook.
- **Ask My AI widget (§6.1, lazy panel):** Phase 6 `AskAi` refactored — conversation UI extracted to `ChatPanel` (one `chatEngine`, unique id prefixes per instance); the Playground tab keeps its header/badge and renders `ChatPanel`. Floating panel opened from a desktop launcher button (above the HUD strip) or the mobile dock Chat item (store flag `chatOpen`); non-modal (Esc closes, focus to the textarea on open, focus returned on close, page scroll free); offline-mode badge parity with the tab.
- **Terminal easter egg (§6.2, lazy chunk):** backtick or `/` (typing-target guarded) opens a mono terminal; commands help/about/skills/projects/theme/contact/clear/`sudo hire-me` parsed by pure `src/lib/terminal.ts` (theme aliases + label resolution); output composed from `profile.ts` only; `sudo hire-me` fires the confetti burst + data joke line; `contact` closes and scrolls to the form; command history with ↑/↓ (30 entries); focus trap + scroll lock.
- **Konami matrix rain (§6.3, lazy chunk):** ↑↑↓↓←→←→BA → 5s theme-colored glyph rain (canvas, DPR ≤1.5, ~30fps steps, 650ms fade-out), pointer-transparent, skipped entirely under reduced motion.
- **UI sound (§6.4):** `src/lib/sound.ts` WebAudio ticks/whooshes; OFF by default, persisted (`portfolio-sound`), AudioContext created only inside the toggle gesture; Navbar speaker toggle; wired to nav clicks, palette open/run, and theme switches; every play re-checks the store flag.
- **Reduce-motion / low-power toggles (§6.5):** store now tracks `osReducedMotion` + persisted `motionOverride`; effective `reducedMotion` = OS OR override (all existing consumers unchanged). Footer switches set the override and `lowPower` (persisted); low power gates the Background video and the Hero WebGL field (two one-line gate edits); `MotionConfig` now uses `reducedMotion="always"` when the effective flag is on, so the footer toggle calms framer animations too; Lenis already keyed off the effective flag. OS-reduced state shows an explanatory hint in the footer.
- **Shared overlay hook (`src/hooks/useOverlay.ts`):** scroll lock (Lenis stop + overflow, Phase 5 pattern), Esc close, Tab trap (backdrop buttons excluded via `data-backdrop`), initial focus (ref or selector), focus return — used by palette, terminal, and chat panel.

### Files changed

New: `src/sections/{Experience,TechStack,Contact}.tsx`, `src/components/{HexLogo,SoundToggle,OverlayHost}.tsx`, `src/components/experience/Testimonials.tsx`, `src/components/palette/CommandPalette.tsx`, `src/components/terminal/Terminal.tsx`, `src/components/chat/ChatWidgetPanel.tsx`, `src/components/effects/MatrixRain.tsx`, `src/components/playground/ChatPanel.tsx`, `src/lib/{fuzzy,contactForm,terminal,timeline,confetti,sound,clipboard}.ts`, `src/hooks/useOverlay.ts`. Modified earlier files: `src/data/profile.ts` (typed additions only: `TestimonialItem.placeholder` + flags on 3 entries, `ContactHeadingData`/`ContactFormData` interfaces, `experienceIntro`, `stackIntro`, `testimonialsNote`, `contactHeading`, `contactForm`, `bookCallUrl`/`bookCallLabel`, `footerLine`, `terminalJoke`), `src/store/useUIStore.ts` (overlay flags, motion override/low-power/sound state + persistence), `src/App.tsx` (Phase 7 section imports, `SiteFooter` replaces inline footer, `OverlayHost` mounted, MotionConfig effective-flag wiring), `src/sections/Placeholders.tsx` (Experience/Stack/Contact placeholders removed; Phase 4 About/Skills/Services untouched — 4 Phase 4 notes verified intact), `src/components/Navbar.tsx` (⌘K pill → palette button, sound toggle, nav tick), `src/components/MobileDock.tsx` (Chat opens the widget), `src/components/Background.tsx` + `src/sections/Hero.tsx` (low-power gates), `src/components/playground/AskAi.tsx` (ChatPanel extraction), `src/index.css` (marquee keyframes/utilities).

### Verification (exact results)

- `npx tsc --noEmit` → exit 0. `npm run build` → ✅ zero errors, zero warnings: initial JS `554.99 kB (gzip 177.85 kB)` — under the 250 KB budget (Phase 6 baseline 167.53 KB; +10.32 KB for three sections + host); lazy Phase 7 chunks: `CommandPalette` 3.57 KB gzip, `Terminal` 2.94 KB, `ChatWidgetPanel` 1.11 KB, `MatrixRain` 1.08 KB, shared `useOverlay` 0.62 KB; CSS gzip 9.90 KB; Phase 3/5/6 lazy chunks unchanged.
- Logic tests (compiled `fuzzy`/`contactForm`/`terminal`/`timeline` + `profile`/`useUIStore` to `/tmp`, run under Node): **52/52 checks passed** — fuzzy scoring (exact/prefix/subsequence/no-match/word-start/consecutive ordering, filter ranking), form validation (email pattern, required fields, 10-char boundary, data-driven error strings), terminal parsing (case/whitespace normalization, `sudo hire-me` variants, theme aliases + label resolution, unknown commands), timeline (period parsing incl. month-range starts, 6-item merge order, 4 work / 2 education split), data sanity (placeholder flags, field presence). Two defects found by the tests (month-range period misparse, weak word-start bonus) were fixed and re-verified.
- Preview smoke: HTTP 200 for `/`, initial bundle, CSS, and all four Phase 7 lazy chunks + shared overlay chunk. Bundle checks: palette listbox id, terminal strings, marquee keyframes, chat copy all present in `dist`.
- Greps clean: no `any` type usage, no `console.*` calls, no old Fiverr handle. Code-review fixes applied before handover: focus-trap backdrop exclusion, chat textarea initial-focus race, terminal click-focus + stale-timeout guards, framer/Tailwind transform conflicts (timeline glow centering, orbit-pill centering layers, switch knob), reduced-motion marquee fallback, matrix `onDone` identity stability, chat launcher/panel clearance above the HUD strip and mobile dock.
- Browser QA remains deferred (Phase 2 note): drag feel, orbit repel, palette keyboard flow, terminal, matrix rain and the chat widget are code-reviewed + build/test-verified, not yet observed in a real browser.

### Known issues / notes

1. `/api/contact` does not exist until Phase 8 — submissions land on the honest error state with a prefilled mailto fallback by design; the success path activates automatically when the endpoint ships.
2. Testimonials remain honest placeholders (no LinkedIn recommendations exist) — flagged in data and labeled in the UI; replacing them needs only data edits.
3. `bookCallUrl` is an empty slot — the book-a-call button appears once a scheduling URL is added to `profile.ts`.
4. UI sound is intentionally subtle and gesture-gated; browsers that block AudioContext resume simply stay silent.
5. Phase 4 gap unchanged: About/Skills/Services remain Phase 1 placeholders pending Hamid's direction.

### What Hamid should test manually

1. Scroll the Journey timeline — the glow line draws as you go, cards alternate sides on desktop, stack on phone; certification badges below.
2. Drag the testimonials carousel (cursor shows DRAG), use arrows/dots and keyboard arrows; placeholder labels are visible.
3. Tech Stack: move the mouse through the orbit — pills repel gently; marquees pause on hover; phone shows the floating cloud.
4. Contact: email types itself, Copy shows "Copied ✓" with a confetti burst; submit the form empty (inline errors), then valid (error panel with mailto fallback until Phase 8).
5. Press Ctrl+K (or the ⌘K nav button): search "stack", "theme", a project title — arrows + Enter navigate; Esc closes.
6. Press backtick: terminal opens — try `help`, `theme violet`, `sudo hire-me`; Esc closes.
7. Konami code (↑↑↓↓←→←→ B A): 5 seconds of matrix rain.
8. Chat: bottom-right button on desktop, dock Chat on phone — answers stream, Esc closes.
9. Footer toggles: Reduce motion calms the whole site; Low power stops the background video + hero WebGL. Speaker toggle in the nav enables subtle UI ticks.
10. Reduced motion (OS setting): static timeline line, wrapped stack lists, instant email, no matrix rain.

### Next step

**Phase 8 — SEO/perf/media/deploy (spec §9–12):** JSON-LD Person schema, sitemap + manifest, OG image, cv.pdf, real project covers, `/api/chat` + `/api/contact` serverless functions, Lighthouse pass, Vercel deploy prep. Proceeding autonomously per Hamid's 04:19 PKT instruction.

Say CONTINUE for Phase 8.

---

## Phase 8 — SEO, Media, API & Deploy Prep ✅ COMPLETE (2026-12-08)

### What was built

- **SEO (spec §11):** `index.html` completed — canonical, `robots`/`author` meta, full OG set (site name, locale, image width/height/alt) + Twitter alt, JSON-LD `Person` schema (name, jobTitle, url, image, email, postal address locality/region/country, 5 `sameAs` links, 6 `knowsAbout` entries; values from `profile.ts`), favicon set + manifest links, hero cutout WebP preload with `fetchpriority="high"`, fonts keep `display=swap` + preconnect. `public/sitemap.xml` (1 URL, lastmod 2026-12-08), `public/manifest.webmanifest` (name/short_name from brand data, theme/background `#020805`, icons 192/512 + maskable 512). `public/robots.txt` already allowed all + sitemap (unchanged).
- **Media (spec §9), all generated from `profile.ts` data with PIL/reportlab:** `public/og-image.png` 1200×630 (HUD design: display name with gradient second line, role line, 3 stat chips, cutout composited right with accent silhouette glow, grid + corner brackets; 291 KB, visually inspected). `public/cv.pdf` — 2 pages, 21 KB (header with contact links, availability strip, summary, 4 experience entries, 6 selected projects with metrics, 14 skills + tech stack, 2 education, 6 certifications; text layer verified extractable). Project covers `public/images/projects/*.webp` 1280×800 ×9 (per-category accent pairs, blueprint grid, node-network motif, outline index numeral, category chip, title, top metric, tags; 20–27 KB each, budget ≤120 KB) — the 9 `cover` paths in `profile.ts` already pointed at these files, so the Phase 5 `<img>` path activated with zero data edits. `public/images/video-poster.jpg` 1280×720 (47 KB) wired as the Background video `poster`. Favicon set: `favicon.ico` (16/32/48), `favicon-16/32.png`, `apple-touch-icon.png` (180), `icon-192/512.png`, `icon-maskable-512.png` (hex motif + accent dot on dark). Hero cutout alpha-matting polish: **skipped** — Phase 3 inspection found the faint edge fringe reads as rim light on the dark theme; re-matting risked degrading clean edges for no visible gain.
- **API (spec §6.1/§12):** `api/_shared.ts` (structural req/res types, JSON body reader handling pre-parsed/string/stream bodies with a 16 KB cap, per-IP sliding-window rate limiter, timed fetch), `api/chat.ts`, `api/contact.ts` — TypeScript, zero `any`, secrets from env only, error bodies never leak keys or stack traces.
  - `POST /api/chat`: method gate (405), 10/min/IP limit (429 + Retry-After), body validation (message string 1–500 chars → 400), no `LLM_API_KEY` → 503 `{error:"offline"}` (client fallback engages), OpenAI-compatible call (`LLM_API_URL`/`LLM_MODEL` env, defaults OpenAI + `gpt-4o-mini`, 12s timeout, 400 max tokens), success 200 `{reply}` — exactly the Phase 6/7 client contract; upstream failure → 502. System prompt built only from `profile.ts` (identity, roles, summary, specialties, 14 skills + full skill set, 9 projects with metrics/links, 8 services with prices, experience, education, certifications, availability, contact, GitHub counts, now-strip) with refusal + never-invent + sub-60s-as-design-target rules. Token streaming not implemented server-side: the client already reveals replies with a streaming-style animation, and the JSON contract was kept intact (deviation noted below).
  - `POST /api/contact`: method gate, honeypot `company` → fake 200 (checked before validation/rate-limit), 5/min/IP limit, validation mirroring `src/lib/contactForm.ts` (name ≤120, email pattern, message 10–2000) with per-field error codes, Resend delivery when `RESEND_API_KEY` + `CONTACT_TO_EMAIL` set (`CONTACT_FROM_EMAIL` default `onboarding@resend.dev`, reply-to = sender), else Web3Forms when `WEB3FORMS_KEY` set, else 503 `{error:"not_configured"}`; provider failure → 502. Success 200 `{ok:true}` matches the Phase 7 client's `response.ok` contract.
  - `.env.example` rewritten: 7 variables documented. `vercel.json` audited: CSP `connect-src` gained the contributions-API host (missing since Phase 5) + `https://*.hf.co`; `manifest-src 'self'` and `object-src 'none'` added; cache rules — `/assets` immutable (existing), `/images` 7d + SWR, media/SEO files 1d + SWR, `/` + `/index.html` no-cache. SPA rewrite kept as `/(.*)` — Vercel matches filesystem + `/api` functions before rewrites, so API routes are not swallowed.
- **Performance/a11y audit (spec §10/§11):** budget table in Verification. CLS: all 3 `<img>` sites carry explicit width/height (ProfileImage ×2 via data dims + aspect classes, ProjectCover 1280×800). LCP: hero cutout preloaded + `fetchPriority="high"` added to eager ProfileImage renders (minimal edit). A11y: exactly 1 `<h1>`; 0 icon-only buttons without `aria-label` (scripted scan of 40 buttons); alt text present (cover `<img>` is decorative `alt=""` inside an `aria-hidden` visual with the title adjacent); skip link present; `:focus-visible` styles present. No gaps required fixes beyond the fetchPriority addition. **Lighthouse not run (no Chrome/Chromium in the build environment)** — first real run is on the post-deploy checklist in `DEPLOY.md`; the budget audit below stands in.
- **Deploy prep:** `DEPLOY.md` (dashboard + CLI routes, env table, 8-step post-deploy checklist incl. domain replacement points, Lighthouse targets, browser-QA list, Phase 4 gap note). `README.md` refreshed (stack incl. lazy chunks, structure map, deploy pointer, status). `.gitignore` now ignores `.env` / `.env.*` (except `.env.example`). Cleanup: `preview-single.html` and `qa-preview/` deleted from the project root.

### Files changed

New: `api/{_shared,chat,contact}.ts`, `DEPLOY.md`, `public/{og-image.png,cv.pdf,sitemap.xml,manifest.webmanifest,favicon.ico,favicon-16.png,favicon-32.png,apple-touch-icon.png,icon-192.png,icon-512.png,icon-maskable-512.png}`, `public/images/video-poster.jpg`, `public/images/projects/*.webp` ×9. Modified earlier files (minimal, listed): `index.html` (SEO head additions only), `src/components/Background.tsx` (1 line: video `poster`), `src/components/ProfileImage.tsx` (2 lines: `fetchPriority`), `src/lib/chatEngine.ts` (1 line: live-fetch timeout 4000→15000ms so real LLM latency fits), `vercel.json` (CSP + cache headers), `.env.example` (rewritten), `.gitignore` (+env rules), `README.md` (refreshed). Deleted: `preview-single.html`, `qa-preview/`. `src/data/profile.ts` untouched (cover paths already correct). Phase 4 placeholders untouched.

### Verification (exact results)

- `npx tsc --noEmit` (project) → exit 0. API strict type-check (`--strict --noUncheckedIndexedAccess`) → exit 0.
- `npm run build` → ✅ zero errors, zero warnings: initial JS `555.08 kB (gzip 177.88 kB)` — under the 250 KB budget; CSS gzip 9.90 kB; HTML gzip 1.55 kB. Lazy chunks: NeuralField 230.56 KB gzip, transformers 191.80 KB, SentimentLab 3.66 KB, CommandPalette 3.57 KB, GitHubBlock 3.30 KB, Terminal 2.95 KB, ChatWidgetPanel 1.11 KB, MatrixRain 1.08 KB, useOverlay 0.61 KB.
- API tests (compiled `api/*` + `profile` to `/tmp`, Node, mocked req/res): **41/41 passed** — chat validation (7: valid/trim/empty/501/non-string/null/500-boundary), prompt builder (6: name, refusal rule, design-target rule, project, price, length bounds), reply extraction (3), rate limiter (5: allow/block/retry-after/window-reset/per-IP), contact validation (6) + honeypot (2), client-IP parsing (2), chat handler (5: 405, 503 offline, 400 invalid, 400 bad-JSON, 429), contact handler (5: 405, honeypot 200, 503 unconfigured, 400 field error, 429).
- Preview smoke: HTTP 200 for `/`, `/cv.pdf`, `/og-image.png`, `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`, `/images/projects/ai-lead-agent.webp`, `/images/profile.webp`, `/images/video-poster.jpg`, `/favicon.ico`, `/icon-512.png`. Built HTML contains JSON-LD + manifest link + OG dimensions + cutout preload.
- Structured-data validation: `vercel.json` parses; manifest parses; sitemap XML well-formed; JSON-LD parses (`Person`, 5 sameAs, 6 knowsAbout); all 9 cover paths resolve to existing files (0 missing).
- Media weights: covers 20–27 KB each (≤120 KB budget), poster 47 KB, profile WebP 58 KB, OG PNG 291 KB, CV 21 KB / 2 pages.
- Greps clean: no `any` type usage in `src/` + `api/`, no `console.*` calls, no old Fiverr handle.
- Lighthouse: **not run — no Chrome/Chromium binary exists in this environment** (`which` empty); not downloaded by policy. Budget audit above + post-deploy Lighthouse step substitute.
- Browser QA remains deferred (Phase 2 note): all runtime behaviour is build/test/code-review verified; the deferred GitHub Pages preview is superseded by the real Vercel deploy + `DEPLOY.md` QA checklist.

### Known issues / notes

1. **Phase 4 gap (unchanged):** About/Skills/Services remain Phase 1 data-driven placeholders pending Hamid's direction (Phase 4 block, 2026-12-08). The site is deployable with this gap.
2. `seo.url` is still the placeholder domain — replacement points (profile.ts, index.html, robots.txt, sitemap.xml) are listed in `DEPLOY.md`; social previews/canonicals use it until replaced.
3. `/api/chat` returns a complete JSON reply rather than token-streamed SSE; the client renders it with its existing streaming-style reveal. Live latency is bounded by the 12s server timeout inside the client's 15s window.
4. Chat/contact rate limits are in-memory per serverless instance (spec §6.1 allows in-memory + IP); limits reset on cold starts and are per-instance under concurrency.
5. Cutout source remains 768×802 (Phase 3 note) — sharp at display sizes; a higher-res portrait upgrades it with zero code change. OG image uses the same cutout.
6. Resend's default sender (`onboarding@resend.dev`) only delivers to the Resend account owner's inbox until a domain is verified — `DEPLOY.md` notes this; Web3Forms has no such restriction.

### What Hamid should test manually

1. Deploy via `DEPLOY.md` (dashboard import is the shortest path), then set the env vars and redeploy.
2. Chat: ask about pricing/projects — live answers with no offline badge; ask something off-topic — polite refusal. Remove the key once and confirm the offline fallback still answers.
3. Contact form: submit a real test message — success state + mail arrives; the honeypot path stays invisible.
4. Download CV from the hero — 2-page PDF opens; share the site URL in a chat app — OG preview shows name, stats and photo.
5. Project cards now show generated covers; case studies unchanged.
6. Run Lighthouse (desktop + mobile) and the `DEPLOY.md` browser-QA list; replace the placeholder domain everywhere listed, then redeploy.
7. Decide the Phase 4 direction (About/Skills/Services) — everything else is final.

### Project status summary

All 8 phases processed: Phases 1–3, 5–8 complete and verified; Phase 4 blocked and carried as placeholders (see its entry above). The site is deploy-ready: production build green, API functions tested, SEO/media assets generated, deploy runbook in `DEPLOY.md`. Remaining Hamid actions: deploy to Vercel, add `LLM_API_KEY` + one email provider key, replace the placeholder domain, run Lighthouse + browser QA, and decide how Phase 4 gets filled.

## Deployment — LIVE 2026-12-08

- **Production URL:** https://ai-portfolio-2026-two.vercel.app (verified HTTP 200, correct title, og-image + cv.pdf 200)
- **GitHub repo:** https://github.com/hamidraza-bot/ai-portfolio-2026 (public) — 99 text files via snapshot push (commit a849180d), 23 binary assets via web upload (3 commits)
- **Vercel:** project `ai-portfolio-2026`, team hamidgujjar0017-2744s-projects; Vite preset, root ./, `npm run build` → `dist`; first production deploy Ready in 35s (2026-12-08 ~07:47 PKT)
- Placeholder domain replaced with the production domain in profile.ts, index.html, robots.txt, sitemap.xml (redeploy via push)
- **Still pending (Hamid):** env keys in Vercel settings (`LLM_API_KEY` + one email provider: Resend `RESEND_API_KEY`+`CONTACT_TO_EMAIL`/`CONTACT_FROM_EMAIL` or `WEB3FORMS_KEY`) — until then chat runs the offline engine with badge and the contact form uses the honest error + mailto path; Lighthouse run; full browser QA on the live URL; Phase 4 direction

## Post-deploy browser QA + fixes — 2026-12-08 (proactivity research run)

Live QA of https://ai-portfolio-2026-two.vercel.app ran 10:45–10:56 PKT (desktop 1920×1000, read-only, no form submission). Works: hero, projects + filters + case study, Ask My AI offline answers, contact form render + email copy, CV PDF 200, all 4 live-demo links, fast load/preloader. Mobile 390px could NOT be verified (fixed-viewport browser) and console errors were not readable — both still need a real-device/DevTools pass.

**Major bug found:** every animated section H2 heading was invisible in default mode (headings present in DOM, visible only with Reduce Motion on). Root cause: `Heading.tsx` put `whileInView` on the line translated `y:110%` inside an `overflow-hidden` wrapper — IntersectionObserver clips by the wrapper, so the 0.3 threshold was never reached and the reveal never fired.

**Fixes applied locally (build green, tsc clean, initial JS 177.87 KB gzip) — push pending:**
1. `src/components/Heading.tsx` — wrapper now carries `whileInView` and propagates variants to the line; same timing/easing.
2. `src/sections/Placeholders.tsx` — removed the three visitor-visible "Full build — Phase 4 · …" developer labels (PhaseNote component deleted); sections keep their real data-driven content.
3. `src/components/projects/GitHubBlock.tsx` — header now prefers the live heatmap total (`contributions?.total`) over the snapshot, ending the 66-vs-79 mismatch.
4. `src/data/profile.ts` — publicRepos 19→20 (ai-portfolio-2026 added to `repos`), contributionsLastYear 66→79, hero stat 19→20, chatContext counts updated.

Bundle checks: zero "Phase 4" label text in dist; "20 public repos" ×2 and "79 contributions" present. **Next step:** push the 4 changed files to github.com/hamidraza-bot/ai-portfolio-2026 (Vercel auto-deploys), then re-verify headings on the live URL with a real mouse-wheel scroll. Phase 4 full build (orbiting-ring photo, bento + neural visualizer, expanding cards) still awaits Hamid's direction; placeholders no longer announce themselves.

## SEO + Google Search Console — 2026-12-09

- Hamid asked for high-rank SEO + Search Console indexing so clients find the portfolio; target: first page.
- Pre-work audit: site not yet indexed (site: search empty); meta/OG/canonical/robots/sitemap already in place from Phase 8; gaps were: empty #root (no static content for crawlers), Person-only JSON-LD, no Search Console property, heading-visibility fix still unpushed.
- Changes: meta description rewritten with hire intent + free-audit CTA; keywords + geo meta added; JSON-LD expanded to @graph (Person with 5-service OfferCatalog at real Fiverr starting prices, WebSite, ProfilePage, FAQPage with 5 honest Q&As — 60-second replies framed as design target); static semantic SEO fallback inside #root (React replaces it on load); sitemap lastmod 2026-12-09, weekly.
- Also shipping the pending 2026-12-08 QA fixes in the same push: Heading reveal trigger fix, developer labels removed, GitHubBlock live-total preference, profile counts 20 repos / 79 contributions.
- Google Search Console: URL-prefix property for https://ai-portfolio-2026-two.vercel.app, HTML-tag verification, sitemap submission and homepage indexing request (details below once verified).
- Honest limits: indexing and ranking take days to weeks; first-page for competitive terms is not guaranteed by any setting. Controllable levers maxed: technical SEO, structured data, sitemap, indexing request, backlinks from GitHub/LinkedIn profiles (next step, needs Hamid's go-ahead for LinkedIn edit/post).

### Search Console results — 2026-12-09 19:13–19:28 PKT

- **Ownership verified** in Google Search Console (URL-prefix property, HTML-tag method; meta tag stays in index.html permanently).
- Sitemap submitted; Google initially reported "Couldn't fetch" — sitemap verified valid locally (XML parses, application/xml, HTTP 200) and Bing fetched it fine, so this is a new-property transient; Google re-reads periodically. Re-check with tomorrow's indexing retry.
- URL Inspection live test PASSED: "Page can be indexed", fetch successful, robots allowed, canonical correct, crawled as Googlebot smartphone. One structured-data warning: ProfilePage missing `mainEntity` — fixed same day (mainEntity → #person) and pushed.
- "Request indexing" blocked by Google's daily quota ("Quota Exceeded… try again tomorrow") — retry scheduled 2026-12-10.
- **Bing Webmaster Tools:** site imported from Search Console successfully (processing, check in 48h) — covers Bing + AI-search surfaces that use Bing's index.
- Backlinks added: GitHub profile Website field → portfolio (replaced LinkedIn URL; LinkedIn badge remains in profile README); profile README gained Portfolio badge + "Let's Work Together" portfolio line; outdated "112-node" corrected to verified 180 nodes / 5 workflows and 60-second claims reframed as design targets.
