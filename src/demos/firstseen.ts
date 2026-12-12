import type { MakeDemo } from './types'
import { check, clamp, label, out3, rrect, seg } from './fx'

export const firstSeen: MakeDemo = (lang) => {
  const de = lang === 'de'
  const rows: [number, string, string][] = [
    [0.6, 'jira', de ? 'SEC-412 alte Bibliothek' : 'SEC-412 outdated library'],
    [2.0, 'confl.', de ? 'Seitenverlauf: Deps' : 'page history: deps'],
    [3.4, 'sbom', 'libfoo 1.2.3'],
    [4.8, 'osv', 'CVE-2099-0001'],
    [6.0, 'kev', de ? 'aktiv ausgenutzt' : 'actively exploited'],
  ]
  const bars: [string, number][] = [['24h', 24], ['72h', 72], ['14d', 336]]
  return {
    duration: 15,
    hint: de ? 'Zeitleiste ziehen: die 24-Stunden-Frist ist erstaunlich kurz' : 'drag the timeline: the 24-hour deadline is startlingly short',
    draw(f) {
      const { ctx, w, h, time, c, k } = f
      const px = w * 0.05
      label(f, de ? 'NACHWEIS-FEED' : 'EVIDENCE FEED', px, h * 0.09, { size: 9.5 })
      rows.forEach(([t0, src, text], i) => {
        const p = out3(seg(time, t0, t0 + 0.5))
        if (p <= 0) return
        const y = h * 0.2 + i * h * 0.105
        ctx.save(); ctx.globalAlpha = p * 0.12; ctx.strokeStyle = c.fg
        ctx.beginPath(); ctx.moveTo(px, y + h * 0.048); ctx.lineTo(w * 0.56, y + h * 0.048); ctx.stroke(); ctx.restore()
        label(f, src, px - (1 - p) * 12, y, { color: c.accent, a: p, size: 10 })
        label(f, text, px + w * 0.14 - (1 - p) * 12, y, { color: c.fg, a: p, size: 10 })
      })
      const sp = out3(seg(time, 6.2, 6.7))
      if (sp > 0) {
        const cy = h * 0.2 + 5 * h * 0.105 + h * 0.05
        ctx.save(); ctx.translate(px + w * 0.2, cy); ctx.scale(0.85 + 0.15 * sp, 0.85 + 0.15 * sp)
        ctx.globalAlpha = sp; ctx.strokeStyle = c.accent; ctx.lineWidth = 1.5
        rrect(ctx, -w * 0.2, -h * 0.047, w * 0.4, h * 0.094, 5); ctx.stroke(); ctx.restore()
        label(f, de ? 'ERSTER NACHWEIS · T+0' : 'FIRST EVIDENCE · T+0', px + w * 0.2, cy, { align: 'center', color: c.accent, a: sp, size: 10, weight: 700 })
      }

      const x0 = w * 0.62, bw = w * 0.33
      const hours = seg(time, 6.4, 13.4) * 14 * 24
      label(f, 'CRA ART. 14', x0, h * 0.09, { size: 9.5 })
      label(f, `T+${Math.floor(hours / 24)}d ${String(Math.floor(hours % 24)).padStart(2, '0')}h`, x0 + bw, h * 0.09, { align: 'right', color: c.accent, a: time > 6.4 ? 1 : 0.3, size: 10 })
      bars.forEach(([name, hh], i) => {
        const y = h * (0.34 + i * 0.2)
        const p = clamp(hours / hh)
        label(f, name, x0, y - h * 0.07, { color: c.fg, size: 10 })
        ctx.save()
        ctx.globalAlpha = 0.14; ctx.fillStyle = c.fg; rrect(ctx, x0, y, bw, 6 * k, 3); ctx.fill()
        ctx.globalAlpha = 1; ctx.fillStyle = c.accent
        if (p > 0) { rrect(ctx, x0, y, Math.max(6 * k, bw * p), 6 * k, 3); ctx.fill() }
        ctx.restore()
        if (p >= 1) check(ctx, x0 + bw - 5, y - h * 0.07, 5 * k, c.accent)
      })
      const cp = out3(seg(time, 13.6, 14.3))
      if (cp > 0) {
        ctx.save(); ctx.globalAlpha = cp; ctx.strokeStyle = c.accent
        rrect(ctx, x0, h * 0.86, bw, h * 0.09, 5); ctx.stroke(); ctx.restore()
        label(f, 'compliance-packet.md', x0 + bw / 2, h * 0.905, { align: 'center', color: c.fg, a: cp, size: 9.5 })
      }
      label(f, de ? 'Beispieldaten' : 'sample data', px, h * 0.95, { size: 9, a: 0.6 })
    },
  }
}
