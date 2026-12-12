import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { categories } from '../data'
import { useLang } from '../i18n'
import DemoPlayer from '../demos/DemoPlayer'
import { demos } from '../demos/registry'
import CaseStudy from './CaseStudy'
import Reveal from './Reveal'

// Column spans on a 12-column grid, so every filter fills complete rows.
const spans: Record<number, string[]> = {
  1: ['12'],
  2: ['7', '5'],
  4: ['7', '5', '5', '7'],
  7: ['7', '5', '4', '4', '4', '7', '5'],
}
const spanClass: Record<string, string> = {
  '12': 'lg:col-span-12', '7': 'lg:col-span-7', '5': 'lg:col-span-5', '4': 'lg:col-span-4',
}

export default function Projects() {
  const [filter, setFilter] = useState<(typeof categories)[number]>('All')
  const { t, projects } = useLang()
  const [openId, setOpenId] = useState<string | null>(null)
  const open = projects.find((p) => p.id === openId)
  const opener = useRef<HTMLElement | null>(null)
  const shown = projects.filter((p) => filter === 'All' || p.category === filter)

  return (
    <section id="projects" className="py-24 sm:py-32">
      <div className="shell">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="h-section">{t.projectsHeading}</h2>
            <p className="mt-3 text-muted">{t.projectsIntro2}</p>
          </div>
          <div role="group" aria-label={t.filterLabel} className="flex flex-wrap gap-1 rounded-lg border border-line p-1">
            {categories.map((c) => (
              <button key={c} onClick={() => setFilter(c)} aria-pressed={filter === c}
                className={`relative min-h-10 rounded-md px-3 text-sm font-semibold transition-colors ${filter === c ? 'text-on-accent' : 'text-muted hover:text-fg'}`}>
                {filter === c && <motion.span layoutId="chip" className="absolute inset-0 rounded-md bg-accent" transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} />}
                <span className="relative">{t.categories[c]}</span>
              </button>
            ))}
          </div>
        </Reveal>

        <p className="sr-only" aria-live="polite">{shown.length} {t.shown}</p>
        <ul className="mt-10 grid gap-3 md:grid-cols-2 lg:grid-cols-12">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((p, i) => {
              const span = spans[shown.length][i]
              const odd = shown.length % 2 === 1 && i === 0
              return (
                <motion.li key={p.id} layout
                  initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className={`${spanClass[span]} ${odd ? 'md:col-span-2' : ''}`}>
                  <motion.button
                    whileHover={{ y: -3 }} whileTap={{ scale: 0.99 }}
                    onClick={(e) => { opener.current = e.currentTarget; setOpenId(p.id) }}
                    aria-haspopup="dialog" data-cursor={t.cursor.open}
                    className="group flex h-full w-full flex-col overflow-hidden rounded-xl border border-line bg-surface text-left transition-colors hover:border-line-hi hover:bg-surface-hi">
                    <div className="p-3 pb-0"><DemoPlayer make={demos[p.art]} interactive={false} name={`${p.title}: ${t.demo.live}`} /></div>
                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex items-start justify-between gap-4">
                        <h3 className="text-xl font-bold tracking-tight">{p.title}</h3>
                        <ArrowUpRight size={18} className="mt-1 shrink-0 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden />
                      </div>
                      <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted">{p.summary}</p>
                      <div className="mt-auto flex flex-wrap items-baseline justify-between gap-2 pt-6 font-mono text-xs text-muted">
                        {p.metric ? <span><b className="text-base text-accent">{p.metric.value}</b> {p.metric.label}</span> : <span>{t.categories[p.category]}</span>}
                        <span>{p.date}</span>
                      </div>
                    </div>
                  </motion.button>
                </motion.li>
              )
            })}
          </AnimatePresence>
        </ul>
      </div>
      <AnimatePresence onExitComplete={() => opener.current?.focus()}>
        {open && <CaseStudy key={open.id} project={open} onClose={() => setOpenId(null)} />}
      </AnimatePresence>
    </section>
  )
}
