import { motion } from 'framer-motion'
import { useLang } from '../i18n'
import Reveal from './Reveal'

export default function Motto() {
  const { t } = useLang()
  return (
    <section className="border-t border-line py-24 sm:py-36">
      <div className="shell grid gap-16 lg:grid-cols-[1.5fr_1fr] lg:gap-20">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">{t.mottoLabel}</p>
          <blockquote className="mt-6 text-[clamp(2.1rem,5.8vw,4.75rem)] font-extrabold leading-[1.02] tracking-[-0.045em]">“{t.motto}”</blockquote>
        </Reveal>

        <Reveal className="space-y-10">
          <div className="rounded-xl border border-line-hi bg-surface p-5 font-mono text-xs">
            <p className="text-muted">{t.settingsTitle}</p>
            <ul className="mt-5 space-y-4">
              {t.settings.map(([name, pct]) => (
                <li key={name}>
                  <div className="flex justify-between text-fg"><span>{name}</span><span>{pct}%</span></div>
                  <div className="mt-2 h-1.5 rounded-full bg-line"><motion.div className="h-full rounded-full bg-accent" initial={{ width: 0 }} whileInView={{ width: `${pct}%` }}
                    viewport={{ once: true }} transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }} /></div>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-muted">{t.settingsNote}</p>
          </div>

          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">{t.onRepeat}</p>
            <ul className="mt-4 space-y-3">
              {t.tickets.map(([film, why]) => (
                <li key={film} className="flex overflow-hidden rounded-lg border border-line-hi bg-surface">
                  <div className="flex-1 p-4"><p className="text-xl font-bold tracking-tight">{film}</p><p className="mt-1 text-sm text-muted">{why}</p></div>
                  <div className="flex w-14 shrink-0 items-center justify-center border-l border-dashed border-line-hi font-mono text-[10px] tracking-[0.2em] text-accent [writing-mode:vertical-rl]">{t.admit}</div>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
