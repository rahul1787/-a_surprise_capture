import { useMemo } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import UnlockTrail from './UnlockTrail'

// Every scene gets its own lit environment, then shared depth layers (bokeh, grain, vignette) sit on top.
const rnd = (a, b) => a + Math.random() * (b - a)
const GOLD = '#E7C98A', ANT = '#B58A48', IVORY = '#FFF2D6', PLUM = '#4a2a55'
const bgs = {
  // Unlock: deep plum with a soft violet glow above centre; the stars, sparkles and gold dust are drawn by <UnlockTrail />.
  unlock: 'radial-gradient(ellipse 70% 55% at 50% 38%,#4a2a5555,transparent),radial-gradient(100% 70% at 50% 115%,#302039,transparent 60%),linear-gradient(#080910,#13101d)',
  cake: 'radial-gradient(50% 55% at 50% 48%,#b58a4855,transparent 70%),radial-gradient(120% 70% at 50% 120%,#302039 0%,transparent 62%),linear-gradient(#080910,#12101c)',
  wishes: 'radial-gradient(60% 55% at 50% 48%,#b58a4838,transparent 72%),radial-gradient(90% 70% at 50% 110%,#302039 0%,transparent 62%),linear-gradient(#080910,#100d19 60%,#080910)',
  gallery: 'linear-gradient(#080910,#171322)',
  final: 'radial-gradient(45% 55% at 50% 52%,#e7c98a33,transparent 66%),radial-gradient(100% 70% at 50% 115%,#302039,transparent 60%),linear-gradient(#080910,#13101d)',
}

function Bokeh({ n, colors, size = [40, 150], alpha = [0.1, 0.28] }) {
  const orbs = useMemo(() => Array.from({ length: n }, (_, i) => ({ l: rnd(-5, 100), t: rnd(-5, 100), s: rnd(...size), c: colors[i % colors.length], o: rnd(...alpha), d: rnd(10, 22), dl: -rnd(0, 15), k: rnd(8, 46) })), [])
  return orbs.map((o, i) => (
    <div key={i} className="layer" style={{ '--k': o.k }}>
      <span className="orb" style={{ left: o.l + '%', top: o.t + '%', width: o.s, height: o.s, opacity: o.o, '--c': o.c, animationDuration: o.d + 's', animationDelay: o.dl + 's' }} />
    </div>
  ))
}
function Motes({ n }) {
  const m = useMemo(() => Array.from({ length: n }, () => ({ l: rnd(0, 100), t: rnd(0, 100), s: rnd(1.5, 3.5), d: rnd(3, 8), dl: -rnd(0, 8) })), [])
  return m.map((p, i) => <span key={i} className="mote" style={{ left: p.l + '%', top: p.t + '%', width: p.s, height: p.s, '--d': p.d + 's', animationDelay: p.dl + 's' }} />)
}
function Petals({ n }) {
  const p = useMemo(() => Array.from({ length: n }, (_, i) => ({ l: rnd(0, 100), s: rnd(14, 28), d: rnd(12, 24), dl: -rnd(0, 24), dx: rnd(-120, 120), c: [IVORY, GOLD, ANT, '#8a6aa0'][i % 4], o: rnd(0.4, 0.8) })), [])
  return p.map((q, i) => (
    <span key={i} className="petal" style={{ left: q.l + '%', '--d': q.d + 's', '--dx': q.dx + 'px', animationDelay: q.dl + 's', opacity: q.o }}>
      <svg viewBox="0 0 24 28" width={q.s} height={q.s * 1.15} style={{ display: 'block', animation: `sway ${3 + (i % 4)}s ease-in-out infinite alternate` }}>
        <path d="M12 0C21 8 21 20 12 28C3 20 3 8 12 0Z" fill={q.c} /><path d="M12 3V25" stroke="#fff" strokeOpacity=".35" />
      </svg>
    </span>
  ))
}

export default function Backdrop({ scene }) {
  return (
    <div className="backdrop" aria-hidden>
      <AnimatePresence>
        <motion.div key={scene} className={`scene scene-${scene}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.3 }}>
          <div className="bg" style={{ background: bgs[scene] }} />
          {scene === 'unlock' && <UnlockTrail />}
          {scene === 'cake' && <><Bokeh n={12} colors={[GOLD, ANT]} alpha={[0.08, 0.2]} /><Motes n={28} /></>}
          {scene === 'wishes' && <div className="edge-mask"><Bokeh n={8} colors={[ANT, PLUM]} size={[80, 220]} alpha={[0.06, 0.16]} /><Petals n={14} /><Motes n={34} /></div>}
          {scene === 'gallery' && null}
          {scene === 'final' && <><div className="rays" /><Bokeh n={14} colors={[GOLD, IVORY]} /><Motes n={40} /></>}
        </motion.div>
      </AnimatePresence>
      {/* The unlock screen draws its own soft vignette inside its background, so the heavy shared vignette and grain are off there (they fade, so scene changes stay smooth). */}
      <div className="vignette" style={{ opacity: scene === 'unlock' ? 0 : 1, transition: 'opacity 1.3s' }} /><div className="grain" style={{ opacity: scene === 'unlock' ? 0 : .08, transition: 'opacity 1.3s' }} />
    </div>
  )
}
