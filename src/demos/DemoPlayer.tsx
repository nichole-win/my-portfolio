import { useEffect, useMemo, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { useLang } from '../i18n'
import type { Colors, MakeDemo, Ptr } from './types'
import { clamp } from './fx'

const readColors = (): Colors => {
  const cs = getComputedStyle(document.documentElement)
  const g = (n: string) => cs.getPropertyValue(n).trim()
  return { fg: g('--fg'), accent: g('--accent'), bg: g('--bg'), surface: g('--surface'), muted: g('--muted') }
}
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

interface Props { make: MakeDemo; interactive: boolean; name: string }

export default function DemoPlayer({ make, interactive, name }: Props) {
  const { lang, t } = useLang()
  const demo = useMemo(() => make(lang), [make, lang])
  const cv = useRef<HTMLCanvasElement>(null)
  const range = useRef<HTMLInputElement>(null)
  const clock = useRef<HTMLSpanElement>(null)
  const reduce = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  const st = useRef({ time: 0, playing: !reduce, loop: 0, visible: false, dirty: true })
  const [playing, setPlaying] = useState(!reduce)

  useEffect(() => {
    const s = st.current
    // reduced motion: park the playhead where the scene is most readable
    if (reduce && s.time === 0) s.time = demo.duration * 0.72
    const canvas = cv.current!
    const ctx = canvas.getContext('2d')!
    let w = 0, h = 0, raf = 0, last = performance.now()
    let colors = readColors()
    const ptr: Ptr = { x: -99, y: -99, down: false, inside: false, id: 0 }

    const resize = () => {
      const r = canvas.getBoundingClientRect()
      w = r.width; h = r.height
      const dpr = Math.min(devicePixelRatio || 1, interactive ? 2 : 1.5)
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      s.dirty = true
    }
    const frame = (now: number) => {
      raf = 0
      if (!s.visible || !w) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (s.playing) {
        s.time += dt
        if (s.time >= demo.duration) { s.time -= demo.duration; s.loop++ }
      }
      if (s.playing || interactive || s.dirty) {
        s.dirty = false
        ctx.clearRect(0, 0, w, h)
        ctx.fillStyle = colors.surface
        ctx.fillRect(0, 0, w, h)
        demo.draw({
          ctx, w, h, k: w / 560, time: s.time, dt, loop: s.loop, now: now / 1000, c: colors, ptr, interactive,
          seek: (x) => { s.time = clamp(x, 0, demo.duration - 0.001); s.dirty = true },
        })
        if (range.current) range.current.value = String(s.time)
        if (clock.current) clock.current.textContent = `${mmss(s.time)} / ${mmss(demo.duration)}`
      }
      raf = requestAnimationFrame(frame)
    }
    const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame) } }

    const ro = new ResizeObserver(() => { resize(); wake() })
    const io = new IntersectionObserver(([e]) => { s.visible = e.isIntersecting; if (s.visible) wake() })
    const theme = new MutationObserver(() => { colors = readColors(); s.dirty = true })
    ro.observe(canvas); io.observe(canvas)
    theme.observe(document.documentElement, { attributeFilter: ['data-theme'] })

    const rel = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top
    }
    const down = (e: PointerEvent) => { rel(e); ptr.down = true; ptr.id++; canvas.setPointerCapture(e.pointerId) }
    const move = (e: PointerEvent) => { rel(e); ptr.inside = true }
    const up = () => { ptr.down = false }
    const leave = () => { ptr.inside = false }
    if (interactive) {
      canvas.addEventListener('pointerdown', down)
      canvas.addEventListener('pointermove', move)
      canvas.addEventListener('pointerup', up)
      canvas.addEventListener('pointercancel', up)
      canvas.addEventListener('pointerleave', leave)
    }
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); theme.disconnect()
      canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', up)
      canvas.removeEventListener('pointerleave', leave)
    }
  }, [demo, interactive, reduce])

  const toggle = () => { st.current.playing = !st.current.playing; setPlaying(st.current.playing) }

  return (
    <div className="overflow-hidden rounded-lg border border-line bg-surface">
      <div className="relative">
        <canvas ref={cv} role="img" aria-label={name}
          className={`block aspect-[16/10] w-full ${interactive ? (demo.drag ? 'touch-none cursor-grab' : 'cursor-pointer') : ''}`} />
      </div>
      {interactive && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line px-3 py-2">
          <button className="grid size-9 place-items-center rounded-md border border-line-hi hover:border-accent" onClick={toggle} aria-label={playing ? t.demo.pause : t.demo.play}>
            {playing ? <Pause size={15} /> : <Play size={15} />}
          </button>
          <input ref={range} type="range" min={0} max={demo.duration} step={0.01} defaultValue={0} aria-label={t.demo.scrub}
            className="h-1 min-w-24 flex-1 accent-[var(--accent)]"
            onInput={(e) => {
              const s = st.current
              s.time = Number(e.currentTarget.value); s.playing = false; s.dirty = true; setPlaying(false)
            }} />
          <span ref={clock} className="font-mono text-xs text-muted" />
          <p className="basis-full font-mono text-[11px] leading-snug text-muted">{demo.hint} · {t.demo.sim}</p>
        </div>
      )}
    </div>
  )
}
