import type { MakeDemo } from './types'
import { inOut, label, lerp, out3, rrect, seg } from './fx'

export const aiAct: MakeDemo = (lang) => {
  const de = lang === 'de'
  const tiers = de ? ['unannehmbar', 'hohes Risiko', 'begrenztes Risiko', 'minimales Risiko', 'KI mit allgemeinem Verwendungszweck (GPAI)'] : ['unacceptable', 'high risk', 'limited risk', 'minimal risk', 'general-purpose AI (GPAI)']
  const ex: [string, string][] = de
    ? [['Social Scoring durch Behörden', 'verboten'], ['Bewerbungs-Screening', 'strenge Pflichten vor dem Start'], ['Kunden-Chatbot', 'muss sich als KI zu erkennen geben'], ['Spamfilter', 'keine zusätzlichen Pflichten'], ['Basismodell', 'Dokumentations- und Transparenzpflichten']]
    : [['Social scoring by authorities', 'prohibited'], ['CV screening tool', 'strict duties before launch'], ['Customer chatbot', 'must disclose it is an AI'], ['Spam filter', 'no extra duties'], ['Foundation model', 'documentation and transparency duties']]
  const SLOT = 3
  let lastPid = 0
  return {
    duration: SLOT * 5,
    hint: de ? 'klicken Sie auf eine Stufe, um ein Beispiel zu sehen' : 'click a tier to see an example land in it',
    draw(f) {
      const { ctx, w, h, time, c, k, ptr } = f
      const px = w * 0.05, pw = w * 0.58
      const geo = (i: number) => {
        if (i === 4) return { x: px, y: h * 0.83, w: pw, h: h * 0.1 }
        const tw = pw * (0.5 + i * 0.16)
        return { x: px + (pw - tw) / 2, y: h * 0.1 + i * h * 0.175, w: tw, h: h * 0.145 }
      }
      if (f.interactive && ptr.down && ptr.id !== lastPid) {
        lastPid = ptr.id
        for (let i = 0; i < 5; i++) {
          const g = geo(i)
          if (ptr.x >= g.x && ptr.x <= g.x + g.w && ptr.y >= g.y && ptr.y <= g.y + g.h) f.seek(i * SLOT + 0.2)
        }
      }
      const slot = Math.min(4, Math.floor(time / SLOT))
      const tau = time - slot * SLOT
      const hot = out3(seg(tau, 1.4, 1.8)) * (1 - seg(tau, 2.7, 3))
      for (let i = 0; i < 5; i++) {
        const g = geo(i), on = i === slot ? hot : 0
        ctx.save()
        ctx.fillStyle = c.accent; ctx.globalAlpha = 0.04 + on * 0.2
        rrect(ctx, g.x, g.y, g.w, g.h, 6); ctx.fill()
        ctx.strokeStyle = on > 0.05 ? c.accent : c.fg; ctx.globalAlpha = on > 0.05 ? 1 : 0.22; ctx.lineWidth = 1.2
        rrect(ctx, g.x, g.y, g.w, g.h, 6); ctx.stroke(); ctx.restore()
        label(f, tiers[i], g.x + g.w / 2, g.y + g.h / 2, { align: 'center', color: on > 0.05 ? c.accent : c.muted, size: i === 4 ? 9.5 : 10.5, a: 1 - on * 0.97 })
      }
      // the example card travels from the side panel into its tier
      const g = geo(slot), cw = w * 0.27, chh = h * 0.1
      const sx = w * 0.7, sy = h * 0.3
      const tx = g.x + (g.w - cw) / 2, ty = g.y + (g.h - chh) / 2
      const mv = inOut(seg(tau, 0.5, 1.4))
      const appear = out3(seg(tau, 0, 0.4)), gone = 1 - seg(tau, 2.7, 3)
      const x = lerp(sx, tx, mv), y = lerp(sy, ty, mv)
      ctx.save(); ctx.globalAlpha = appear * gone; ctx.translate(x + cw / 2, y + chh / 2); ctx.scale(0.9 + 0.1 * appear, 0.9 + 0.1 * appear)
      ctx.fillStyle = c.surface; ctx.strokeStyle = c.accent; ctx.lineWidth = 1.5
      rrect(ctx, -cw / 2, -chh / 2, cw, chh, 5); ctx.fill(); ctx.stroke(); ctx.restore()
      const words = ex[slot][0]
      label(f, words.length > 20 ? words.slice(0, words.lastIndexOf(' ', 20)) : words, x + cw / 2, y + chh / 2 - (words.length > 20 ? 6 * k : 0), { align: 'center', color: c.fg, a: appear * gone, size: 9.5 })
      if (words.length > 20) label(f, words.slice(words.lastIndexOf(' ', 20) + 1), x + cw / 2, y + chh / 2 + 6 * k, { align: 'center', color: c.fg, a: appear * gone, size: 9.5 })

      const op = out3(seg(tau, 1.5, 2)) * gone
      label(f, de ? 'DER AI ACT SAGT' : 'THE AI ACT SAYS', w * 0.7, h * 0.52, { size: 9.5, a: op })
      const ob = ex[slot][1].split(' '), lines: string[] = []
      ob.forEach((wd) => { const l = lines[lines.length - 1]; if (l && (l + ' ' + wd).length <= 22) lines[lines.length - 1] = l + ' ' + wd; else lines.push(wd) })
      label(f, tiers[slot].split(' (')[0], w * 0.7, h * 0.6, { color: c.fg, a: op, size: 10.5 })
      lines.forEach((ln, i) => label(f, ln, w * 0.7, h * 0.68 + i * 16 * k, { color: c.accent, a: op, size: 11, weight: 700 }))
    },
  }
}
