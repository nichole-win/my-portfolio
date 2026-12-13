import { useEffect, useRef, useState, type RefObject } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import { useLang } from '../i18n'

const EYE = 'M-13 0Q0-12 13 0Q0 12-13 0Z'

/** Pupils follow the pointer; every few seconds the eyes blink. */
function useEyes(ref: RefObject<SVGSVGElement | null>) {
  useEffect(() => {
    const svg = ref.current!
    const eyes = [...svg.querySelectorAll<SVGGElement>('[data-eye]')]
    const head = svg.querySelector<SVGGElement>('[data-head]')
    const move = (e: PointerEvent) => {
      if (head) {
        const r = svg.getBoundingClientRect()
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.4)
        const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 400)
        head.style.transform = `rotate(${(dx / d) * 7 * k}deg) translateY(${(dy / d) * 2 * k}px)`
      }
      eyes.forEach((eye) => {
        const r = eye.getBoundingClientRect()
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2)
        const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260)
        eye.querySelector<SVGElement>('[data-pupil]')!.style.transform = `translate(${(dx / d) * 4.5 * k}px, ${(dy / d) * 2.2 * k}px)`
      })
    }
    let timer = 0
    const blink = () => {
      eyes.forEach((e) => e.classList.add('blink'))
      setTimeout(() => eyes.forEach((e) => e.classList.remove('blink')), 150)
      timer = window.setTimeout(blink, 2500 + Math.random() * 4500)
    }
    timer = window.setTimeout(blink, 2000)
    addEventListener('pointermove', move, { passive: true })
    return () => { removeEventListener('pointermove', move); clearTimeout(timer) }
  }, [ref])
}

const Eye = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g data-eye>
      <path d={EYE} fill="#f3b23c" />
      <ellipse data-pupil rx="2.6" ry="8.5" fill="#0a0807" />
    </g>
  </g>
)

/** Just the eyes, glowing in the dark. */
export function CatEyes({ className = '' }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null)
  useEyes(ref)
  return (
    <svg ref={ref} viewBox="0 0 140 50" aria-hidden className={className} style={{ filter: 'drop-shadow(0 0 8px rgba(243,178,60,0.8))' }}>
      <Eye x={36} y={25} s={1.35} /><Eye x={104} y={25} s={1.35} />
    </svg>
  )
}

/** A sitting black cat. Pet it, drag it, or leave it alone long enough and it falls asleep. */
export function BlackCat({ className = '' }: { className?: string }) {
  const { t } = useLang()
  const ref = useRef<SVGSVGElement>(null)
  useEyes(ref)
  const [say, setSay] = useState('')
  const [wag, setWag] = useState(false)
  const [hop, setHop] = useState(false)
  const [asleep, setAsleep] = useState(false)
  const [hearts, setHearts] = useState<number[]>([])
  const touched = useRef(false), pets = useRef(0), moved = useRef(false), idle = useRef(0), sleeping = useRef(false)
  const timers = useRef<number[]>([])
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)) }
  const speak = (msg: string, ms = 2000) => { setSay(msg); later(() => setSay((s) => (s === msg ? '' : s)), ms) }

  const wake = () => {
    window.clearTimeout(idle.current)
    if (sleeping.current) { sleeping.current = false; setAsleep(false) }
    idle.current = window.setTimeout(() => { sleeping.current = true; setAsleep(true); setSay('') }, 14000)
  }
  useEffect(() => {
    wake()
    addEventListener('pointermove', wake, { passive: true }); addEventListener('scroll', wake, { passive: true })
    return () => { removeEventListener('pointermove', wake); removeEventListener('scroll', wake); clearTimeout(idle.current); timers.current.forEach(clearTimeout) }
  }, [])
  useEffect(() => {
    ref.current?.querySelectorAll('[data-eye]').forEach((e) => e.classList.toggle('shut', asleep))
  }, [asleep])

  useEffect(() => {
    const hint = () => {
      if (touched.current || sleeping.current) return
      setWag(true); setHop(true)
      later(() => { setWag(false); setHop(false) }, 900)
    }
    later(() => { if (!touched.current) speak(t.catHint, 2600) }, 3500)
    later(hint, 2000)
    const every = setInterval(hint, 6500)
    return () => clearInterval(every)
  }, [t.catHint])

  const pet = () => {
    if (moved.current) return
    wake()
    touched.current = true
    pets.current++
    const m = t.catMilestones.find(([n]) => n === pets.current)
    speak(m ? m[1] : t.catSays[Math.floor(Math.random() * t.catSays.length)], m ? 2800 : 1900)
    setWag(true); setHop(true); later(() => { setWag(false); setHop(false) }, 800)
    const id = Date.now() + Math.random()
    setHearts((h) => [...h.slice(-4), id]); later(() => setHearts((h) => h.filter((x) => x !== id)), 1300)
  }

  return (
    <motion.div className={`${className} touch-none`} drag dragSnapToOrigin dragElastic={0.35} dragMomentum={false}
      onDragStart={() => { moved.current = true; wake(); speak(t.catDrag[Math.floor(Math.random() * t.catDrag.length)], 1800) }}
      onDragEnd={() => { setTimeout(() => { moved.current = false }, 0); setWag(true); later(() => setWag(false), 800) }}
      whileDrag={{ scale: 1.08, rotate: -4 }}>
      {say && <span role="status" className="absolute -top-9 right-0 whitespace-nowrap rounded-md border border-line-hi bg-surface px-2.5 py-1 font-mono text-xs text-fg">{say}</span>}
      <AnimatePresence>
        {hearts.map((id, i) => (
          <motion.span key={id} aria-hidden className="pointer-events-none absolute left-1/2 top-1 text-accent" initial={{ opacity: 1, y: 0, x: (i % 2 ? 1 : -1) * 6 }}
            animate={{ opacity: 0, y: -70, x: (i % 2 ? 1 : -1) * (14 + i * 5) }} exit={{ opacity: 0 }} transition={{ duration: 1.2, ease: 'easeOut' }}>
            <Heart size={16} fill="currentColor" />
          </motion.span>
        ))}
      </AnimatePresence>
      {asleep && <span aria-hidden className="zz pointer-events-none absolute -top-6 right-2 font-mono text-sm text-accent">z<i>z</i><b>z</b></span>}
      <button onClick={pet} aria-label={t.petCat} className={`block w-full ${hop ? 'hop' : ''}`}>
        <svg ref={ref} viewBox="0 0 220 250" aria-hidden className="block w-full" style={{ filter: 'drop-shadow(0 0 7px rgba(243,178,60,0.16))' }}>
          <path className={`tail ${wag ? 'wag' : ''}`} d="M152 236C208 236 216 170 190 142" fill="none" stroke="var(--cat)" strokeWidth="13" strokeLinecap="round" />
          <path d="M62 250C44 196 52 140 110 128C168 140 176 196 158 250Z" fill="var(--cat)" stroke="var(--accent)" strokeOpacity=".8" strokeWidth="1.2" strokeLinejoin="round" />
          <g data-head style={{ transformOrigin: '110px 120px', transition: 'transform 0.2s ease-out' }}>
            <g fill="var(--cat)" stroke="var(--accent)" strokeOpacity=".8" strokeWidth="1.2" strokeLinejoin="round">
              <path className="ear" d="M66 72L70 22L102 54Z" /><path className="ear ear-r" d="M154 72L150 22L118 54Z" />
              <ellipse cx="110" cy="92" rx="48" ry="42" />
            </g>
            <Eye x={91} y={95} /><Eye x={129} y={95} />
          </g>
        </svg>
      </button>
    </motion.div>
  )
}
