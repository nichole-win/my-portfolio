import { useEffect, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { Moon, Sun } from 'lucide-react'
import { profile } from './data'
import { useLang } from './i18n'
import Hero from './components/Hero'
import Manifesto from './components/Manifesto'
import Projects from './components/Projects'
import Timeline from './components/Timeline'
import Skills from './components/Skills'
import Contact from './components/Contact'
import SoundToggle from './components/SoundToggle'
import { CatEyes } from './components/Cat'
import Cursor from './components/Cursor'

function useSpotlight() {
  useEffect(() => {
    if (!matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
    const move = (e: PointerEvent) => {
      document.documentElement.style.setProperty('--mx', `${e.clientX}px`)
      document.documentElement.style.setProperty('--my', `${e.clientY}px`)
    }
    addEventListener('pointermove', move, { passive: true })
    return () => removeEventListener('pointermove', move)
  }, [])
}

function ThemeToggle() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme ?? 'dark')
  const { t } = useLang()
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0a0807' : '#f5efe3')
    try { localStorage.setItem('theme', theme) } catch { /* storage blocked */ }
  }, [theme])
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <button className="btn w-11 !px-0" onClick={() => setTheme(next)} aria-label={next === 'light' ? t.toLight : t.toDark}>
      {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  )
}

function LanguageToggle() {
  const { lang, setLang, t } = useLang()
  return (
    <div role="group" aria-label={t.languageGroup} className="flex h-11 items-center rounded-lg border border-line-hi p-1 font-mono text-xs">
      {([['en', 'English'], ['de', 'Deutsch']] as const).map(([code, name]) => (
        <button key={code} lang={code} onClick={() => setLang(code)} aria-pressed={lang === code} aria-label={name}
          className={`h-full rounded-md px-1.5 uppercase transition-colors sm:px-2 ${lang === code ? 'bg-accent font-bold text-on-accent' : 'text-muted hover:text-fg'}`}>
          {code}
        </button>
      ))}
    </div>
  )
}

export default function App() {
  useSpotlight()
  const { t } = useLang()
  return (
    <MotionConfig reducedMotion="user">
      <div className="spotlight" aria-hidden />
      <Cursor />
      <a href="#main" className="btn btn-primary sr-only focus:not-sr-only focus:!fixed focus:left-4 focus:top-4 focus:z-50">{t.skip}</a>
      <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur-md">
        <div className="shell flex flex-wrap items-center justify-between gap-x-4 sm:h-16 sm:flex-nowrap">
          <a href="#top" className="flex h-14 items-center font-bold tracking-tight sm:mr-auto" aria-label={`${profile.name}, ${t.backToTop}`}>
            <span className="hidden sm:inline">{profile.name}</span>
            <span className="sm:hidden">NWYW</span>
          </a>
          <nav aria-label={t.sections} className="order-last -mx-2 flex w-full text-sm text-muted sm:order-none sm:mx-0 sm:w-auto">
            {([[t.nav.projects, '#projects'], [t.nav.timeline, '#timeline'], [t.nav.skills, '#skills']]).map(([label, href]) => (
              <a key={href} href={href} className="px-1.5 py-2.5 transition-colors hover:text-fg sm:px-3">{label}</a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <SoundToggle />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="main" className="relative z-10">
        <Hero />
        <Manifesto />
        <Projects />
        <Timeline />
        <Skills />
        <Contact />
      </main>
      <footer className="relative z-10 border-t border-line pb-8 pt-14">
        <div className="shell flex flex-col items-center gap-3 text-center">
          <CatEyes className="w-28" />
          <p className="font-mono text-xs text-muted">{t.eyesNote}</p>
        </div>
        <div className="shell mt-10 font-mono text-xs text-muted">© {new Date().getFullYear()} {profile.name} · Hildesheim, {t.country}</div>
      </footer>
    </MotionConfig>
  )
}
