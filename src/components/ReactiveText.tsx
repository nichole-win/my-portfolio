import { useEffect, useRef } from 'react'

/** Letters get heavier as the cursor gets close. Widths are fixed at the heaviest weight so nothing shifts. */
export default function ReactiveText({ lines }: { lines: string[] }) {
  const root = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
    const el = root.current!
    const letters = [...el.querySelectorAll<HTMLElement>('[data-l]')]
    let cx: number[] = [], cy: number[] = []
    let px = -1e4, py = -1e4, raf = 0
    const measure = () => {
      letters.forEach((l) => { l.style.width = ''; l.style.fontWeight = '800' })
      const ws = letters.map((l) => l.getBoundingClientRect().width)
      letters.forEach((l, i) => { l.style.width = `${ws[i]}px` })
      place(); paint()
    }
    const place = () => {
      cx = []; cy = []
      letters.forEach((l) => { const r = l.getBoundingClientRect(); cx.push(r.left + r.width / 2); cy.push(r.top + r.height / 2) })
    }
    const paint = () => {
      raf = 0
      letters.forEach((l, i) => {
        const d = Math.hypot(px - cx[i], (py - cy[i]) * 0.6)
        l.style.fontWeight = String(Math.round(640 + 160 * Math.exp(-((d / 150) ** 2))))
      })
    }
    const move = (e: PointerEvent) => { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(paint) }
    document.fonts.ready.then(measure)
    const ro = new ResizeObserver(measure); ro.observe(el)
    addEventListener('pointermove', move, { passive: true })
    addEventListener('scroll', place, { passive: true })
    return () => { cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('pointermove', move); removeEventListener('scroll', place) }
  }, [lines])

  return (
    <span ref={root} aria-hidden>
      {lines.map((line) => (
        <span key={line} className="block whitespace-nowrap">
          {[...line].map((ch, i) => ch === ' '
            ? <span key={i} className="inline-block w-[0.28em]" />
            : <span key={i} data-l className="inline-block text-center" style={{ fontWeight: 800 }}>{ch}</span>)}
        </span>
      ))}
    </span>
  )
}
