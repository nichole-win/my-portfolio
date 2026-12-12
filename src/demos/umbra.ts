import type { MakeDemo } from './types'
import { clamp, label, lerp, out3, seg } from './fx'

const field = typeof document === 'undefined' ? null : document.createElement('canvas')

const segHit = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number, dx: number, dy: number) => {
  const d = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx)
  if (d === 0) return false
  const t = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / d
  const u = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / d
  return t >= 0 && t <= 1 && u >= 0 && u <= 1
}
const distSeg = (px: number, py: number, ax: number, ay: number, bx: number, by: number) => {
  const dx = bx - ax, dy = by - ay
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1))
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
}

// beam windows (seconds): LAO swings the hot lobe toward the doctor, RAO toward the nurse
const BEAMS = [{ a: 2, b: 6.2, ang: Math.PI }, { a: 8.5, b: 14.5, ang: 0 }]

export const umbra: MakeDemo = (lang) => {
  const de = lang === 'de'
  let drag: 'nurse' | 'shield' | null = null
  let nurseO: [number, number] | null = null
  let shieldO: [number, number] | null = null
  let lastUser = -1e9
  let lastPid = 0
  const phases: [number, string][] = [
    [0, de ? 'Schutzkleidung an' : 'gown up'],
    [2, de ? 'Durchleuchtung · LAO' : 'fluoro · LAO'],
    [6.2, de ? 'Strahl aus: Hand des Patienten halten' : 'beam off: hold the patient’s hand'],
    [8.5, de ? 'RAO: der heiße Lappen wandert zu Ihnen' : 'RAO: the hot lobe swings to you'],
    [10, de ? 'Schutzschild hereinrollen' : 'roll the shield in'],
    [11.3, de ? 'sicherer Boden: im Schatten' : 'safe ground: stand in the shadow'],
    [14.5, de ? 'Auswertung' : 'debrief'],
  ]
  return {
    duration: 16,
    drag: true,
    hint: de ? 'ziehen Sie die Pflegekraft und den Schild' : 'drag the nurse and the shield around',
    draw(f) {
      const { ctx, w, h, time, c, k, ptr } = f
      const m = w * 0.17 // one "metre" on screen
      const S = { x: w * 0.4, y: h * 0.5 }
      const sp = out3(seg(time, 10, 11.3))
      const L = h * 0.13

      let nx = w * 0.66, ny = h * 0.5
      let sx = w * 0.53, sy = h * lerp(0.86, 0.5, sp)

      if (f.interactive) {
        if (ptr.down && !drag && ptr.id !== lastPid) {
          lastPid = ptr.id
          const dn = Math.hypot(ptr.x - (nurseO ? nurseO[0] * w : nx), ptr.y - (nurseO ? nurseO[1] * h : ny))
          const cs = shieldO ? [shieldO[0] * w, shieldO[1] * h] : [sx, sy]
          const ds = distSeg(ptr.x, ptr.y, cs[0], cs[1] - L, cs[0], cs[1] + L)
          if (dn < 26) drag = 'nurse'
          else if (ds < 24) drag = 'shield'
        }
        if (!ptr.down) drag = null
        if (drag) {
          lastUser = f.now
          const p: [number, number] = [clamp(ptr.x / w, 0.05, 0.95), clamp(ptr.y / h, 0.1, 0.9)]
          if (drag === 'nurse') nurseO = p
          else shieldO = p
        }
        if (f.now - lastUser > 4) { nurseO = null; shieldO = null }
      }
      if (nurseO) { nx = nurseO[0] * w; ny = nurseO[1] * h }
      if (shieldO) { sx = shieldO[0] * w; sy = shieldO[1] * h }
      const sh = { ax: sx, ay: sy - L, bx: sx, by: sy + L }

      const beam = BEAMS.find((b) => time >= b.a && time < b.b)
      const next = BEAMS.find((b) => b.b > time) ?? BEAMS[0]
      const ang = (beam ?? next).ang

      const dose = (px: number, py: number) => {
        const dx = px - S.x, dy = py - S.y
        const dist = Math.hypot(dx, dy) || 1
        const d = Math.max(dist / m, 1)
        const cos = (dx * Math.cos(ang) + dy * Math.sin(ang)) / dist
        const lobe = 0.1 + 0.9 * Math.pow((cos + 1) / 2, 3)
        const blocked = segHit(S.x, S.y, px, py, sh.ax, sh.ay, sh.bx, sh.by)
        return { v: (lobe / (d * d)) * (blocked ? 0.15 : 1), blocked }
      }
      const heat = (v: number) => Math.pow(clamp(v * 1.15), 0.6)

      if (beam) {
        const fade = out3(seg(time, beam.a, beam.a + 0.4))
        // coarse grid drawn small, then scaled up smoothly into a soft heat map
        const cell = Math.max(7, Math.round(w / 70))
        const gw = Math.ceil(w / cell), gh = Math.ceil(h / cell)
        if (field) {
          if (field.width !== gw || field.height !== gh) { field.width = gw; field.height = gh }
          const fx = field.getContext('2d')!
          fx.clearRect(0, 0, gw, gh)
          for (let gy = 0; gy < gh; gy++) {
            for (let gx = 0; gx < gw; gx++) {
              const { v } = dose((gx + 0.5) * cell, (gy + 0.5) * cell)
              const hv = heat(v)
              if (hv < 0.2) continue
              fx.fillStyle = `hsl(${46 - hv * 84} 92% 56%)`
              fx.globalAlpha = Math.min(0.62, 0.62 * (hv - 0.1))
              fx.fillRect(gx, gy, 1, 1)
            }
          }
          ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.globalAlpha = fade
          ctx.drawImage(field, 0, 0, gw * cell, gh * cell); ctx.restore()
        }
        ctx.globalAlpha = 1
        // ripple as the beam starts
        const rp = seg(time, beam.a, beam.a + 1.1)
        if (rp > 0 && rp < 1) {
          ctx.save(); ctx.strokeStyle = c.fg; ctx.globalAlpha = (1 - rp) * 0.5
          ctx.beginPath(); ctx.arc(S.x, S.y, rp * w * 0.5, 0, Math.PI * 2); ctx.stroke(); ctx.restore()
        }
        // shadow edges
        ctx.save(); ctx.strokeStyle = c.fg; ctx.globalAlpha = 0.3; ctx.setLineDash([3, 4])
        for (const [ex, ey] of [[sh.ax, sh.ay], [sh.bx, sh.by]]) {
          const vx = ex - S.x, vy = ey - S.y, len = Math.hypot(vx, vy)
          ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + (vx / len) * w, ey + (vy / len) * w); ctx.stroke()
        }
        ctx.restore()
      }

      // table + patient
      ctx.save()
      ctx.fillStyle = c.bg; ctx.strokeStyle = c.fg; ctx.globalAlpha = 0.9
      ctx.beginPath(); ctx.roundRect(S.x - w * 0.032, h * 0.33, w * 0.064, h * 0.34, 6); ctx.fill(); ctx.globalAlpha = 0.35; ctx.stroke()
      ctx.globalAlpha = 0.5; ctx.fillStyle = c.fg
      ctx.beginPath(); ctx.ellipse(S.x, S.y, w * 0.016, h * 0.13, 0, 0, Math.PI * 2); ctx.fill()
      ctx.restore()
      // tube
      ctx.fillStyle = c.fg
      ctx.beginPath(); ctx.arc(S.x + Math.cos(ang) * w * 0.07, S.y + Math.sin(ang) * w * 0.07, 5 * k, 0, Math.PI * 2); ctx.fill()
      label(f, 'tube', S.x + Math.cos(ang) * w * 0.07, S.y + Math.sin(ang) * w * 0.07 - 12 * k, { align: 'center', size: 9 })
      // doctor
      ctx.fillStyle = c.muted
      ctx.beginPath(); ctx.arc(S.x - w * 0.11, S.y, 7 * k, 0, Math.PI * 2); ctx.fill()
      label(f, de ? 'Arzt' : 'doctor', S.x - w * 0.11, S.y + 17 * k, { align: 'center', size: 9 })
      // shield
      ctx.save(); ctx.strokeStyle = c.fg; ctx.lineWidth = 4 * k; ctx.lineCap = 'round'
      ctx.beginPath(); ctx.moveTo(sh.ax, sh.ay); ctx.lineTo(sh.bx, sh.by); ctx.stroke(); ctx.restore()
      label(f, de ? 'Schild' : 'shield', sx + 12 * k, sy, { size: 9 })

      // nurse + readout
      const nd = beam ? dose(nx, ny) : { v: 0, blocked: false }
      const nh = heat(nd.v)
      ctx.save()
      ctx.strokeStyle = nd.v > 0 ? `hsl(${46 - nh * 84} 92% 60%)` : c.accent
      ctx.lineWidth = 2.5 * k
      ctx.beginPath(); ctx.arc(nx, ny, 12 * k, 0, Math.PI * 2); ctx.stroke()
      ctx.fillStyle = c.accent
      ctx.beginPath(); ctx.arc(nx, ny, 6 * k, 0, Math.PI * 2); ctx.fill(); ctx.restore()
      label(f, de ? 'Sie' : 'you', nx, ny + 24 * k, { align: 'center', color: c.accent, size: 9.5 })

      const rx = w * 0.97
      label(f, `${de ? 'Dosis' : 'dose'} ${nd.v.toFixed(2)}`, rx, h * 0.06, { align: 'right', color: c.fg, size: 10.5 })
      ctx.save(); ctx.globalAlpha = 0.14; ctx.fillStyle = c.fg
      ctx.fillRect(rx - w * 0.2, h * 0.1, w * 0.2, 4 * k); ctx.globalAlpha = 1
      ctx.fillStyle = `hsl(${46 - nh * 84} 92% 56%)`
      ctx.fillRect(rx - w * 0.2, h * 0.1, w * 0.2 * clamp(nh), 4 * k); ctx.restore()
      if (beam && nd.blocked) label(f, de ? 'im Schatten ✓' : 'in the shadow ✓', rx, h * 0.15, { align: 'right', color: c.accent, size: 9.5 })

      const phase = [...phases].reverse().find(([t]) => time >= t)!
      label(f, phase[1], w * 0.03, h * 0.06, { color: c.fg, size: 10.5 })
      label(f, de ? 'relative Einheiten · Lehrmodell, kein Dosimeter' : 'relative units · teaching model, not a dosimeter', w * 0.03, h * 0.95, { size: 9, a: 0.7 })
    },
  }
}
