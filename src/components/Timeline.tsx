import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { useLang } from '../i18n'

/** The log reads oldest to newest. A rail fills as you scroll, and the big year changes with it. */
export default function Timeline() {
  const { t, timeline } = useLang()
  const list = useRef<HTMLOListElement>(null)
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 0.55', 'end 0.55'] })
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 24 })
  const head = useTransform(fill, (v) => `${v * 100}%`)

  useEffect(() => {
    const items = [...(list.current?.querySelectorAll<HTMLElement>('[data-entry]') ?? [])]
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.entry)) }), { rootMargin: '-42% 0px -52% 0px' })
    items.forEach((i) => io.observe(i))
    return () => io.disconnect()
  }, [timeline])

  const cur = timeline[Math.min(active, timeline.length - 1)]
  return (
    <section id="timeline" className="border-t border-line py-24 sm:py-32">
      <div className="shell">
        <h2 className="h-section">{t.story}</h2>

        <div className="mt-12 max-w-3xl">
          <h3 className="text-lg font-bold">{t.journey}</h3>
          <div className="relative mt-6 grid grid-cols-3 gap-4">
            <motion.span aria-hidden className="absolute left-[7px] right-[12%] top-[7px] h-px origin-left bg-accent" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }}
              viewport={{ once: true }} transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }} />
            {t.journeyNodes.map(([place, note]) => (
              <div key={place} className="relative">
                <span className="block size-[15px] rounded-full border-2 border-accent bg-bg" />
                <p className="mt-3 font-bold">{place}</p>
                <p className="font-mono text-xs text-muted">{note}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-20 grid gap-10 lg:grid-cols-[17rem_1fr] lg:gap-16">
          <div className="hidden lg:block">
            <div className="sticky top-32">
              <div className="relative h-[7.5rem] overflow-hidden" aria-hidden>
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.p key={cur.year} initial={{ y: '90%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-90%', opacity: 0 }} transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    className="outline-text font-mono text-[6.5rem] font-extrabold leading-none tracking-tighter">{cur.year}</motion.p>
                </AnimatePresence>
              </div>
              <p className="mt-3 font-mono text-xs uppercase tracking-[0.2em] text-accent">{t.kinds[cur.kind]}</p>
            </div>
          </div>

          <ol ref={list} className="relative pl-8 sm:pl-12">
            <span className="absolute bottom-0 left-0 top-0 w-px bg-line-hi" aria-hidden />
            <motion.span className="absolute left-0 top-0 h-full w-px origin-top bg-accent" style={{ scaleY: fill }} aria-hidden />
            <motion.span className="absolute -left-[5px] size-[11px] rounded-full bg-accent shadow-[0_0_18px_4px_var(--accent)]" style={{ top: head }} aria-hidden />
            {timeline.map((e, i) => (
              <li key={e.title} data-entry={i} className="relative pb-20 last:pb-0">
                <span className={`absolute -left-[37px] top-2.5 size-[9px] rounded-full border transition-colors duration-500 sm:-left-[53px] ${i <= active ? 'border-accent bg-accent' : 'border-line-hi bg-bg'}`} aria-hidden />
                <div className={`transition-opacity duration-500 ${i === active ? 'opacity-100' : 'opacity-60'}`}>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                    <span className="rounded-md border border-line-hi px-2.5 py-1 text-fg">{e.date}</span>
                    <span className="rounded-md bg-surface-hi px-2.5 py-1 uppercase tracking-wider text-accent">{t.kinds[e.kind]}</span>
                  </div>
                  <h3 className="mt-4 text-[clamp(1.5rem,3.2vw,2.4rem)] font-bold leading-tight tracking-[-0.03em]">{e.title}</h3>
                  <p className="mt-1 text-muted">{e.org}</p>
                  {e.points.length > 0 && (
                    <ul className="mt-4 max-w-prose space-y-2 text-sm leading-relaxed text-muted">{e.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
