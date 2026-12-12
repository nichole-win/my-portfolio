import { useEffect, useRef } from 'react'

/** A trailing ring that turns into a labelled button over anything marked data-cursor. */
export default function Cursor() {
  const ring = useRef<HTMLDivElement>(null)
  const text = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
    const el = ring.current!
    let x = -100, y = -100, tx = -100, ty = -100, raf = 0
    const tick = () => {
      x += (tx - x) * 0.22; y += (ty - y) * 0.22
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(tick) : 0
    }
    const move = (e: PointerEvent) => {
      tx = e.clientX; ty = e.clientY
      const l = (e.target as Element).closest?.('[data-cursor]')?.getAttribute('data-cursor') ?? ''
      el.dataset.on = l ? '1' : '0'
      if (text.current) text.current.textContent = l
      el.style.opacity = '1'
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const hide = () => { el.style.opacity = '0' }
    addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', hide)
    return () => { cancelAnimationFrame(raf); removeEventListener('pointermove', move); document.removeEventListener('pointerleave', hide) }
  }, [])

  return (
    <div ref={ring} className="cursor" aria-hidden style={{ opacity: 0 }}>
      <span ref={text} />
    </div>
  )
}
