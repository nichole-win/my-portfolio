import { useEffect, useRef } from 'react'

type Node = { x: number; y: number; vx: number; vy: number }
const LINK = 130
const REACH = 190

export default function NodeMesh() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let nodes: Node[] = []
    let w = 0, h = 0, frame = 0, visible = true
    const pointer = { x: -1e4, y: -1e4 }
    let color = ''
    const readColor = () => { color = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      ctx.strokeStyle = ctx.fillStyle = color
      ctx.lineWidth = 1
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]
        const near = Math.max(0, 1 - Math.hypot(a.x - pointer.x, a.y - pointer.y) / REACH)
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j]
          const d = Math.hypot(a.x - b.x, a.y - b.y)
          if (d > LINK) continue
          ctx.globalAlpha = (1 - d / LINK) * (0.16 + near * 0.5)
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
        }
        ctx.globalAlpha = 0.35 + near * 0.65
        ctx.beginPath(); ctx.arc(a.x, a.y, 1.4 + near * 1.6, 0, Math.PI * 2); ctx.fill()
      }
    }

    const tick = () => {
      for (const n of nodes) {
        const dx = pointer.x - n.x, dy = pointer.y - n.y
        const d = Math.hypot(dx, dy)
        // gentle pull toward the cursor, released again by damping toward base speed
        if (d < REACH && d > 30) { n.vx += (dx / d) * 0.006; n.vy += (dy / d) * 0.006 }
        const s = Math.hypot(n.vx, n.vy)
        if (s > 0.25) { n.vx *= 0.97; n.vy *= 0.97 }
        n.x += n.vx; n.y += n.vy
        if (n.x < 0 || n.x > w) n.vx = n.x < 0 ? Math.abs(n.vx) : -Math.abs(n.vx)
        if (n.y < 0 || n.y > h) n.vy = n.y < 0 ? Math.abs(n.vy) : -Math.abs(n.vy)
      }
      draw()
      frame = requestAnimationFrame(tick)
    }

    const run = () => {
      cancelAnimationFrame(frame)
      if (still) draw()
      else if (visible) frame = requestAnimationFrame(tick)
    }

    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2)
      w = canvas.clientWidth; h = canvas.clientHeight
      canvas.width = w * dpr; canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.min(90, Math.round((w * h) / 12000))
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
      }))
      run()
    }

    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top
    }
    const ro = new ResizeObserver(resize)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run() })
    const theme = new MutationObserver(() => { readColor(); if (still) draw() })
    readColor()
    ro.observe(canvas); io.observe(canvas)
    theme.observe(document.documentElement, { attributeFilter: ['data-theme'] })
    if (!still) addEventListener('pointermove', move, { passive: true })
    return () => {
      cancelAnimationFrame(frame); ro.disconnect(); io.disconnect(); theme.disconnect()
      removeEventListener('pointermove', move)
    }
  }, [])

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full [mask-image:linear-gradient(to_bottom,black_65%,transparent)]"
    />
  )
}
