import { motion, useMotionValue, useTransform } from 'framer-motion'
import { profile } from '../data'
import { useLang } from '../i18n'

const bars = [...'NANN WUTT YEE WIN'].map((ch, i) => 1 + ((ch.charCodeAt(0) + i) % 3))

/** A staff badge on a lanyard. Drag it; it swings back. */
export default function Badge() {
  const { t } = useLang()
  const x = useMotionValue(0), y = useMotionValue(0)
  const rotate = useTransform(x, [-180, 180], [-10, 10])
  const x2 = useTransform(x, (v) => 130 + v)
  const y2 = useTransform(y, (v) => 96 + v)
  return (
    <div className="relative mx-auto h-[33rem] w-[260px] select-none">
      <span aria-hidden className="absolute -top-[1200px] left-[125px] hidden h-[1240px] w-[10px] bg-accent lg:block" />
      <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        <motion.line x1={130} y1={-40} x2={x2} y2={y2} stroke="var(--accent)" strokeWidth={10} strokeLinecap="round" />
      </svg>
      <motion.div drag dragSnapToOrigin dragElastic={0.22} dragMomentum={false} whileDrag={{ scale: 1.02 }}
        transition={{ type: 'spring', stiffness: 120, damping: 7 }}
        data-cursor={t.cursor.badge}
        style={{ x, y, rotate, transformOrigin: '50% 0' }}
        className="absolute left-0 top-[96px] w-[260px] cursor-grab touch-none rounded-2xl border border-line-hi bg-surface p-3 shadow-[0_30px_50px_-24px_rgba(0,0,0,0.65)] active:cursor-grabbing">
        <div className="mx-auto -mt-5 mb-3 h-3 w-14 rounded-full border border-line-hi bg-bg" aria-hidden />
        <img src={profile.photo} width={457} height={565} alt={t.badge.alt} draggable={false}
          className="aspect-[4/5] w-full rounded-lg object-cover grayscale transition-[filter] duration-500 hover:grayscale-0" />
        <p className="mt-3 text-lg font-bold leading-tight tracking-tight">Nann Wutt<br />Yee Win</p>
        <p className="mt-1 font-mono text-[11px] text-accent">{t.badge.role}</p>
        <div className="mt-3 flex h-8 items-stretch gap-[2px]" aria-hidden>
          {bars.map((b, i) => <span key={i} className="bg-fg" style={{ width: b * 2 }} />)}
        </div>
        <p className="mt-2 flex justify-between font-mono text-[10px] text-muted"><span>{t.badge.access}</span></p>
        <p className="font-mono text-[10px] text-muted">{t.badge.valid}</p>
      </motion.div>
    </div>
  )
}
