import type { Frame } from './types'

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** progress 0..1 of `t` through the window [a, b] */
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
export const out3 = (x: number) => 1 - Math.pow(1 - x, 3)
export const inOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)

export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const MONO = '"JetBrains Mono Variable", ui-monospace, monospace'
export const SANS = '"Plus Jakarta Sans Variable", system-ui, sans-serif'

/** font size scaled with the canvas, never below a readable floor */
export const fs = (f: Frame, base: number) => Math.max(9, Math.round(base * f.k * 10) / 10)

interface LabelOpts { size?: number; color?: string; a?: number; align?: CanvasTextAlign; weight?: number; sans?: boolean }
export function label(f: Frame, s: string, x: number, y: number, o: LabelOpts = {}) {
  const { ctx } = f
  ctx.save()
  ctx.globalAlpha = o.a ?? 1
  ctx.fillStyle = o.color ?? f.c.muted
  ctx.textAlign = o.align ?? 'left'
  ctx.textBaseline = 'middle'
  ctx.font = `${o.weight ?? 400} ${fs(f, o.size ?? 10.5)}px ${o.sans ? SANS : MONO}`
  ctx.fillText(s, x, y)
  ctx.restore()
}

export function rrect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

export function check(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string) {
  ctx.save()
  ctx.strokeStyle = color; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x - s * 0.3, y + s * 0.7); ctx.lineTo(x + s, y - s * 0.7); ctx.stroke()
  ctx.restore()
}

export function cross(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string) {
  ctx.save()
  ctx.strokeStyle = color; ctx.lineWidth = 1.8; ctx.lineCap = 'round'
  ctx.beginPath(); ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s); ctx.moveTo(x + s, y - s); ctx.lineTo(x - s, y + s); ctx.stroke()
  ctx.restore()
}

/** colour used for "bad / missed" in the demos */
export const MISS = '#ff6b8b'
