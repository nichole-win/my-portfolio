import { useRef } from 'react'
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { useLang } from '../i18n'

function Word({ children, i, n, p, hl }: { children: string; i: number; n: number; p: MotionValue<number>; hl: boolean }) {
  const opacity = useTransform(p, [i / n, (i + 1.2) / n], [0.16, 1])
  return <motion.span style={{ opacity }} className={hl ? 'text-accent' : ''}>{children} </motion.span>
}

/** Words light up as you scroll past them. */
export default function Manifesto() {
  const { t } = useLang()
  const ref = useRef<HTMLParagraphElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.55'] })
  const words = t.manifesto.split(' ').map((w) => ({ w: w.replace(/\*/g, ''), hl: w.includes('*') }))
  return (
    <section className="border-b border-line py-28 sm:py-40">
      <div className="shell">
        <p ref={ref} className="max-w-4xl text-[clamp(1.6rem,4.2vw,3.25rem)] font-bold leading-[1.18] tracking-[-0.03em]">
          {words.map((x, i) => <Word key={i} i={i} n={words.length} p={scrollYProgress} hl={x.hl}>{x.w}</Word>)}
        </p>
      </div>
    </section>
  )
}
