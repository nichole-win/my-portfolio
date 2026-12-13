import { useEffect, useRef, useState, type RefObject } from 'react'
import { useLang } from '../i18n'

const EYE = 'M-13 0Q0-12 13 0Q0 12-13 0Z'

/** Pupils follow the pointer; every few seconds the eyes blink. */
function useEyes(ref: RefObject<SVGSVGElement | null>) {
  useEffect(() => {
    const svg = ref.current!
    const eyes = [...svg.querySelectorAll<SVGGElement>('[data-eye]')]
    const move = (e: PointerEvent) => {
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

/** A sitting black cat. Click to pet it. */
export function BlackCat({ className = '' }: { className?: string }) {
  const { t } = useLang()
  const ref = useRef<SVGSVGElement>(null)
  useEyes(ref)
  const [say, setSay] = useState('')
  const [wag, setWag] = useState(false)
  const [hop, setHop] = useState(false)
  const touched = useRef(false)
  useEffect(() => {
    const hint = () => {
      if (touched.current) return
      setWag(true); setHop(true)
      setTimeout(() => { setWag(false); setHop(false) }, 900)
    }
    const first = setTimeout(() => { if (!touched.current) { setSay(t.catHint); setTimeout(() => setSay(''), 2600) } }, 3500)
    const every = setInterval(hint, 6500)
    const kick = setTimeout(hint, 2000)
    return () => { clearTimeout(first); clearTimeout(kick); clearInterval(every) }
  }, [t.catHint])
  const pet = () => {
    touched.current = true
    setSay(t.catSays[Math.floor(Math.random() * t.catSays.length)])
    setWag(true)
    setTimeout(() => setWag(false), 750)
    setTimeout(() => setSay(''), 1900)
  }
  return (
    <div className={className}>
      {say && <span role="status" className="absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-line-hi bg-surface px-2.5 py-1 font-mono text-xs text-fg">{say}</span>}
      <button onClick={pet} aria-label={t.petCat} className={`block w-full ${hop ? 'hop' : ''}`} data-cursor="pet">
        <svg ref={ref} viewBox="0 0 220 250" aria-hidden className="block w-full" style={{ filter: 'drop-shadow(0 0 7px rgba(243,178,60,0.16))' }}>
          <path className={`tail ${wag ? 'wag' : ''}`} d="M152 236C208 236 216 170 190 142" fill="none" stroke="var(--cat)" strokeWidth="13" strokeLinecap="round" />
          <g fill="var(--cat)" stroke="var(--accent)" strokeOpacity=".8" strokeWidth="1.2" strokeLinejoin="round">
            <path d="M62 250C44 196 52 140 110 128C168 140 176 196 158 250Z" />
            <path d="M66 72L70 22L102 54Z" /><path d="M154 72L150 22L118 54Z" />
            <ellipse cx="110" cy="92" rx="48" ry="42" />
          </g>
          <Eye x={91} y={95} /><Eye x={129} y={95} />
        </svg>
      </button>
    </div>
  )
}
