import { motion } from 'framer-motion'
import { ArrowDown, Download, Mail } from 'lucide-react'
import { profile } from '../data'
import { GithubIcon, LinkedinIcon } from './icons'
import NodeMesh from './NodeMesh'

const rise = (delay: number) => ({
  initial: { y: 16, opacity: 0.001 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] as const },
})

export default function Hero() {
  return (
    <section id="top" className="relative border-b border-line">
      <NodeMesh />
      <div className="shell relative grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.6fr_1fr] lg:py-28">
        <div>
          <motion.h1 {...rise(0)} className="text-[clamp(2.75rem,8vw,5.25rem)] font-extrabold leading-[1.02] tracking-[-0.04em]">
            Nann Wutt <br className="hidden sm:block" />Yee Win
          </motion.h1>
          <motion.p {...rise(0.08)} className="mt-7 max-w-xl text-xl leading-snug sm:text-2xl">
            I work where <strong className="font-bold text-accent">Data Analytics</strong>,{' '}
            <strong className="font-bold text-accent">Cyber Security</strong> and{' '}
            <strong className="font-bold text-accent">Trustworthy AI</strong> meet.
          </motion.p>
          <motion.p {...rise(0.14)} className="mt-4 max-w-xl leading-relaxed text-muted">
            MSc Data Analytics student at the University of Hildesheim with a cyber security degree. I build compliance tooling, AR safety training and machine learning experiments, and study how AI should be governed.
          </motion.p>
          <motion.div {...rise(0.2)} className="mt-9 flex flex-wrap gap-3">
            <a className="btn btn-primary" href="#projects">View Projects<ArrowDown size={16} /></a>
            <a className="btn bg-bg" href={profile.cv} download><Download size={16} />Download CV</a>
            <a className="btn w-11 bg-bg !px-0" href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub"><GithubIcon /></a>
            <a className="btn w-11 bg-bg !px-0" href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" title="LinkedIn"><LinkedinIcon /></a>
            <a className="btn w-11 bg-bg !px-0" href={`mailto:${profile.email}`} aria-label="Email" title="Email"><Mail size={16} /></a>
          </motion.div>
        </div>
        <motion.figure {...rise(0.16)} className="w-full max-w-xs justify-self-center rounded-2xl border border-line-hi bg-surface p-2 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)] lg:justify-self-end">
          <img src={profile.photo} width={457} height={565} alt="Portrait of Nann Wutt Yee Win" fetchPriority="high" className="aspect-[4/5] w-full rounded-lg object-cover" />
          <figcaption className="flex flex-wrap justify-between gap-x-4 px-2 pb-1 pt-3 font-mono text-xs text-muted">
            <span>Hildesheim, DE</span>
            <span>MSc, since 2026</span>
          </figcaption>
        </motion.figure>
      </div>
    </section>
  )
}
