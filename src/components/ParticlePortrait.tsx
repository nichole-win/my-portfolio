import { useEffect, useRef } from 'react'

const BUCKETS = 8
const CELL = 3.3

/**
 * The portrait is rebuilt from the photo's own luminance: every cell of a grid
 * becomes a dot whose brightness follows the picture. Dots spring back to their
 * home position after the cursor pushes them away.
 */
export default function ParticlePortrait({ src, label }: { src: string; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let n = 0, w = 0, h = 0, raf = 0, visible = true, ready = false, dead = false
    let hx = new Float32Array(0), hy = hx, x = hx, y = hx, vx = hx, vy = hx, sizeDark = hx, sizeLight = hx, delay = hx
    let toneDark = new Uint8Array(0), toneLight = toneDark
    const ptr = { x: -999, y: -999, on: false }
    const R = 96
    let fg = '', accent = '', light = false
    const readTheme = () => {
      const cs = getComputedStyle(document.documentElement)
      fg = cs.getPropertyValue('--fg').trim(); accent = cs.getPropertyValue('--accent').trim()
      light = document.documentElement.dataset.theme === 'light'
    }
    const img = new Image()
    img.src = src

    const build = () => {
      if (!ready) return
      const r = canvas.getBoundingClientRect()
      w = r.width; h = r.height
      if (!w || !h) return
      const dpr = Math.min(devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const cell = w < 340 ? CELL * 0.9 : CELL
      const cols = Math.round(w / cell), rows = Math.round(h / cell)
      const off = document.createElement('canvas'); off.width = cols; off.height = rows
      const o = off.getContext('2d', { willReadFrequently: true })!
      o.drawImage(img, 0, 0, cols, rows)
      const d = o.getImageData(0, 0, cols, rows).data
      const lum = new Float32Array(cols * rows)
      for (let i = 0; i < lum.length; i++) lum[i] = (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255
      // local contrast (unsharp mask) so eyes, glasses and hair edges survive the low resolution
      const sharp = new Float32Array(cols * rows)
      for (let cy = 0; cy < rows; cy++) for (let cx = 0; cx < cols; cx++) {
        let sum = 0, cnt = 0
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
          const xx = cx + dx, yy = cy + dy
          if (xx >= 0 && xx < cols && yy >= 0 && yy < rows) { sum += lum[yy * cols + xx]; cnt++ }
        }
        const i = cy * cols + cx
        sharp[i] = Math.min(1, Math.max(0, (lum[i] + 0.9 * (lum[i] - sum / cnt) - 0.05) / 0.8))
      }
      // the studio backdrop: bright pixels connected to the border
      const bg = new Uint8Array(cols * rows)
      const stack: number[] = []
      const push = (i: number) => { if (!bg[i] && lum[i] > 0.88) { bg[i] = 1; stack.push(i) } }
      for (let cx = 0; cx < cols; cx++) { push(cx); push((rows - 1) * cols + cx) }
      for (let cy = 0; cy < rows; cy++) { push(cy * cols); push(cy * cols + cols - 1) }
      while (stack.length) {
        const i = stack.pop()!, cx = i % cols, cy = (i / cols) | 0
        if (cx > 0) push(i - 1); if (cx < cols - 1) push(i + 1); if (cy > 0) push(i - cols); if (cy < rows - 1) push(i + cols)
      }
      n = 0
      for (let i = 0; i < bg.length; i++) if (!bg[i]) n++
      hx = new Float32Array(n); hy = new Float32Array(n); x = new Float32Array(n); y = new Float32Array(n)
      vx = new Float32Array(n); vy = new Float32Array(n); sizeDark = new Float32Array(n); sizeLight = new Float32Array(n); delay = new Float32Array(n)
      toneDark = new Uint8Array(n); toneLight = new Uint8Array(n)
      let j = 0
      for (let i = 0; i < bg.length; i++) {
        if (bg[i]) continue
        const cx = i % cols, cy = (i / cols) | 0
        const jit = ((i * 2654435761) >>> 0) / 4294967296
        hx[j] = (cx + 0.5 + (jit - 0.5) * 0.5) * (w / cols); hy[j] = (cy + 0.5) * (h / rows)
        const L = sharp[i]
        const fade = Math.min(1, (1 - cy / rows) / 0.2) // dissolve at the cropped bottom edge
        toneDark[j] = Math.min(BUCKETS - 1, Math.floor((0.12 + 0.88 * L) * fade * BUCKETS))
        toneLight[j] = Math.min(BUCKETS - 1, Math.floor((0.12 + 0.88 * (1 - L)) * fade * BUCKETS))
        sizeDark[j] = (0.7 + 1.9 * L) * (cell / CELL)
        sizeLight[j] = (0.7 + 1.9 * (1 - L)) * (cell / CELL)
        delay[j] = (cy / rows) * 1.3 + jit * 0.35
        x[j] = still ? hx[j] : hx[j] + (jit - 0.5) * w * 1.4
        y[j] = still ? hy[j] : hy[j] + (((jit * 977) % 1) - 0.5) * h * 0.5
        j++
      }
      born = performance.now()
      draw(0)
    }

    let born = performance.now()
    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h)
      const tone = light ? toneLight : toneDark
      const size = light ? sizeLight : sizeDark
      ctx.fillStyle = fg
      for (let b = 0; b < BUCKETS; b++) {
        ctx.globalAlpha = (b + 1) / BUCKETS
        ctx.beginPath()
        for (let i = 0; i < n; i++) if (tone[i] === b && t >= delay[i]) { const s = size[i]; ctx.rect(x[i] - s / 2, y[i] - s / 2, s, s) }
        ctx.fill()
      }
      // a scan line sweeps the portrait now and then
      const sweep = ((t - 2.4) % 9) / 1.8
      if (sweep > 0 && sweep < 1 && !still) {
        const sy = sweep * h
        ctx.fillStyle = accent; ctx.globalAlpha = 0.95
        ctx.beginPath()
        for (let i = 0; i < n; i++) if (Math.abs(hy[i] - sy) < 4.5) { const s = size[i] * 1.3; ctx.rect(x[i] - s / 2, y[i] - s / 2, s, s) }
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }

    let last = performance.now()
    const tick = (now: number) => {
      raf = 0
      if (!visible) return
      const dt = Math.min(0.033, (now - last) / 1000); last = now
      const t = (now - born) / 1000
      for (let i = 0; i < n; i++) {
        if (t < delay[i]) continue
        let ax = (hx[i] - x[i]) * 55 - vx[i] * 8, ay = (hy[i] - y[i]) * 55 - vy[i] * 8
        if (ptr.on) {
          const dx = x[i] - ptr.x, dy = y[i] - ptr.y, d2 = dx * dx + dy * dy
          if (d2 < R * R && d2 > 1) { const d = Math.sqrt(d2), f = (1 - d / R) ** 2 * 6000; ax += (dx / d) * f; ay += (dy / d) * f }
        }
        vx[i] += ax * dt; vy[i] += ay * dt; x[i] += vx[i] * dt; y[i] += vy[i] * dt
      }
      draw(t)
      raf = requestAnimationFrame(tick)
    }
    const wake = () => { if (!dead && !raf && !still) { last = performance.now(); raf = requestAnimationFrame(tick) } }

    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top
      ptr.on = ptr.x > -R && ptr.x < r.width + R && ptr.y > -R && ptr.y < r.height + R
    }
    const leave = () => { ptr.on = false }
    const poof = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top
      for (let i = 0; i < n; i++) {
        const dx = x[i] - px, dy = y[i] - py, d = Math.hypot(dx, dy) || 1
        if (d < 190) { const f = (1 - d / 190) * 1100; vx[i] += (dx / d) * f + (Math.random() - 0.5) * 200; vy[i] += (dy / d) * f + (Math.random() - 0.5) * 200 }
      }
    }
    img.onload = () => { if (dead) return; ready = true; readTheme(); build(); wake() }
    const ro = new ResizeObserver(() => { build(); wake() })
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake() })
    const theme = new MutationObserver(() => { readTheme(); if (still) draw(1e3) })
    ro.observe(canvas); io.observe(canvas)
    theme.observe(document.documentElement, { attributeFilter: ['data-theme'] })
    addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    canvas.addEventListener('pointerdown', poof)
    return () => {
      dead = true; img.onload = null
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); theme.disconnect()
      removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave)
      canvas.removeEventListener('pointerdown', poof)
    }
  }, [src])

  return <canvas ref={ref} role="img" aria-label={label} className="block aspect-[814/1264] w-full cursor-pointer touch-pan-y" />
}
