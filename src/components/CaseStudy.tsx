import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import type { Project } from '../data'
import { useLang } from '../i18n'
import DemoPlayer from '../demos/DemoPlayer'
import { demos } from '../demos/registry'

interface Props { project: Project; prev?: Project; next?: Project; onClose: () => void; onGo: (id: string) => void }

/** A full-screen case study that opens like a film: a thin slit of light widens into the page. */
export default function CaseStudy({ project: p, prev, next, onClose, onGo }: Props) {
  const { t } = useLang()
  const [tab, setTab] = useState<'model' | 'video'>('model')
  const ref = useRef<HTMLDialogElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  useEffect(() => { if (!ref.current!.open) ref.current!.showModal() }, [])
  useEffect(() => { setTab('model'); scroller.current?.scrollTo({ top: 0 }) }, [p.id])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return
      if (e.key === 'ArrowRight' && next) onGo(next.id)
      if (e.key === 'ArrowLeft' && prev) onGo(prev.id)
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [next, prev, onGo])

  const slit = 'inset(49.2% 0% 49.2% 0%)'
  return (
    <dialog ref={ref} className="case" aria-labelledby="case-title" onCancel={(e) => { e.preventDefault(); onClose() }}>
      <motion.div initial={{ clipPath: slit }} animate={{ clipPath: 'inset(0% 0% 0% 0%)' }} exit={{ clipPath: slit }}
        transition={{ duration: 0.75, ease: [0.76, 0, 0.18, 1] }} className="h-full bg-bg">
        <div ref={scroller} className="h-full overflow-y-auto overscroll-contain">
          <div className="sticky top-0 z-20 border-b border-line bg-bg/85 backdrop-blur-md">
            <div className="shell flex h-14 items-center justify-between gap-4">
              <button onClick={onClose} autoFocus className="flex min-h-11 items-center gap-2 text-sm font-semibold hover:text-accent"><ArrowLeft size={17} />{t.caseBack}</button>
              {(prev || next) && (
                <div className="flex gap-1 text-sm text-muted">
                  {prev && <button onClick={() => onGo(prev.id)} className="flex min-h-11 items-center gap-2 px-3 hover:text-fg" aria-label={`${t.casePrev}: ${prev.title}`}><ArrowLeft size={16} /><span className="hidden sm:inline">{t.casePrev}</span></button>}
                  {next && <button onClick={() => onGo(next.id)} className="flex min-h-11 items-center gap-2 px-3 hover:text-fg" aria-label={`${t.caseNext}: ${next.title}`}><span className="hidden sm:inline">{t.caseNext}</span><ArrowRight size={16} /></button>}
                </div>
              )}
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.article key={p.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}>
              <header className="shell pb-10 pt-14 sm:pt-20">
                <p className="font-mono text-xs text-muted">{t.categories[p.category]} · {p.date}</p>
                <h2 id="case-title" className="mt-4 text-[clamp(2.75rem,10vw,6rem)] font-extrabold leading-[0.95] tracking-[-0.045em]">{p.title}</h2>
                <div className="mt-7 flex flex-wrap items-end justify-between gap-8">
                  <p className="max-w-2xl text-lg text-muted sm:text-xl">{p.subtitle}</p>
                  {p.metric && (
                    <p className="font-mono"><span className="block text-5xl font-bold leading-none text-accent sm:text-6xl">{p.metric.value}</span><span className="mt-2 block text-xs text-muted">{p.metric.label}</span></p>
                  )}
                </div>
              </header>

              <div className="shell">
                {p.video && (
                  <div role="tablist" className="mb-3 inline-flex gap-1 rounded-lg border border-line p-1 text-sm font-semibold">
                    {([['model', t.demo.model], ['video', t.demo.video]] as const).map(([id, name]) => (
                      <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                        className={`min-h-10 rounded-md px-4 transition-colors ${tab === id ? 'bg-accent text-on-accent' : 'text-muted hover:text-fg'}`}>{name}</button>
                    ))}
                  </div>
                )}
                {tab === 'video' && p.video ? (
                  <iframe className="aspect-video w-full rounded-lg border border-line" src={p.video} title={`${p.title}: ${t.demoVideo}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
                ) : (
                  <div className="max-w-5xl"><DemoPlayer make={demos[p.art]} interactive name={`${p.title}: ${t.demo.model}`} /></div>
                )}
              </div>

              <div className="shell mt-20 sm:mt-28">
                <Row label={t.problem}><p className="max-w-3xl text-xl font-medium leading-snug sm:text-2xl">{p.problem}</p></Row>
                <Row label={t.approach}>
                  <ul className="max-w-3xl space-y-4 text-lg leading-relaxed">
                    {p.approach.map((a) => <li key={a} className="flex gap-4"><span className="mt-3 h-px w-5 shrink-0 bg-accent" aria-hidden />{a}</li>)}
                  </ul>
                </Row>
                <Row label={t.stack}>
                  <ul className="flex flex-wrap gap-2 font-mono text-xs">{p.stack.map((s) => <li key={s} className="rounded-md border border-line-hi px-3 py-2">{s}</li>)}</ul>
                </Row>
                {(p.note || p.links.length > 0) && (
                  <Row label={t.links}>
                    {p.note && <p className="mb-6 max-w-2xl text-muted">{p.note}</p>}
                    <div className="flex flex-wrap gap-3">
                      {p.links.map((l) => <a key={l.href} className="btn" href={l.href} target="_blank" rel="noreferrer">{l.label}<ArrowUpRight size={16} /></a>)}
                    </div>
                  </Row>
                )}
              </div>
            </motion.article>
          </AnimatePresence>

          {next && (
            <button onClick={() => onGo(next.id)} data-cursor={t.caseNext} className="group mt-24 block w-full border-t border-line py-16 text-left transition-colors hover:bg-surface sm:py-24">
              <span className="shell block">
                <span className="font-mono text-xs text-muted">{t.caseNextUp}</span>
                <span className="mt-3 flex items-center justify-between gap-6 text-[clamp(2.25rem,7vw,5rem)] font-bold leading-none tracking-[-0.04em] transition-colors group-hover:text-accent">
                  {next.title}<ArrowRight className="size-[0.6em] shrink-0 transition-transform group-hover:translate-x-3" aria-hidden />
                </span>
              </span>
            </button>
          )}
        </div>
      </motion.div>
    </dialog>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-5 border-t border-line py-10 lg:grid-cols-[14rem_1fr] lg:gap-10 lg:py-14">
      <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-muted">{label}</h3>
      <div>{children}</div>
    </section>
  )
}
