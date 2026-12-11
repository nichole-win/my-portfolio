import { useEffect, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { Download, Mail, Moon, Sun } from 'lucide-react'
import { profile } from './data'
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
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <button className="btn w-11 !px-0" onClick={() => setTheme(next)} aria-label={`Switch to ${next} mode`}>
      {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  )
}

export default function App() {
  useSpotlight()
  return (
    <MotionConfig reducedMotion="user">
      <div className="spotlight" aria-hidden />
      <a href="#main" className="btn btn-primary sr-only focus:not-sr-only focus:!fixed focus:left-4 focus:top-4 focus:z-50">Skip to content</a>
      <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur-md">
        <div className="shell flex h-16 items-center justify-between gap-4">
          <a href="#top" className="font-bold tracking-tight" aria-label={`${profile.name}, back to top`}>
            <span className="hidden sm:inline">{profile.name}</span>
            <span className="sm:hidden">NWYW</span>
          </a>
          <div className="flex items-center gap-1 sm:gap-6">
            <nav aria-label="Sections" className="flex text-sm text-muted">
              {[['Projects', '#projects'], ['Timeline', '#timeline'], ['Skills', '#skills']].map(([label, href]) => (
                <a key={href} href={href} className="px-1.5 py-3 transition-colors hover:text-fg sm:px-3">{label}</a>
              ))}
            </nav>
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
            <h2 className="h-section max-w-2xl">Working on data, security or accountable AI? Write to me.</h2>
            <a href={`mailto:${profile.email}`} className="link mt-6 inline-block break-all font-mono text-lg text-accent sm:text-2xl">{profile.email}</a>
            <div className="mt-10 flex flex-wrap gap-3">
              <a className="btn btn-primary" href={`mailto:${profile.email}`}><Mail size={16} />Email me</a>
              <a className="btn" href={profile.cv} download><Download size={16} />Download CV</a>
              <a className="btn" href={profile.github} target="_blank" rel="noreferrer"><GithubIcon />GitHub</a>
              <a className="btn" href={profile.linkedin} target="_blank" rel="noreferrer"><LinkedinIcon />LinkedIn</a>
            </div>
          </Reveal>
        </section>
      </main>
      <footer className="relative z-10 border-t border-line py-8">
        <div className="shell font-mono text-xs text-muted">© {new Date().getFullYear()} {profile.name} · Hildesheim, Germany</div>
      </footer>
    </MotionConfig>
  )
}
