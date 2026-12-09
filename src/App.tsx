import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { LazyMotion, MotionConfig, domMax } from 'framer-motion'
import { useEffect } from 'react'
import { Background } from './components/Background'
import { Cursor } from './components/Cursor'
import { Hud } from './components/Hud'
import { MobileDock } from './components/MobileDock'
import { MobileMenu } from './components/MobileMenu'
import { Navbar } from './components/Navbar'
import { OverlayHost } from './components/OverlayHost'
import { Preloader } from './components/Preloader'
import { ScrollProgress } from './components/ScrollProgress'
import { SectionDots } from './components/SectionDots'
import { useLenis } from './hooks/useLenis'
import { useScrollSpy } from './hooks/useScrollSpy'
import { ContactSection, SiteFooter } from './sections/Contact'
import { ExperienceSection } from './sections/Experience'
import { Hero } from './sections/Hero'
import { PipelineSection } from './sections/Pipeline'
import { AboutSection, ServicesSection, SkillsSection } from './sections/Placeholders'
import { PlaygroundSection } from './sections/Playground'
import { ProjectsSection } from './sections/Projects'
import { TechStackSection } from './sections/TechStack'
import { useUIStore } from './store/useUIStore'

/**
 * App shell: skip link, nav + mobile menu, all 10 sections, footer —
 * wrapped in the Phase 2 experience layer (preloader, custom cursor,
 * HUD background/chrome, scroll progress, section dots, mobile dock).
 * LazyMotion uses domMax (not domAnimation): Phase 5's layout and
 * shared-element animations require the layout feature bundle.
 */
export default function App() {
  const setReducedMotion = useUIStore((s) => s.setReducedMotion)
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  useLenis()
  useScrollSpy()

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(media.matches)
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [setReducedMotion])

  return (
    <LazyMotion features={domMax}>
      {/* 'always' when the effective flag is on (OS or footer toggle, Phase 7). */}
      <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-bg"
        >
          Skip to content
        </a>
        <Background />
        <Navbar />
        <MobileMenu />
        <main id="main" className="relative z-10">
          <Hero />
          <AboutSection />
          <SkillsSection />
          <ServicesSection />
          <ProjectsSection />
          <PlaygroundSection />
          <PipelineSection />
          <ExperienceSection />
          <TechStackSection />
          <ContactSection />
        </main>
        {/* Bottom clearance so the mobile dock never covers footer content. */}
        <div className="pb-24 md:pb-0">
          <SiteFooter />
        </div>
        <Hud />
        <ScrollProgress />
        <SectionDots />
        <MobileDock />
        <OverlayHost />
        <Cursor />
        <Preloader />
        <Analytics />
        <SpeedInsights />
      </MotionConfig>
    </LazyMotion>
  )
}
