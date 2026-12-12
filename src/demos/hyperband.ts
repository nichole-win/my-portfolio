import type { MakeDemo } from './types'
import { MISS, check, clamp, cross, label, lerp, rng, seg } from './fx'

interface Cfg { fin: number; rate: number }
interface Job { cfg: number; e0: number; e1: number }
interface Strat { waves: Job[][]; pick: number; budget: number; last: Int16Array }
const R_MAX = 27
const acc = (c: Cfg, e: number) => c.fin * (1 - Math.exp(-c.rate * e))

function build(seed: number) {
  const R = rng(seed)
  const pool: Cfg[] = Array.from({ length: 27 }, () => {
    const fin = 0.55 + 0.4 * Math.pow(R(), 0.8)
    // slow starters tend to finish higher, so early rankings can mislead
    const rate = clamp(0.62 - (0.5 * (fin - 0.55)) / 0.4 + (R() - 0.5) * 0.22, 0.04, 0.7)
    return { fin, rate }
  })
  const best = pool.reduce((b, c, i) => (acc(c, R_MAX) > acc(pool[b], R_MAX) ? i : b), 0)
  const shuffled = () => pool.map((_, i) => i).sort(() => R() - 0.5)

  const bracket = (ids: number[], s: number) => {
    let alive = ids.slice()
    const waves: Job[][] = []
    let prev = 0
    for (let i = 0; i <= s; i++) {
      const r = Math.pow(3, 3 - s + i)
      waves.push(alive.map((cfg) => ({ cfg, e0: prev, e1: r })))
      prev = r
      const keep = Math.max(1, Math.floor(ids.length / Math.pow(3, i + 1)))
      alive = alive.sort((a, b) => acc(pool[b], r) - acc(pool[a], r)).slice(0, keep)
    }
    return { waves, winner: alive[0] }
  }
  const finish = (waves: Job[][], pick: number): Strat => {
    const last = new Int16Array(27).fill(-1)
    waves.forEach((w, i) => w.forEach((j) => { last[j.cfg] = i }))
    const budget = waves.flat().reduce((a, j) => a + (j.e1 - j.e0), 0)
    return { waves, pick, budget, last }
  }
  const bestOf = (ids: number[]) => ids.reduce((b, i) => (acc(pool[i], R_MAX) > acc(pool[b], R_MAX) ? i : b), ids[0])

  const sh = bracket(pool.map((_, i) => i), 3)
  const hbBrackets = [3, 2, 1, 0].map((s) => bracket(s === 3 ? pool.map((_, i) => i) : shuffled().slice(0, [4, 6, 12][s]), s))
  const hb = finish(hbBrackets.flatMap((b) => b.waves), bestOf(hbBrackets.map((b) => b.winner)))
  const rsIds = shuffled().slice(0, clamp(Math.round(hb.budget / R_MAX), 4, 27))
  const rs = finish([rsIds.map((cfg) => ({ cfg, e0: 0, e1: R_MAX }))], bestOf(rsIds))
  return { pool, best, strats: [rs, finish(sh.waves, sh.winner), hb] }
}

export const hyperband: MakeDemo = (lang) => {
  const de = lang === 'de'
  const base = Math.floor(Math.random() * 1e6)
  let cache: { loop: number; data: ReturnType<typeof build> } | null = null
  const tally = { n: 0, ok: [0, 0, 0], counted: -1 }
  const names = [['Random Search', 'Random'], ['Successive Halving', 'Halving'], ['Hyperband', 'Hyperband']]
  return {
    duration: 20,
    hint: de ? 'jede Schleife ist ein neuer Zufallslauf; die Bilanz rechts unten zählt mit' : 'every loop is a fresh random run; the tally keeps score',
    draw(f) {
      const { ctx, w, h, time, c, k, loop } = f
      if (cache?.loop !== loop) cache = { loop, data: build(base + loop * 101) }
      const { pool, best, strats } = cache.data
      const colW = w / 3
      const p = seg(time, 0.6, 15.5)
      const finished = p >= 1
      if (finished && tally.counted !== loop) {
        tally.counted = loop; tally.n++
        strats.forEach((s, i) => { if (s.pick === best) tally.ok[i]++ })
      }
      strats.forEach((s, col) => {
        const x0 = col * colW + w * 0.035, x1 = (col + 1) * colW - w * 0.025
        const y0 = h * 0.24, y1 = h * 0.8
        const X = (e: number) => lerp(x0, x1, e / R_MAX)
        const Y = (a: number) => lerp(y1, y0, a)
        label(f, names[col][colW < 170 ? 1 : 0], x0, h * 0.07, { color: col === 2 ? c.accent : c.fg, size: 10.5, weight: col === 2 ? 700 : 400 })
        label(f, `${s.budget} ${de ? 'Epochen' : 'epochs'}`, x0, h * 0.14, { size: 9 })
        ctx.save(); ctx.strokeStyle = c.fg; ctx.globalAlpha = 0.18
        ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo(x1, y1); ctx.moveTo(x0, y0); ctx.lineTo(x0, y1); ctx.stroke(); ctx.restore()

        const W = s.waves.length
        const cw = finished ? W : Math.floor(p * W)
        const frac = p * W - cw
        const reach = new Float32Array(27)
        s.waves.forEach((wave, wi) => wave.forEach((j) => {
          if (wi < cw) reach[j.cfg] = Math.max(reach[j.cfg], j.e1)
          else if (wi === cw) reach[j.cfg] = Math.max(reach[j.cfg], lerp(j.e0, j.e1, frac))
        }))
        const curve = (i: number, e: number) => {
          ctx.beginPath()
          for (let x = 0; x <= e; x += 1) ctx.lineTo(X(x), Y(acc(pool[i], x)))
          ctx.lineTo(X(e), Y(acc(pool[i], e)))
          ctx.stroke()
        }
        ctx.lineWidth = 1.2 * k
        for (let i = 0; i < 27; i++) {
          if (reach[i] <= 0) continue
          const active = !finished && s.last[i] >= cw
          ctx.strokeStyle = c.fg; ctx.globalAlpha = active ? 0.85 : 0.2
          curve(i, reach[i])
        }
        ctx.globalAlpha = 1
        if (finished) {
          if (s.pick !== best) {
            ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = MISS; ctx.lineWidth = 1.4 * k
            curve(best, R_MAX); ctx.restore()
          }
          ctx.strokeStyle = c.accent; ctx.lineWidth = 2.6 * k
          curve(s.pick, R_MAX)
          const ok = s.pick === best
          const vx = x0 + 10 * k
          if (ok) check(ctx, vx, h * 0.88, 5 * k, c.accent); else cross(ctx, vx, h * 0.88, 4.5 * k, MISS)
          label(f, ok ? (de ? 'beste gefunden' : 'found the best') : (de ? 'beste verpasst' : 'missed the best'), vx + 12 * k, h * 0.88, { color: ok ? c.accent : MISS, size: 9.5 })
        }
      })
      if (tally.n > 0) {
        const t = tally.ok.map((v) => `${v}/${tally.n}`)
        label(f, `${de ? 'Bilanz' : 'tally'}  RS ${t[0]} · SH ${t[1]} · HB ${t[2]}`, w * 0.97, h * 0.955, { align: 'right', size: 9.5, color: c.fg })
      }
      label(f, de ? 'Beispielsimulation' : 'illustrative simulation', w * 0.035, h * 0.955, { size: 9, a: 0.7 })
    },
  }
}
