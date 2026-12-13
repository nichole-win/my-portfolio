import { useEffect, useRef, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { useLang } from '../i18n'

/**
 * A slow, simplified piano piece in the spirit of Satie's Gymnopédie No. 1 (1888, public domain),
 * played by a small synthesiser: no recording, nothing to license.
 * Off by default and only starts after a click, as browsers require.
 */
const G = { bass: 98, chord: [246.94, 293.66, 369.99] } // Gmaj7
const D = { bass: 73.42, chord: [220, 277.18, 369.99] } // Dmaj7
const [Fs5, A5, G5, E5, D5, Cs5, B4, A4] = [739.99, 880, 783.99, 659.25, 587.33, 554.37, 493.88, 440]
// [chord, melody as [freq, startBeat, lengthBeats]] per 3-beat bar
const BARS: [typeof G, [number, number, number][]][] = [
  [G, []], [D, []],
  [G, [[Fs5, 0, 3]]], [D, [[A5, 0, 2], [G5, 2, 1]]],
  [G, [[Fs5, 0, 1], [E5, 1, 1], [D5, 2, 1]]], [D, [[Cs5, 0, 3]]],
  [G, [[B4, 0, 1], [Cs5, 1, 1], [D5, 2, 1]]], [D, [[A4, 0, 3]]],
]
const BEAT = 0.95

function createPiano() {
  const ctx = new AudioContext()
  const master = ctx.createGain(); master.gain.value = 0
  const tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 2600
  // a soft echo gives the room
  const echo = ctx.createDelay(1); echo.delayTime.value = 0.38
  const fb = ctx.createGain(); fb.gain.value = 0.38
  const damp = ctx.createBiquadFilter(); damp.type = 'lowpass'; damp.frequency.value = 1500
  const wet = ctx.createGain(); wet.gain.value = 0.32
  tone.connect(master); tone.connect(echo); echo.connect(damp); damp.connect(fb); fb.connect(echo); damp.connect(wet); wet.connect(master)
  master.connect(ctx.destination)

  const note = (f: number, at: number, len: number, vel: number) => {
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(vel, at + 0.012)
    g.gain.exponentialRampToValueAtTime(vel * 0.35, at + 0.5)
    g.gain.exponentialRampToValueAtTime(0.0001, at + len)
    g.connect(tone)
    ;[[1, 1], [2, 0.32], [3, 0.12], [4, 0.05]].forEach(([m, a], i) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f * m; o.detune.value = i ? 0 : (Math.random() - 0.5) * 4
      const h = ctx.createGain(); h.gain.value = a
      o.connect(h); h.connect(g); o.start(at); o.stop(at + len + 0.1)
    })
  }

  let next = ctx.currentTime + 0.3, bar = 0, timer = 0
  const schedule = () => {
    while (next < ctx.currentTime + 4) {
      const [c, mel] = BARS[bar % BARS.length]
      note(c.bass, next, BEAT * 3.2, 0.34)
      c.chord.forEach((f, i) => note(f, next + BEAT * 1, BEAT * 2.4, 0.07 + i * 0.004))
      mel.forEach(([f, b, l]) => note(f, next + b * BEAT, BEAT * l + 1.2, 0.2))
      next += BEAT * 3; bar++
    }
    timer = window.setTimeout(schedule, 800)
  }
  schedule()

  return {
    fadeIn() { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.linearRampToValueAtTime(0.6, ctx.currentTime + 2) },
    fadeOut() { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(master.gain.value, ctx.currentTime); master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8) },
    close() { clearTimeout(timer); ctx.close() },
    resume: () => ctx.resume(),
  }
}

export default function SoundToggle() {
  const { t } = useLang()
  const [on, setOn] = useState(false)
  const drone = useRef<ReturnType<typeof createPiano> | null>(null)
  useEffect(() => () => drone.current?.close(), [])

  const toggle = async () => {
    if (!on) {
      drone.current ??= createPiano()
      await drone.current.resume()
      drone.current.fadeIn()
      setOn(true)
    } else {
      drone.current?.fadeOut()
      setOn(false)
    }
  }
  return (
    <button className="btn w-11 !px-0" onClick={toggle} aria-pressed={on} aria-label={on ? t.soundOff : t.soundOn} title={on ? t.soundOff : t.soundOn}>
      {on ? <Volume2 size={17} /> : <VolumeX size={17} />}
    </button>
  )
}
