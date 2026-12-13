import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { categories, type Project } from '../data'
import { useLang } from '../i18n'
import { useMedia } from '../hooks'
import DemoPlayer from '../demos/DemoPlayer'
import { demos } from '../demos/registry'
import CaseStudy from './CaseStudy'
import Reveal from './Reveal'

/** A live demo that trails the cursor while you point at a project title. */
function HoverPreview({ project }: { project: Project | null }) {
  const x = useMotionValue(-999), y = useMotionValue(-999)
  const sx = useSpring(x, { stiffness: 240, damping: 26 }), sy = useSpring(y, { stiffness: 240, damping: 26 })
  const { t } = useLang()
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const w = 360
      x.set(e.clientX + 36 + w > innerWidth ? e.clientX - w - 36 : e.clientX + 36)
      y.set(Math.min(Math.max(e.clientY - 120, 8), innerHeight - 270))
    }
    addEventListener('pointermove', move, { passive: true })
    return () => removeEventListener('pointermove', move)
  }, [x, y])
  return (
    <AnimatePresence>
      {project && (
        <motion.div key={project.id} style={{ x: sx, y: sy }} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.94 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none fixed left-0 top-0 z-40 w-[22.5rem] rounded-xl shadow-[0_30px_70px_-20px_rgba(0,0,0,0.7)]">
          <DemoPlayer make={demos[project.art]} interactive={false} name={`${project.title}: ${t.demo.live}`} />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function Projects() {
  const { t, projects } = useLang()
  const fine = useMedia('(hover: hover) and (pointer: fine)')
  const [filter, setFilter] = useState<(typeof categories)[number]>('All')
  const [openId, setOpenId] = useState<string | null>(null)
  const [hover, setHover] = useState<Project | null>(null)
  const opener = useRef<HTMLElement | null>(null)
  const count = (c: (typeof categories)[number]) => projects.filter((p) => c === 'All' || p.category === c).length
  const shown = projects.filter((p) => filter === 'All' || p.category === filter)
  const open = projects.find((p) => p.id === openId)
  const at = shown.findIndex((p) => p.id === openId)

  return (
    <section id="projects" className="py-24 sm:py-32">
      <div className="shell">
        <Reveal>
          <h2 className="h-section">{t.projectsHeading}</h2>
          <p className="mt-3 text-muted">{fine ? t.projectsIntroFine : t.projectsIntroTouch}</p>
        </Reveal>

        <div role="group" aria-label={t.filterLabel} className="mt-10 flex flex-wrap gap-x-7 gap-y-2 border-b border-line">
          {categories.map((c) => (
            <button key={c} onClick={() => setFilter(c)} aria-pressed={filter === c}
              className={`relative min-h-11 pb-3 pt-2 text-sm font-semibold transition-colors ${filter === c ? 'text-fg' : 'text-muted hover:text-fg'}`}>
              {t.categories[c]} <span className="ml-1 font-mono text-xs text-muted">{count(c)}</span>
              {filter === c && <motion.span layoutId="tab" className="absolute inset-x-0 -bottom-px h-0.5 bg-accent" transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} />}
            </button>
          ))}
        </div>

        <p className="sr-only" aria-live="polite">{shown.length} {t.shown}</p>
        <motion.ul key={filter} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }} className="index" onPointerLeave={() => setHover(null)}>
          {shown.map((p) => (
            <li key={p.id} className="row border-b border-line" onPointerEnter={() => fine && setHover(p)}>
              <button onClick={(e) => { opener.current = e.currentTarget; setHover(null); setOpenId(p.id) }} aria-haspopup="dialog" data-cursor={t.cursor.open}
                className="group grid w-full grid-cols-[1fr_auto] items-center gap-x-8 gap-y-5 py-7 text-left sm:py-10">
                <span>
                  <span className="block text-[clamp(2rem,5.4vw,4.75rem)] font-bold leading-[1.02] tracking-[-0.04em] transition-[transform,color] duration-500 [transition-timing-function:cubic-bezier(.16,1,.3,1)] group-hover:translate-x-3 group-hover:text-accent">{p.title}</span>
                  <span className="mt-3 block max-w-2xl text-sm text-muted sm:text-base">{p.subtitle}</span>
                  <span className="mt-2 block font-mono text-xs text-muted sm:hidden">{p.date}</span>
                </span>
                <span className="hidden items-start gap-5 text-right font-mono text-xs text-muted sm:flex">
                  <span>
                    {p.metric && <b className="block text-base text-accent">{p.metric.value}</b>}
                    {p.metric ? p.metric.label : t.categories[p.category]}
                    <span className="mt-1 block">{p.date}</span>
                  </span>
                  <ArrowUpRight size={22} className="mt-0.5 text-fg transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent" aria-hidden />
                </span>
                {!fine && <span className="col-span-2 block"><DemoPlayer make={demos[p.art]} interactive={false} name={`${p.title}: ${t.demo.live}`} /></span>}
              </button>
            </li>
          ))}
        </motion.ul>
      </div>
      {fine && <HoverPreview project={openId ? null : hover} />}
      <AnimatePresence onExitComplete={() => opener.current?.focus()}>
        {open && (
          <CaseStudy key="case" project={open} onClose={() => setOpenId(null)}
            prev={shown.length > 1 ? shown[(at + shown.length - 1) % shown.length] : undefined}
            next={shown.length > 1 ? shown[(at + 1) % shown.length] : undefined}
            onGo={(id) => setOpenId(id)} />
        )}
      </AnimatePresence>
    </section>
  )
}
