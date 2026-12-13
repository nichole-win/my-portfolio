import { useEffect, useRef, type RefObject } from 'react'

const N = 2600
const parse = (hex: string) => { const v = hex.replace('#', ''); return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16)) }
const mix = (a: number, b: number, t: number) => Math.round(a + (b - a) * t)

/**
 * An accretion disk drawn around the portrait's head, so the head plays the part of the black hole.
 * The disk's far side is bent up over the top, as in the film.
 */
export default function Gargantua({ target }: { target: RefObject<HTMLElement | null> }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0, h = 0, cx = 0, cy = 0, R = 100, raf = 0, visible = true
    let light = false, acc = [243, 178, 60]
    const ptr = { x: -1e4, y: -1e4 }
    const ang = new Float32Array(N), rad = new Float32Array(N), spd = new Float32Array(N), glow = new Float32Array(N)
    const ring = new Uint8Array(N)
    const cols: string[] = new Array(N)
    for (let i = 0; i < N; i++) {
      ring[i] = 0
      rad[i] = ring[i] ? 1 + Math.random() * 0.05 : 1.22 + Math.pow(Math.random(), 1.5) * 2.7
      ang[i] = Math.random() * Math.PI * 2
      spd[i] = ((ring[i] ? 0.9 : 0.5) / Math.pow(rad[i], 1.5)) * (0.85 + Math.random() * 0.3)
      glow[i] = 0.35 + Math.random() * 0.65
    }
    const paint = () => {
      const cs = getComputedStyle(document.documentElement)
      acc = parse(cs.getPropertyValue('--accent').trim())
      light = document.documentElement.dataset.theme === 'light'
      for (let i = 0; i < N; i++) {
        const t = Math.min(1, (rad[i] - 1) / 2.2)
        cols[i] = light ? `rgb(${acc[0]},${acc[1]},${acc[2]})` : `rgb(${mix(255, acc[0], t)},${mix(240, acc[1], t)},${mix(205, acc[2], t)})`
      }
    }
    const layout = () => {
      const c = canvas.getBoundingClientRect()
      w = c.width; h = c.height
      const dpr = Math.min(devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const t = target.current?.getBoundingClientRect()
      if (t) { cx = t.left - c.left + t.width * 0.52; cy = t.top - c.top + t.height * 0.2; R = t.width * 0.24 }
    }
    const frame = (dt: number) => {
      ctx.clearRect(0, 0, w, h)
      const prox = Math.max(0, 1 - Math.hypot(ptr.x - cx, ptr.y - cy) / (R * 6))
      // a soft horizontal glow along the disk, not a round halo
      ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 0.42)
      const g = ctx.createRadialGradient(0, 0, R * 0.5, 0, 0, R * 4.2)
      g.addColorStop(0, `rgba(${acc[0]},${acc[1]},${acc[2]},${light ? 0.1 : 0.2 + prox * 0.1})`)
      g.addColorStop(1, `rgba(${acc[0]},${acc[1]},${acc[2]},0)`)
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = g; ctx.fillRect(-R * 5, -R * 5, R * 10, R * 10); ctx.restore()
      ctx.globalCompositeOperation = light ? 'source-over' : 'lighter'
      for (let i = 0; i < N; i++) {
        ang[i] += spd[i] * dt * (1 + 2.4 * prox)
        const a = ang[i], c = Math.cos(a), s = Math.sin(a), r = rad[i] * R
        let b = glow[i] * (1.15 - (rad[i] - 1) / 3.2) * (0.62 + 0.38 * -c) * (1 + 0.6 * prox)
        if (light) b *= 0.7
        ctx.fillStyle = cols[i]
        const size = ring[i] ? 1.7 : 1.4
        if (ring[i]) { ctx.globalAlpha = Math.min(1, b); ctx.fillRect(cx + c * r, cy + s * r, size, size); continue }
        // the head is the black hole: the flat disk disappears behind it, only the bent far side arches over the top
        const hidden = Math.abs(c * r) < R * 1.04
        if (s >= 0) { if (!hidden) { ctx.globalAlpha = Math.min(1, b); ctx.fillRect(cx + c * r, cy + s * r * 0.17, size, size) } }
        else {
          if (!hidden) { ctx.globalAlpha = Math.min(1, b) * 0.3; ctx.fillRect(cx + c * r, cy + s * r * 0.17, size, size) }
          ctx.globalAlpha = Math.min(1, b) * 0.85; ctx.fillRect(cx + c * r, cy + s * r * 0.72, size, size)
        }
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
    }
    let last = performance.now()
    const tick = (now: number) => {
      raf = 0
      if (!visible) return
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      frame(dt)
      raf = requestAnimationFrame(tick)
    }
    const wake = () => { if (still) { frame(0); return } if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick) } }
    const move = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top }
    paint()
    const ro = new ResizeObserver(() => { layout(); wake() })
    ro.observe(canvas); if (target.current) ro.observe(target.current)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake() })
    io.observe(canvas)
    const theme = new MutationObserver(() => { paint(); if (still) frame(0) })
    theme.observe(document.documentElement, { attributeFilter: ['data-theme'] })
    addEventListener('pointermove', move, { passive: true })
    document.fonts.ready.then(() => { layout(); wake() })
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); theme.disconnect(); removeEventListener('pointermove', move) }
  }, [target])

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
}
