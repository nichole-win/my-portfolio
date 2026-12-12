import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, X } from 'lucide-react'
import type { Project } from '../data'
import { useLang } from '../i18n'
import DemoPlayer from '../demos/DemoPlayer'
import { demos } from '../demos/registry'

export default function CaseStudy({ project: p, onClose }: { project: Project; onClose: () => void }) {
  const { t } = useLang()
  const [tab, setTab] = useState<'model' | 'video'>('model')
  const ref = useRef<HTMLDialogElement>(null)
  // showModal gives focus trapping, Escape and an inert background natively
  useEffect(() => {
    const d = ref.current!
    if (!d.open) d.showModal()
  }, [])

  return (
    <dialog ref={ref} className="case" aria-labelledby="case-title" onCancel={(e) => { e.preventDefault(); onClose() }}>
      <div className="flex h-full justify-end" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <motion.article
          initial={{ x: 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 60, opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="h-full w-full max-w-2xl overflow-y-auto overscroll-contain border-l border-line-hi bg-surface">
          <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-surface px-6 py-3 sm:px-10">
            <span className="font-mono text-xs text-muted">{t.categories[p.category]} · {p.date}</span>
            <button className="btn w-11 !px-0" onClick={onClose} aria-label={t.close} autoFocus><X size={18} /></button>
          </div>
          <div className="px-6 pb-16 pt-8 sm:px-10">
            <h2 id="case-title" className="h-section">{p.title}</h2>
            <p className="mt-3 text-muted">{p.subtitle}</p>

            <div className="mt-8">
              {p.video && (
                <div role="tablist" className="mb-3 flex gap-1 rounded-lg border border-line p-1 text-sm font-semibold">
                  {([['model', t.demo.model], ['video', t.demo.video]] as const).map(([id, name]) => (
                    <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                      className={`min-h-10 flex-1 rounded-md px-3 transition-colors ${tab === id ? 'bg-accent text-on-accent' : 'text-muted hover:text-fg'}`}>{name}</button>
                  ))}
                </div>
              )}
              {tab === 'video' && p.video ? (
                <iframe className="aspect-video w-full rounded-lg border border-line" src={p.video} title={`${p.title}: ${t.demoVideo}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin" />
              ) : (
                <DemoPlayer make={demos[p.art]} interactive name={`${p.title}: ${t.demo.model}`} />
              )}
            </div>

            <Block title={t.problem}><p>{p.problem}</p></Block>
            <Block title={t.approach}>
              <ul className="list-disc space-y-2 pl-5 marker:text-accent">
                {p.approach.map((a) => <li key={a}>{a}</li>)}
              </ul>
            </Block>
            {p.metric && (
              <Block title={t.metric}>
                <p className="font-mono"><span className="text-3xl font-bold text-accent">{p.metric.value}</span> <span className="text-muted">{p.metric.label}</span></p>
              </Block>
            )}
            <Block title={t.stack}>
              <ul className="flex flex-wrap gap-2 font-mono text-xs">
                {p.stack.map((s) => <li key={s} className="rounded-md border border-line px-2.5 py-1.5">{s}</li>)}
              </ul>
            </Block>
            {p.note && <p className="mt-8 rounded-lg border border-line p-4 text-sm text-muted">{p.note}</p>}
            {p.links.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-3">
                {p.links.map((l) => (
                  <a key={l.href} className="btn" href={l.href} target="_blank" rel="noreferrer">{l.label}<ArrowUpRight size={16} /></a>
                ))}
              </div>
            )}
          </div>
        </motion.article>
      </div>
    </dialog>
  )
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-9 border-t border-line pt-6">
      <h3 className="mb-3 font-bold">{title}</h3>
      <div className="leading-relaxed">{children}</div>
    </section>
  )
}
