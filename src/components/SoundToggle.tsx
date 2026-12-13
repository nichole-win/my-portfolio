import { useEffect, useRef, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { useLang } from '../i18n'

/**
 * A quiet ambient drone, synthesised in the browser (no audio files, nothing to license).
 * Off by default and only starts after a click, as browsers require.
 */
function createDrone() {
  const ctx = new AudioContext()
  const master = ctx.createGain()
  master.gain.value = 0
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 520
  filter.Q.value = 0.6
  filter.connect(master); master.connect(ctx.destination)

  // D minor pad: D2, A2, D3, F3, A3, with each voice slightly detuned for slow beating
  const notes = [73.42, 110, 146.83, 174.61, 220]
  const stops: (() => void)[] = []
  notes.forEach((f, i) => {
    for (const d of [-4, 4]) {
      const o = ctx.createOscillator()
      o.type = i < 2 ? 'sine' : 'triangle'
      o.frequency.value = f; o.detune.value = d
      const g = ctx.createGain(); g.gain.value = i < 2 ? 0.16 : 0.06
      o.connect(g); g.connect(filter); o.start()
      stops.push(() => o.stop())
    }
  })
  // a very slow swell on the filter so it breathes
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07
  const depth = ctx.createGain(); depth.gain.value = 240
  lfo.connect(depth); depth.connect(filter.frequency); lfo.start()
  stops.push(() => lfo.stop())

  return {
    fadeIn() { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 3) },
    fadeOut() { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(master.gain.value, ctx.currentTime); master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8) },
    close() { stops.forEach((s) => s()); ctx.close() },
    resume: () => ctx.resume(),
  }
}

export default function SoundToggle() {
  const { t } = useLang()
  const [on, setOn] = useState(false)
  const drone = useRef<ReturnType<typeof createDrone> | null>(null)
  useEffect(() => () => drone.current?.close(), [])

  const toggle = async () => {
    if (!on) {
      drone.current ??= createDrone()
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
