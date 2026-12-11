import type { ArtKind } from '../data'
import { useLang } from '../i18n'

// Small diagrams, one per project. Decorative: every fact shown is also in the case study text.
const t = { fontFamily: 'var(--font-mono)', fontSize: 10 } as const
const muted = 'var(--muted)'
const line = 'var(--line-hi)'
const accent = 'var(--accent)'

function Art({ kind }: { kind: ArtKind }) {
  const labels = useLang().t.art
  switch (kind) {
    case 'deadlines':
      return (
        <>
          <path d="M20 70H300" stroke={line} />
          <path d="M20 70H190" stroke={accent} strokeWidth={2} />
          {[[20, labels.firstSeen], [108, '24h'], [190, '72h'], [300, labels.days]].map(([x, label], i) => (
            <g key={label}>
              <path d={`M${x} 56V84`} stroke={i < 3 ? accent : line} />
              <circle cx={x} cy={70} r={4} fill={i < 3 ? accent : 'var(--surface)'} stroke={accent} />
              <text x={x} y={104} textAnchor={i === 0 ? 'start' : i === 3 ? 'end' : 'middle'} fill={muted} style={t}>{label}</text>
            </g>
          ))}
          <text x={20} y={36} fill={muted} style={t}>{labels.clock}</text>
        </>
      )
    case 'scatter':
      return (
        <>
          {[18, 34, 52, 72].map((r, i) => (
            <ellipse key={r} cx={120} cy={60} rx={r * 1.35} ry={r * 0.8} fill="none" stroke={accent} opacity={0.8 - i * 0.18} />
          ))}
          <circle cx={120} cy={60} r={6} fill={accent} />
          <path d="M184 40 306 12V108L184 80Z" fill="var(--surface)" />
          <path d="M184 40 306 12M184 80 306 108" stroke={line} strokeDasharray="3 4" />
          <path d="M184 38V82" stroke="var(--fg)" strokeWidth={4} strokeLinecap="round" />
          <text x={236} y={64} textAnchor="middle" fill={muted} style={t}>{labels.shadow}</text>
        </>
      )
    case 'halving':
      return (
        <>
          {[110, 210].map((x) => <path key={x} d={`M${x} 10V110`} stroke={line} strokeDasharray="3 4" />)}
          <g fill="none" stroke={muted} opacity={0.7}>
            <path d="M16 96C50 84 80 80 110 78" />
            <path d="M16 90C50 60 80 54 110 52" />
            <path d="M16 100C60 96 120 70 210 66" />
            <path d="M16 80C60 40 140 38 210 40S280 38 304 37" />
          </g>
          <path d="M16 104C80 100 150 74 210 46S280 18 304 16" fill="none" stroke={accent} strokeWidth={2} />
          <circle cx={304} cy={16} r={3.5} fill={accent} />
        </>
      )
    case 'tiers':
      return (
        <>
          {labels.tiers.map((label, i) => (
            <g key={label}>
              <rect x={88 - i * 24} y={8 + i * 27} width={90 + i * 48} height={23} rx={3} fill="none" stroke={line} />
              <text x={133} y={23 + i * 27} textAnchor="middle" fill={muted} style={t}>{label}</text>
            </g>
          ))}
          <rect x={268} y={8} width={34} height={104} rx={3} fill="none" stroke={accent} />
          <text transform="translate(289 60) rotate(-90)" textAnchor="middle" fill={accent} style={t}>GPAI</text>
        </>
      )
    case 'podium':
      return (
        <>
          <path d="M60 104H260" stroke={line} />
          {[[70, 50, '2'], [132, 30, '1'], [194, 68, '3']].map(([x, y, place]) => (
            <g key={place}>
              <rect x={x} y={y} width={56} height={104 - Number(y)} rx={3} fill={place === '3' ? accent : 'none'} fillOpacity={0.16} stroke={place === '3' ? accent : line} />
              <text x={Number(x) + 28} y={Number(y) + 20} textAnchor="middle" fill={place === '3' ? accent : muted} style={t}>{place}</text>
            </g>
          ))}
        </>
      )
    case 'ring': {
      // every member looks the same on purpose: a ring signature hides which one signed
      const pts = Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 - Math.PI / 2
        return [160 + Math.cos(a) * 46, 60 + Math.sin(a) * 46]
      })
      return (
        <>
          <circle cx={160} cy={60} r={46} fill="none" stroke={accent} />
          {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={6} fill="var(--surface)" stroke={muted} />)}
          <text x={160} y={64} textAnchor="middle" fill={muted} style={t}>{labels.signer}</text>
        </>
      )
    }
    case 'matrix':
      return (
        <>
          {Array.from({ length: 60 }, (_, i) => {
            const rated = (i * 7) % 11 < 4
            const predicted = i === 27
            return <rect key={i} x={46 + (i % 12) * 19} y={14 + Math.floor(i / 12) * 19} width={15} height={15} rx={2}
              fill={predicted || rated ? accent : 'none'} fillOpacity={predicted ? 1 : 0.28} stroke={predicted ? accent : line} />
          })}
        </>
      )
  }
}

export default function ProjectArt({ kind }: { kind: ArtKind }) {
  return (
    <svg viewBox="0 0 320 120" className="h-full w-full" aria-hidden>
      <Art kind={kind} />
    </svg>
  )
}
