import { useMemo } from 'react'
import useMedia from '../hooks/useMedia'
import './UnlockTrail.css'

// Unlock background: twinkling stars, drifting gold sparkles, slow gold dust and a warm breathing glow. Pure CSS animation, no JS loops.

// Small seeded random generator: the "random" layout is identical on every load (no jumping on re-render).
const rng = seed => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }

// Stars across the whole screen (percent positions): tiny white ones plus a few golden / glowing ones. Never in rows, never crowded.
const makeField = n => {
  const r = rng(99), pts = []
  for (let tries = 0; pts.length < n && tries < n * 60; tries++) {
    const p = { x: 1.5 + r() * 97, y: 2 + r() * 96 }
    if (pts.every(q => Math.hypot((p.x - q.x) * 1.5, p.y - q.y) > 7.5)) pts.push(p)
  }
  return pts.map(p => {
    const k = r(), kind = k < .14 ? 'spark' : k < .5 ? 'glow' : 'tiny'
    return { ...p, kind, gold: r() < .22, s: kind === 'spark' ? 9 + r() * 7 : kind === 'glow' ? 2.2 + r() * 1.4 : 1.2 + r() * 1.1, d: 2.4 + r() * 4.6, dl: -r() * 7, lo: .12 + r() * .35 }
  })
}

// Extra tiny stars on top: small white stars, a few golden, some with a soft glow.
const makeExtra = (n, avoid) => {
  const r = rng(313), pts = []
  for (let tries = 0; pts.length < n && tries < n * 80; tries++) {
    const p = { x: 1.5 + r() * 97, y: 2 + r() * 96 }
    if (avoid.every(q => Math.hypot((p.x - q.x) * 1.5, p.y - q.y) > 5) && pts.every(q => Math.hypot((p.x - q.x) * 1.5, p.y - q.y) > 6)) pts.push(p)
  }
  return pts.map(p => {
    const glow = r() < .3
    return { ...p, kind: glow ? 'glow' : 'tiny', gold: r() < .22, s: glow ? 2 + r() * 1.2 : 1 + r() * 1.1, d: 2.2 + r() * 5, dl: -r() * 8, lo: .08 + r() * .3 }
  })
}

// Four-point gold / ivory sparkles with a soft glow that drift gently.
const makeSparks = n => {
  const r = rng(7)
  return Array.from({ length: n }, (_, i) => ({ x: 3 + r() * 94, y: 4 + r() * 92, s: 9 + r() * 13, c: i % 2 ? '#E7C98A' : '#FFF2D6', d: 3 + r() * 3.5, dl: -r() * 6, dx: (r() - .5) * 28, dy: (r() - .5) * 28 }))
}

// Tiny gold specks rising slowly from the bottom.
const makeDust = n => {
  const r = rng(41)
  return Array.from({ length: n }, () => ({ x: 2 + r() * 96, w: 2 + r() * 3, t: 14 + r() * 14, dl: -r() * 28, dx: (r() - .5) * 80 }))
}

const SPARK_PATH = 'M0-10Q1.4-1.4 10 0Q1.4 1.4 0 10Q-1.4 1.4-10 0Q-1.4-1.4 0-10Z'

export default function UnlockTrail() {
  const mobile = useMedia('(max-width: 720px)')
  const field = useMemo(() => makeField(mobile ? 26 : 44), [mobile])
  const extra = useMemo(() => makeExtra(mobile ? 18 : 32, field), [mobile, field])
  const sparks = useMemo(() => makeSparks(mobile ? 11 : 16), [mobile])
  const dust = useMemo(() => makeDust(mobile ? 16 : 26), [mobile])

  return (
    <div className="ut" aria-hidden>
      <div className="ut-blob" />
      <div className="ut-stars">
        {[...field, ...extra].map((s, i) => (
          <span key={i} className={`ut-star ut-${s.kind}${s.gold ? ' ut-gold' : ''}`}
            style={{ left: s.x + '%', top: s.y + '%', width: s.s, height: s.s, '--d': s.d + 's', '--dl': s.dl + 's', '--lo': s.lo }} />
        ))}
      </div>
      <div className="ut-sparks">
        {sparks.map((s, i) => (
          <span key={i} className="ut-sp" style={{ left: s.x + '%', top: s.y + '%', '--s': s.s + 'px', '--c': s.c, '--d': s.d + 's', '--dl': s.dl + 's', '--dx': s.dx + 'px', '--dy': s.dy + 'px' }}>
            <svg viewBox="-10 -10 20 20"><path d={SPARK_PATH} /></svg>
          </span>
        ))}
      </div>
      <div className="ut-dusts">
        {dust.map((d, i) => (
          <i key={i} className="ut-dust" style={{ left: d.x + '%', '--w': d.w + 'px', '--t': d.t + 's', '--dl': d.dl + 's', '--x': d.dx + 'px' }} />
        ))}
      </div>
    </div>
  )
}
