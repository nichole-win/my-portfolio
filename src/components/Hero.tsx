import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDown, Download, Mail } from 'lucide-react'
import { profile } from '../data'
import { useLang } from '../i18n'
import { GithubIcon, LinkedinIcon } from './icons'
import NodeMesh from './NodeMesh'
import ParticlePortrait from './ParticlePortrait'
import ReactiveText from './ReactiveText'

const rise = (delay: number) => ({
  initial: { y: 16, opacity: 0.001 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] as const },
})

const berlin = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit' }).format(new Date())

export default function Hero() {
  const { t } = useLang()
  const [time, setTime] = useState(berlin)
  const [g, setG] = useState(0)
  useEffect(() => {
    const a = setInterval(() => setTime(berlin()), 15000)
    const b = setInterval(() => setG((i) => (i + 1) % t.hello.length), 2400)
    return () => { clearInterval(a); clearInterval(b) }
  }, [t.hello.length])
  const strong = (i: number) => <strong className="font-bold text-accent">{t.domains[i]}</strong>

  return (
    <section id="top" className="relative overflow-hidden border-b border-line">
      <NodeMesh />
      <div className="shell relative grid min-h-[calc(100svh-4rem)] items-center gap-8 py-10 lg:grid-cols-[1.2fr_1fr]">
        <div className="relative z-20 lg:-mr-28">
          <h1 aria-label={profile.name} className="text-[clamp(3rem,9.5vw,6rem)] font-extrabold leading-[0.98] tracking-[-0.04em]">
            <ReactiveText lines={['Nann Wutt', 'Yee Win']} />
          </h1>
          <motion.p {...rise(0.1)} className="mt-7 max-w-xl text-xl leading-snug sm:text-2xl">
            {t.heroLead}{strong(0)}, {strong(1)}{t.heroJoin}{strong(2)}{t.heroTail}
          </motion.p>
          <motion.p {...rise(0.16)} className="mt-4 max-w-lg leading-relaxed text-muted">{t.heroBody}</motion.p>
          <motion.div {...rise(0.22)} className="mt-8 flex flex-wrap gap-3">
            <a className="btn btn-primary" href="#projects">{t.viewProjects}<ArrowDown size={16} /></a>
            <a className="btn bg-bg" href={profile.cv} download><Download size={16} />{t.downloadCv}</a>
            <a className="btn w-11 bg-bg !px-0" href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub"><GithubIcon /></a>
            <a className="btn w-11 bg-bg !px-0" href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" title="LinkedIn"><LinkedinIcon /></a>
            <a className="btn w-11 bg-bg !px-0" href={`mailto:${profile.email}`} aria-label={t.email} title={t.email}><Mail size={16} /></a>
          </motion.div>
          <motion.div {...rise(0.28)} className="mt-8 flex items-center gap-3 font-mono text-xs text-muted">
            <img src={profile.photo} width={457} height={565} alt="" className="size-10 rounded-full object-cover object-top grayscale transition-[filter] hover:grayscale-0" />
            <span>{t.hereNow} · <span className="text-fg">{time}</span> · 52.15°N 9.95°E</span>
          </motion.div>
        </div>

        <div className="relative mx-auto w-full max-w-[26rem] lg:mx-0 lg:max-w-none lg:justify-self-end lg:w-[min(100%,calc((100svh-11.5rem)*0.644))]">
          <ParticlePortrait src={`${import.meta.env.BASE_URL}portrait.jpg`} label={t.portraitAlt} />
          <div className="mt-2 flex items-baseline justify-between gap-4 font-mono text-xs text-muted">
            <span className="relative inline-block h-5 min-w-24 text-sm font-bold text-accent">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={g} lang={g === 2 ? 'my' : g === 1 ? 'de' : 'en'} className="absolute left-0 top-0 whitespace-nowrap"
                  style={g === 2 ? { fontFamily: '"Noto Sans Myanmar", sans-serif' } : undefined}
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
                  {t.hello[g]}
                </motion.span>
              </AnimatePresence>
            </span>
            <span className="text-right">{t.portraitHint}</span>
          </div>
        </div>
      </div>
    </section>
  )
}
