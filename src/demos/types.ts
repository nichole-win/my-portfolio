import type { Lang } from '../i18n'

export interface Colors { fg: string; accent: string; bg: string; surface: string; muted: string }
export interface Ptr { x: number; y: number; down: boolean; inside: boolean; id: number }
export interface Frame {
  ctx: CanvasRenderingContext2D
  w: number; h: number
  /** layout scale: 1 at a 560px wide canvas */
  k: number
  time: number; dt: number; loop: number
  /** wall clock in seconds, for effects that react to the visitor */
  now: number
  c: Colors; ptr: Ptr
  interactive: boolean
  seek: (t: number) => void
}
export interface Demo {
  duration: number
  hint: string
  /** the demo needs two-axis dragging, so the canvas must capture touch */
  drag?: boolean
  draw: (f: Frame) => void
}
export type MakeDemo = (lang: Lang) => Demo
