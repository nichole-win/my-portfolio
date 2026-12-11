import { useEffect, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { Download, Mail, Moon, Sun } from 'lucide-react'
import { profile } from './data'
import { useLang } from './i18n'
import { GithubIcon, LinkedinIcon } from './components/icons'
import Hero from './components/Hero'
import Projects from './components/Projects'
import Timeline from './components/Timeline'
import Skills from './components/Skills'
import Reveal from './components/Reveal'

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
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0a0a0c' : '#f8f9fb')
    try { localStorage.setItem('theme', theme) } catch { /* storage blocked */ }
  }, [theme])
  const { t } = useLang()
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
      <a href="#main" className="btn btn-primary sr-only focus:not-sr-only focus:!fixed focus:left-4 focus:top-4 focus:z-50">{t.skip}</a>
      <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur-md">
        <div className="shell flex flex-wrap items-center justify-between gap-x-4 sm:h-16 sm:flex-nowrap">
          <a href="#top" className="flex h-14 items-center font-bold tracking-tight sm:mr-auto" aria-label={`${profile.name}, ${t.backToTop}`}>
            <span className="hidden sm:inline">{profile.name}</span>
            <span className="sm:hidden">NWYW</span>
          </a>
          <nav aria-label={t.sections} className="order-last -mx-2 flex w-full text-sm text-muted sm:order-none sm:mx-0 sm:w-auto">
            {([[t.nav.projects, '#projects'], [t.nav.timeline, '#timeline'], [t.nav.skills, '#skills']]).map(([label, href]) => (
              <a key={href} href={href} className="px-2 py-2.5 transition-colors hover:text-fg sm:px-3">{label}</a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="main" className="relative z-10">
        <Hero />
        <Projects />
        <Timeline />
        <Skills />
        <section id="contact" className="border-t border-line py-24 sm:py-32">
          <Reveal className="shell">
            <h2 className="h-section max-w-2xl">{t.contactHeading}</h2>
            <a href={`mailto:${profile.email}`} className="link mt-6 inline-block break-all font-mono text-lg text-accent sm:text-2xl">{profile.email}</a>
            <div className="mt-10 flex flex-wrap gap-3">
              <a className="btn btn-primary" href={`mailto:${profile.email}`}><Mail size={16} />{t.emailMe}</a>
              <a className="btn" href={profile.cv} download><Download size={16} />{t.downloadCv}</a>
              <a className="btn" href={profile.github} target="_blank" rel="noreferrer"><GithubIcon />GitHub</a>
              <a className="btn" href={profile.linkedin} target="_blank" rel="noreferrer"><LinkedinIcon />LinkedIn</a>
            </div>
          </Reveal>
        </section>
      </main>
      <footer className="relative z-10 border-t border-line py-8">
        <div className="shell font-mono text-xs text-muted">© {new Date().getFullYear()} {profile.name} · Hildesheim, {t.country}</div>
      </footer>
    </MotionConfig>
  )
}
