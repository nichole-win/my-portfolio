import type { MakeDemo } from './types'
import { label, out3, rng, seg } from './fx'
import type { Frame } from './types'

const BRONZE = '#d08a4e'
function burst(f: Frame, x: number, y: number, tau: number, seed: number) {
  if (tau <= 0 || tau > 2.6) return
  const R = rng(seed), { ctx, k } = f
  for (let i = 0; i < 70; i++) {
    const a = R() * Math.PI * 2, v = (60 + R() * 220) * k
    const px = x + Math.cos(a) * v * tau, py = y + Math.sin(a) * v * tau + 0.5 * 260 * k * tau * tau
    ctx.save(); ctx.globalAlpha = Math.max(0, 1 - tau / 2.6)
    ctx.fillStyle = i % 3 === 0 ? BRONZE : i % 3 === 1 ? f.c.accent : f.c.fg
    ctx.translate(px, py); ctx.rotate(a + tau * 6); ctx.fillRect(-3 * k, -1.5 * k, 6 * k, 3 * k); ctx.restore()
  }
}

export const podium: MakeDemo = (lang) => {
  const de = lang === 'de'
  const clicks: { x: number; y: number; at: number }[] = []
  let lastPid = 0
  return {
    duration: 11,
    hint: de ? 'klicken Sie irgendwo für Konfetti' : 'click anywhere for confetti',
    draw(f) {
      const { ctx, w, h, time, c, k, ptr } = f
      if (f.interactive && ptr.down && ptr.id !== lastPid) { lastPid = ptr.id; clicks.push({ x: ptr.x, y: ptr.y, at: f.now }); if (clicks.length > 6) clicks.shift() }

      const rem = 48 * 3600 * (1 - seg(time, 0.4, 4.4))
      const hh = String(Math.floor(rem / 3600)).padStart(2, '0'), mm = String(Math.floor((rem % 3600) / 60)).padStart(2, '0'), ss = String(Math.floor(rem % 60)).padStart(2, '0')
      label(f, de ? 'HACKATHON-UHR' : 'HACKATHON CLOCK', w * 0.06, h * 0.22, { size: 9.5 })
      label(f, `${hh}:${mm}:${ss}`, w * 0.06, h * 0.34, { color: c.fg, size: 30, weight: 700 })
      const lines = [de ? '3 Personen' : '3 people', de ? '2 Tage' : '2 days', de ? '1 Prototyp' : '1 prototype']
      lines.forEach((ln, i) => {
        const p = out3(seg(time, 4.6 + i * 0.5, 5.1 + i * 0.5))
        label(f, ln, w * 0.06 + (1 - p) * -14, h * (0.5 + i * 0.09), { color: c.fg, a: p, size: 12, sans: true, weight: 600 })
      })
      const tp = out3(seg(time, 7.4, 8))
      label(f, de ? 'KI-Agent für die Beschaffung' : 'AI procurement agent', w * 0.06, h * 0.84, { color: c.accent, a: tp, size: 10.5 })

      const base = h * 0.88, bw = w * 0.15
      const blocks = [{ x: 0.56, ht: 0.3, n: '2', t0: 3.6 }, { x: 0.72, ht: 0.4, n: '1', t0: 4.2 }, { x: 0.88, ht: 0.2, n: '3', t0: 4.9 }]
      ctx.save(); ctx.strokeStyle = c.fg; ctx.globalAlpha = 0.2
      ctx.beginPath(); ctx.moveTo(w * 0.47, base); ctx.lineTo(w * 0.97, base); ctx.stroke(); ctx.restore()
      blocks.forEach((b) => {
        const p = out3(seg(time, b.t0, b.t0 + 0.8))
        const bh = h * b.ht * p, bx = w * b.x - bw / 2
        const third = b.n === '3'
        ctx.save()
        ctx.fillStyle = third ? BRONZE : c.fg; ctx.globalAlpha = third ? 0.22 : 0.08
        ctx.fillRect(bx, base - bh, bw, bh); ctx.globalAlpha = third ? 0.9 : 0.3
        ctx.strokeStyle = third ? BRONZE : c.fg; ctx.strokeRect(bx + 0.5, base - bh + 0.5, bw - 1, bh - 1); ctx.restore()
        if (p > 0.9) label(f, b.n, w * b.x, base - 12 * k, { align: 'center', color: third ? BRONZE : c.muted, size: 12, weight: 700 })
      })
      // the team, standing on third place
      for (let i = 0; i < 3; i++) {
        const p = out3(seg(time, 6 + i * 0.15, 6.6 + i * 0.15))
        if (p <= 0) continue
        const x = w * 0.88 + (i - 1) * bw * 0.28
        const feet = base - h * 0.2, bounce = Math.sin(p * Math.PI) * 8 * k
        ctx.save(); ctx.strokeStyle = c.fg; ctx.fillStyle = c.fg; ctx.lineWidth = 2.2 * k; ctx.lineCap = 'round'; ctx.globalAlpha = p
        ctx.beginPath(); ctx.arc(x, feet - 26 * k - bounce, 5 * k, 0, Math.PI * 2); ctx.fill()
        const sh = feet - 19 * k - bounce, arm = i === 1 ? -9 * k : 6 * k // the middle one cheers
        ctx.beginPath(); ctx.moveTo(x, sh); ctx.lineTo(x, feet - 4 * k - bounce)
        ctx.moveTo(x - 7 * k, sh + arm); ctx.lineTo(x, sh + 2 * k); ctx.lineTo(x + 7 * k, sh + arm)
        ctx.moveTo(x, feet - 4 * k - bounce); ctx.lineTo(x - 4 * k, feet); ctx.moveTo(x, feet - 4 * k - bounce); ctx.lineTo(x + 4 * k, feet); ctx.stroke(); ctx.restore()
      }
      const mp = out3(seg(time, 6.8, 7.3))
      if (mp > 0) {
        ctx.save(); ctx.translate(w * 0.88, base - h * 0.2 - 62 * k); ctx.scale(mp, mp)
        ctx.fillStyle = BRONZE; ctx.beginPath(); ctx.arc(0, 0, 11 * k, 0, Math.PI * 2); ctx.fill(); ctx.restore()
        label(f, '3', w * 0.88, base - h * 0.2 - 62 * k, { align: 'center', color: '#1a0f06', a: mp, size: 11, weight: 700 })
      }
      burst(f, w * 0.88, base - h * 0.3, time - 7, 7)
      clicks.forEach((b, i) => burst(f, b.x, b.y, f.now - b.at, 100 + i))
    },
  }
}
