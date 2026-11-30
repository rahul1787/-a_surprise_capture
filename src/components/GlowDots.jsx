import { useMemo } from 'react'
import useMedia from '../hooks/useMedia'
import './GlowDots.css'

// Tiny glowing white dots, all the same size (set in GlowDots.css).
//   variant="float" → dots at irregular random positions, each drifting extremely slowly within a few px of its own spot (PIN unlock)
//   variant="fall"  → individual dots falling from the top edge to the bottom edge, then restarting at the top (wishes)
// `n` is the approximate dot count on desktop, `nMobile` on phones.
const rnd = (a, b) => a + Math.random() * (b - a)
const sgn = () => (Math.random() < .5 ? -1 : 1)
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
const FALL_SECONDS = 4.2   // ~0.24 screen-heights per second, measured from the reference video

export default function GlowDots({ variant = 'float', n = 30, nMobile = n }) {
  const mobile = useMedia('(max-width: 720px)')
  const count = mobile ? nMobile : n

  const dots = useMemo(() => {
    if (variant === 'fall') {
      // Every dot is independent. They start above the top edge and enter one after another across the first fall (like the reference
      // video: the section opens empty and fills from the top), after which each dot simply loops. Columns are evenly sized lanes.
      const lanes = shuffle(Array.from({ length: count }, (_, i) => i))
      return Array.from({ length: count }, (_, i) => ({
        l: (lanes[i] + rnd(.15, .85)) / count * 100, o: rnd(.7, 1), d: FALL_SECONDS, dl: ((i + rnd(0, .6)) / count) * FALL_SECONDS,
      }))
    }
    // Irregular scatter: random positions; each new dot takes the best of 3 random spots (so no big voids appear), never on top of another dot.
    const pts = [], dist = (p, q) => Math.hypot((p.l - q.l) * 1.6, p.t - q.t)
    for (let tries = 0; pts.length < count && tries < count * 40; tries++) {
      let best = null, bd = -1
      for (let c = 0; c < 3; c++) {
        const p = { l: rnd(1.5, 98.5), t: rnd(2, 98) }, d = pts.length ? Math.min(...pts.map(q => dist(p, q))) : 99
        if (d > bd) { bd = d; best = p }
      }
      if (bd > 3.2 || pts.length === 0) pts.push(best)
    }
    // Movement stays within ~10px of the dot's own spot, so the overall distribution never changes.
    return pts.map(p => ({ ...p, o: rnd(.85, 1), d: rnd(7, 13), dl: -rnd(0, 13), tw: rnd(6, 12),
      dx: sgn() * rnd(5, 10), dy: sgn() * rnd(5, 10), dx2: sgn() * rnd(5, 10), dy2: sgn() * rnd(5, 10) }))
  }, [variant, count])

  // A dot that has just left the bottom edge comes back at the top in a new random column, so the pattern never repeats.
  const reseat = e => { e.currentTarget.style.left = rnd(1, 99) + '%' }

  return (
    <div className={`gd-layer gd-${variant}`} aria-hidden>
      {dots.map((p, i) => (
        <span key={variant + count + '-' + i} className="gd-dot" onAnimationIteration={variant === 'fall' ? reseat : undefined} style={{
          left: p.l + '%', ...(p.t !== undefined ? { top: p.t + '%' } : {}),
          '--o': p.o, '--d': p.d + 's', '--dl': p.dl + 's',
          ...(p.dx !== undefined ? { '--tw': p.tw + 's', '--dx': p.dx + 'px', '--dy': p.dy + 'px', '--dx2': p.dx2 + 'px', '--dy2': p.dy2 + 'px' } : {}),
        }} />
      ))}
    </div>
  )
}
