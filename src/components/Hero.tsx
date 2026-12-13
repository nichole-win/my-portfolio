import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDown, Download, Mail } from 'lucide-react'
import { profile } from '../data'
import { useLang } from '../i18n'
import { GithubIcon, LinkedinIcon } from './icons'
import Gargantua from './Gargantua'
import ParticlePortrait from './ParticlePortrait'
import ReactiveText from './ReactiveText'
import { BlackCat } from './Cat'

const rise = (delay: number) => ({
  initial: { y: 16, opacity: 0.001 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] as const },
})

const berlin = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit' }).format(new Date())

export default function Hero() {
  const { t } = useLang()
  const stage = useRef<HTMLDivElement>(null)
  const [time, setTime] = useState(berlin)
  const [g, setG] = useState(0)
  useEffect(() => {
    const a = setInterval(() => setTime(berlin()), 15000)
    const b = setInterval(() => setG((i) => (i + 1) % t.hello.length), 2400)
    return () => { clearInterval(a); clearInterval(b) }
  }, [t.hello.length])
  const motto = (() => {
    const re = new RegExp(`(${t.mottoHi.join('|')})`, 'g')
    return <>“{t.motto.split(re).map((part, i) => (t.mottoHi.includes(part) ? <span key={i} className="text-accent">{part}</span> : part))}”</>
  })()
  const strong = (i: number) => <strong className="font-semibold text-fg">{t.domains[i]}</strong>

  return (
    <section id="top" className="relative overflow-hidden border-b border-line">
      <Gargantua target={stage} />
      <div className="shell relative flex min-h-[calc(100svh-4rem)] flex-col pb-5 pt-6">
        <motion.p {...rise(0)} className="flex justify-between gap-3 font-mono text-[9px] uppercase tracking-[0.12em] text-muted sm:text-xs sm:tracking-[0.3em]">
          {t.domains.map((d) => <span key={d}>{d}</span>)}
        </motion.p>

        <div className="relative flex flex-1 flex-col items-center justify-end">
          <div ref={stage} className="relative z-10 mt-6 w-[min(78vw,21rem)] lg:mt-3 lg:w-[min(36vw,calc((100svh-19rem)*0.644))]">
            <ParticlePortrait src={`${import.meta.env.BASE_URL}portrait.jpg`} label={t.portraitAlt} />
          </div>

          <motion.blockquote {...rise(0.1)} className="absolute left-0 top-4 z-20 hidden max-w-[27rem] text-[clamp(2.2rem,3.9vw,3.6rem)] font-extrabold leading-[1.04] tracking-[-0.04em] [text-shadow:0_2px_30px_var(--bg)] lg:block">
            {motto}
          </motion.blockquote>

          <div className="relative z-20 -mt-12 w-full lg:absolute lg:inset-x-0 lg:bottom-3 lg:mt-0 lg:flex lg:items-end lg:justify-between lg:gap-10">
            <div>
              <h1 aria-label={profile.name} className="text-[clamp(2.7rem,8.6vw,6rem)] font-extrabold leading-[0.95] tracking-[-0.045em] [text-shadow:0_2px_36px_var(--bg),0_0_8px_var(--bg)]">
                <ReactiveText lines={['Nann Wutt', 'Yee Win']} />
              </h1>
              <motion.blockquote {...rise(0.1)} className="mt-6 max-w-md text-[clamp(1.7rem,7vw,2.3rem)] font-extrabold leading-[1.08] tracking-[-0.035em] lg:hidden">{motto}</motion.blockquote>
            </div>
            <div className="mt-6 max-w-[21rem] lg:mt-0 lg:pb-2">
              <motion.p {...rise(0.15)} className="text-base leading-snug text-muted">
                {t.heroLead}{strong(0)}, {strong(1)}{t.heroJoin}{strong(2)}{t.heroTail}
              </motion.p>
              <motion.p {...rise(0.2)} className="mt-3 text-sm leading-relaxed text-muted">{t.heroBody}</motion.p>
              <motion.div {...rise(0.26)} className="mt-5 flex flex-wrap gap-2.5">
                <a className="btn btn-primary" href="#projects">{t.viewProjects}<ArrowDown size={16} /></a>
                <a className="btn bg-bg" href={profile.cv} download><Download size={16} />{t.downloadCv}</a>
                <a className="btn w-11 bg-bg !px-0" href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub"><GithubIcon /></a>
                <a className="btn w-11 bg-bg !px-0" href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" title="LinkedIn"><LinkedinIcon /></a>
                <a className="btn w-11 bg-bg !px-0" href={`mailto:${profile.email}`} aria-label={t.email} title={t.email}><Mail size={16} /></a>
              </motion.div>
            </div>
          </div>
        </div>

        <motion.div {...rise(0.34)} className="relative z-20 mt-8 flex items-center gap-3 pr-24 font-mono text-xs text-muted">
          <img src={profile.photo} width={457} height={565} alt="" className="size-10 shrink-0 rounded-full object-cover object-top grayscale transition-[filter] hover:grayscale-0" />
          <span>{t.hereNow} · <span className="text-fg">{time}</span> · 52.15°N 9.95°E</span>
          <span className="relative ml-2 hidden h-5 min-w-20 text-sm font-bold text-accent sm:inline-block">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={g} lang={g === 2 ? 'my' : g === 1 ? 'de' : 'en'} className="absolute left-0 top-0 whitespace-nowrap"
                style={g === 2 ? { fontFamily: '"Noto Sans Myanmar", sans-serif' } : undefined}
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
                {t.hello[g]}
              </motion.span>
            </AnimatePresence>
          </span>
        </motion.div>
        <BlackCat className="absolute bottom-0 right-0 z-30 w-[5.5rem] sm:w-32" />
      </div>
    </section>
  )
}
