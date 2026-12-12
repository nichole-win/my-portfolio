import type { MakeDemo } from './types'
import { clamp, label, out3, rrect, seg } from './fx'

// toy rating matrix, 0 = not rated yet
const M = [
  [5, 4, 0, 1, 0, 2, 5, 0],
  [4, 5, 4, 0, 1, 0, 5, 2],
  [1, 0, 2, 5, 4, 5, 0, 4],
  [0, 1, 1, 4, 5, 4, 1, 5],
  [5, 0, 4, 2, 0, 1, 4, 0],
  [2, 1, 0, 5, 0, 4, 0, 5],
]
const mean = (r: number[]) => { const v = r.filter(Boolean); return v.reduce((a, b) => a + b, 0) / v.length }

function predict(target: number) {
  const mt = mean(M[target])
  const sims = M.map((r, u) => {
    if (u === target) return 0
    const co = r.map((_, i) => i).filter((i) => r[i] && M[target][i])
    if (co.length < 2) return 0
    const mu = mean(r)
    let dot = 0, a = 0, b = 0
    co.forEach((i) => { const x = M[target][i] - mt, y = r[i] - mu; dot += x * y; a += x * x; b += y * y })
    return a && b ? dot / Math.sqrt(a * b) : 0
  })
  const preds = M[target].map((v, i) => {
    if (v) return 0
    let num = 0, den = 0
    M.forEach((r, u) => { if (r[i] && sims[u] > 0) { num += sims[u] * (r[i] - mean(r)); den += sims[u] } })
    return den ? clamp(mt + num / den, 1, 5) : 0
  })
  return { sims, preds }
}

export const recs: MakeDemo = (lang) => {
  const de = lang === 'de'
  let override: number | null = null
  let lastPid = 0
  const cache = new Map<number, ReturnType<typeof predict>>()
  return {
    duration: 14,
    hint: de ? 'klicken Sie eine Zeile an, um die Person zu wechseln' : 'click a row to switch whose ratings get predicted',
    draw(f) {
      const { ctx, w, h, time, c, k, ptr } = f
      const gx = w * 0.12, gy = h * 0.2, cw = (w * 0.5) / 8, ch = (h * 0.62) / 6
      if (f.interactive && ptr.down && ptr.id !== lastPid) {
        lastPid = ptr.id
        const r = Math.floor((ptr.y - gy) / ch)
        if (r >= 0 && r < 6 && ptr.x < gx + cw * 8) { override = r; f.seek(2.4) }
      }
      const target = override ?? [0, 2, 4][f.loop % 3]
      if (!cache.has(target)) cache.set(target, predict(target))
      const { sims, preds } = cache.get(target)!
      const unknown = M[target].map((v, i) => (v ? -1 : i)).filter((i) => i >= 0)
      const bestI = unknown.reduce((b, i) => (preds[i] > preds[b] ? i : b), unknown[0])

      label(f, de ? 'FILM' : 'ITEM', gx, h * 0.09, { size: 9.5 })
      for (let i = 0; i < 8; i++) label(f, String.fromCharCode(65 + i), gx + cw * (i + 0.5), h * 0.15, { align: 'center', size: 9.5 })
      label(f, de ? 'ÄHNLICHKEIT' : 'SIMILARITY', w * 0.7, h * 0.09, { size: 9.5 })

      for (let r = 0; r < 6; r++) {
        const y = gy + r * ch
        const rowP = out3(seg(time, 0.1 + r * 0.12, 0.7 + r * 0.12))
        label(f, `u${r + 1}`, gx - 10, y + ch / 2, { align: 'right', color: r === target ? c.accent : c.muted, a: rowP, size: 10 })
        for (let i = 0; i < 8; i++) {
          const x = gx + i * cw, v = M[r][i]
          ctx.save(); ctx.globalAlpha = rowP
          if (v) {
            ctx.globalAlpha = rowP * (0.12 + 0.6 * (v / 5)); ctx.fillStyle = c.fg
            rrect(ctx, x + 2, y + 2, cw - 4, ch - 4, 4); ctx.fill()
          } else {
            ctx.globalAlpha = rowP * 0.25; ctx.strokeStyle = c.fg; ctx.setLineDash([2, 3])
            rrect(ctx, x + 2, y + 2, cw - 4, ch - 4, 4); ctx.stroke()
          }
          ctx.restore()
          if (v) label(f, String(v), x + cw / 2, y + ch / 2, { align: 'center', color: v >= 3 ? c.bg : c.fg, a: rowP, size: 10 })
        }
      }
      const hp = out3(seg(time, 1.2, 1.8))
      if (hp > 0) {
        ctx.save(); ctx.strokeStyle = c.accent; ctx.lineWidth = 1.5; ctx.globalAlpha = hp
        rrect(ctx, gx - 3, gy + target * ch - 1, cw * 8 + 6, ch + 2, 6); ctx.stroke(); ctx.restore()
      }
      // similarity bars
      M.forEach((_, r) => {
        if (r === target) return
        const p = out3(seg(time, 2.5 + r * 0.45, 3.2 + r * 0.45))
        const y = gy + r * ch + ch / 2
        const bw = w * 0.2, s = clamp(sims[r], 0, 1)
        ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = c.fg; ctx.fillRect(w * 0.7, y - 2 * k, bw, 4 * k)
        ctx.globalAlpha = p; ctx.fillStyle = c.accent; ctx.fillRect(w * 0.7, y - 2 * k, bw * s * p, 4 * k); ctx.restore()
        label(f, sims[r].toFixed(2), w * 0.7 + bw + 6, y, { size: 9.5, color: c.fg, a: p })
      })
      // predictions
      unknown.forEach((i, j) => {
        const p = out3(seg(time, 6 + j * 0.9, 6.5 + j * 0.9))
        if (p <= 0) return
        const x = gx + i * cw, y = gy + target * ch
        ctx.save(); ctx.globalAlpha = p; ctx.fillStyle = c.accent
        ctx.globalAlpha = p * 0.22; rrect(ctx, x + 2, y + 2, cw - 4, ch - 4, 4); ctx.fill()
        ctx.globalAlpha = p; ctx.strokeStyle = c.accent; ctx.lineWidth = 1.5; rrect(ctx, x + 2, y + 2, cw - 4, ch - 4, 4); ctx.stroke(); ctx.restore()
        label(f, preds[i].toFixed(1), x + cw / 2, y + ch / 2, { align: 'center', color: c.accent, a: p, size: 10, weight: 700 })
      })
      const bp = out3(seg(time, 6.4 + unknown.length * 0.9, 7 + unknown.length * 0.9))
      if (bp > 0) label(f, `${de ? 'Tipp für u' : 'pick for u'}${target + 1}: ${de ? 'Film' : 'item'} ${String.fromCharCode(65 + bestI)} · ${preds[bestI].toFixed(1)}`, gx, h * 0.92, { color: c.accent, a: bp, size: 10.5 })
      label(f, de ? 'Spielzeugdaten' : 'toy data', w * 0.97, h * 0.95, { align: 'right', size: 9, a: 0.7 })
    },
  }
}
