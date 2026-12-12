import type { MakeDemo } from './types'
import { MISS, check, cross, label, out3, seg } from './fx'

const KEY = ['3f9a', 'b71c', '04de', 'a2f8', '5c60', 'e913', '78b4', 'c2d7']
interface Row { idx: number; dup: boolean; at: number }

export const ringSig: MakeDemo = (lang) => {
  const de = lang === 'de'
  const sandbox: Row[] = []
  const seen = new Set<number>()
  let until = 0
  let lastPid = 0
  return {
    duration: 15,
    hint: de ? 'klicken Sie auf Mitglieder des Rings, um als sie abzustimmen' : 'click ring members to cast a vote as them',
    draw(f) {
      const { ctx, w, h, time, c, k, ptr } = f
      const cx = w * 0.3, cy = h * 0.52, R = Math.min(h * 0.32, w * 0.2)
      const pos = (i: number) => [cx + Math.cos((i / 8) * Math.PI * 2 - Math.PI / 2) * R, cy + Math.sin((i / 8) * Math.PI * 2 - Math.PI / 2) * R]

      if (f.interactive && ptr.down && ptr.id !== lastPid) {
        lastPid = ptr.id
        for (let i = 0; i < 8; i++) {
          const [x, y] = pos(i)
          if (Math.hypot(ptr.x - x, ptr.y - y) < 20) {
            if (f.now > until) { sandbox.length = 0; seen.clear() }
            sandbox.push({ idx: i, dup: seen.has(i), at: f.now }); seen.add(i)
            if (sandbox.length > 5) sandbox.shift()
            until = f.now + 9
          }
        }
      }
      const live = sandbox.length > 0 && f.now < until
      const s0 = (f.loop * 3 + 1) % 8
      const script: { idx: number; t0: number; dup: boolean }[] = [
        { idx: s0, t0: 2.2, dup: false }, { idx: s0, t0: 7.2, dup: true }, { idx: (s0 + 4) % 8, t0: 11, dup: false },
      ]
      const votes = live
        ? sandbox.map((r) => ({ idx: r.idx, dup: r.dup, age: f.now - r.at }))
        : script.map((v) => ({ idx: v.idx, dup: v.dup, age: time - v.t0 }))
      const current = [...votes].reverse().find((v) => v.age >= 0 && v.age < 3.6)

      ctx.save(); ctx.strokeStyle = c.accent; ctx.globalAlpha = 0.45; ctx.lineWidth = 1.5
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke(); ctx.restore()

      for (let i = 0; i < 8; i++) {
        const [x, y] = pos(i)
        const grow = out3(seg(live ? 9 : time, 0.1 + i * 0.12, 0.7 + i * 0.12))
        let glow = 0
        if (current) {
          const wave = seg(current.age, 0, 1.6) * 8
          glow = Math.max(0, 1 - Math.abs(wave - i - 0.5) / 1.6) * (current.age < 2.4 ? 1 : 0.35)
        }
        ctx.save()
        ctx.globalAlpha = grow
        ctx.fillStyle = c.surface; ctx.strokeStyle = c.muted; ctx.lineWidth = 1.5
        ctx.beginPath(); ctx.arc(x, y, 9 * k, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
        if (glow > 0.02) {
          ctx.fillStyle = c.accent; ctx.globalAlpha = glow * 0.9
          ctx.beginPath(); ctx.arc(x, y, 9 * k, 0, Math.PI * 2); ctx.fill()
        }
        ctx.restore()
        if (current && current.age > 1.8 && current.age < 3.4) label(f, '?', x, y - 19 * k, { align: 'center', color: c.fg, size: 11, a: seg(current.age, 1.8, 2.1) })
      }

      let centre = de ? '8 Wählende' : '8 voters'
      let col = c.muted
      if (current) {
        if (current.age < 1.6) { centre = 'σ …'; col = c.fg }
        else if (current.age < 3.4) { centre = de ? 'σ gültig\n1 von 8' : 'σ valid\n1 of 8'; col = c.accent }
      }
      centre.split('\n').forEach((ln, i, a) => label(f, ln, cx, cy + (i - (a.length - 1) / 2) * 14 * k, { align: 'center', color: col, size: 10.5 }))

      const lx = w * 0.62, lw = w * 0.35
      label(f, de ? 'URNE · SCHLÜSSELABDRÜCKE' : 'BALLOT BOX · KEY IMAGES', lx, h * 0.09, { size: 9.5 })
      const rows = votes.filter((v) => v.age > 2.2)
      rows.forEach((r, i) => {
        const y = h * 0.22 + i * h * 0.13
        const p = out3(seg(r.age, 2.2, 2.7))
        ctx.save(); ctx.globalAlpha = p * 0.12; ctx.strokeStyle = c.fg
        ctx.beginPath(); ctx.moveTo(lx, y + h * 0.06); ctx.lineTo(lx + lw, y + h * 0.06); ctx.stroke(); ctx.restore()
        label(f, `#${i + 1}  ${KEY[r.idx]}…`, lx, y, { color: r.dup ? MISS : c.fg, a: p, size: 10.5 })
        if (r.dup) { cross(ctx, lx + lw - 6, y, 4.5 * k, MISS); label(f, de ? 'doppelt' : 'duplicate', lx + lw - 18, y, { align: 'right', color: MISS, a: p, size: 9.5 }) }
        else { check(ctx, lx + lw - 6, y, 5 * k, c.accent); label(f, de ? 'gezählt' : 'counted', lx + lw - 20, y, { align: 'right', color: c.accent, a: p, size: 9.5 }) }
      })
      label(f, de ? 'Konzeptanimation: wer unterschrieben hat, bleibt verborgen; ein zweiter Versuch wird verknüpft.' : 'concept: who signed stays hidden, but a second vote links.', w * 0.03, h * 0.95, { size: 9, a: 0.7 })
    },
  }
}
