import type { ArtKind } from '../data'
import type { MakeDemo } from './types'
import { firstSeen } from './firstseen'
import { umbra } from './umbra'
import { hyperband } from './hyperband'
import { ringSig } from './ring'
import { recs } from './recs'
import { podium } from './podium'
import { aiAct } from './aiact'

export const demos: Record<ArtKind, MakeDemo> = {
  deadlines: firstSeen, scatter: umbra, halving: hyperband, ring: ringSig, matrix: recs, podium, tiers: aiAct,
}
