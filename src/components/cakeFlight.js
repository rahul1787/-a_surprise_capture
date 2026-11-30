// Pure flight simulation for the ten butterflies that rest on the cake and fly off when the candles are blown.
// No DOM and no React: CakeButterflies.jsx owns rendering. All positions are in "stage" pixels (the visible screen, origin top-left).
//
// Resting  -> every butterfly sits still on the front-right side of the cake (wings open, no flapping).
// Takeoff  -> wings start to flutter, they lift slowly, then split: some drift LEFT, the rest drift RIGHT, speeding up gradually.
// Free flight -> each butterfly steers (turn-rate limited, so paths are smooth curves) towards its own sequence of waypoints:
//   the far left / right edges, the centre, the top, the bottom ... so the whole screen is covered and paths keep crossing the centre.
// Depth    -> every butterfly has a depth z (towards / away from the viewer) and a layer `side` (+1 = in front of the cake,
//   -1 = behind it). Depth drives perspective scale and tilt. The layer only changes while the butterfly is OUTSIDE the cake's
//   silhouette (alpha mask), so it never pops through the cake: it really goes around it.
const TAU = Math.PI * 2
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const lerp = (a, b, t) => a + (b - a) * t
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t) }
const wrapA = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a }
const wrapD = a => { while (a > 180) a -= 360; while (a < -180) a += 360; return a }

export const COUNT = 10
export const FOCAL = 1000                  // perspective focal length (px): scale = FOCAL / (FOCAL - z)
export const persp = z => FOCAL / (FOCAL - clamp(z, -600, 600))

// Rest layout, in cake-image pixels (905 x 996): [x, y, width, roll°, colour variant, tier half-width]. Ten butterflies, each with its own colour,
// laid out like the cake reference picture: 2 on the top tier, 5 on the middle, 3 on the bottom one, scattered in a diagonal flow, never on a top surface.
// Each one lies on the curved side of its tier: its bank (turn about the vertical axis) follows the tier's curvature, so it is foreshortened the
// closer it is to the silhouette edge - it hugs the cake instead of floating in front of it.
export const IMG_W = 905, IMG_H = 996
const CAKE_CX = 452
const bankFor = (x, R) => 0.72 * Math.asin(clamp((x - CAKE_CX) / R, -0.95, 0.95)) * 180 / Math.PI
const RAW = [
  [502, 328, 168, -8, 0, 205], [612, 352, 160, 12, 1, 205],                                                               // top tier
  [548, 446, 176, -14, 2, 290], [655, 528, 164, 10, 4, 290], [430, 500, 176, -12, 5, 290], [546, 590, 174, 6, 6, 290], [722, 604, 150, 14, 7, 290],   // middle tier
  [543, 708, 176, -6, 8, 380], [676, 700, 170, 10, 9, 380], [772, 752, 138, 12, 3, 380],                                  // bottom tier
]
export const REST = RAW.map(([x, y, w, roll, v, R]) => [x, y, w, roll, v, bankFor(x, R)])
// which way each butterfly lifts off (-1 left, +1 right)
const DIRS = [-1, -1, 1, -1, 1, -1, 1, 1, -1, 1]
const SEQ = ['X', 'C', 'X', 'T', 'C', 'X', 'B', 'C', 'S', 'X']

export function createFlock({ W, H, rest, cake, rnd = Math.random, reduce = false }) {
  const f = { W, H, t: 0, started: false, reduce, cake, bs: [], stats: { flips: 0, badFlips: 0, clamps: 0 } }

  function metrics() {
    f.fly = clamp(Math.min(W, H) * 0.118, 58, 114)
    f.base = clamp(Math.hypot(f.W, f.H) * 0.125, 100, 270)
    for (const b of f.bs) {
      b.flySize = f.fly * b.sz
      b.speed = f.base * b.sf
      b.r = b.speed / b.omega
      b.mx = b.flySize * 0.72 + 8
    }
  }
  for (let i = 0; i < COUNT; i++) {
    const r = rest[i]
    f.bs.push({
      i, variant: REST[i][4], dir: DIRS[i],
      rx: r.x, ry: r.y, rsize: r.size, rroll: r.roll,
      x: r.x, y: r.y, z: 0, side: 1, sideTarget: 1, size: r.size, roll: r.roll, pitch: 0, bank: r.bank || 0, bodyRot: 0, a: 0, op: 1,
      hd: 0, v: 0, turn: 0, k: 0,
      sf: 0.84 + rnd() * 0.36, omega: 1.15 + rnd() * 0.55, sz: 0.88 + rnd() * 0.3,
      wd: rnd() * 0.32, ld: 0, f0: 3.4 + rnd() * 1.5, amp0: 62 + rnd() * 10, wph: 0,
      ph: rnd() * TAU, wobF: 0.7 + rnd() * 0.8, depthPh: rnd() * TAU, flipAt: 0,
      wp: null, wpT: 0, seq: i * 3,
    })
  }
  metrics()

  f.setStage = (w, h, c) => { f.W = w; f.H = h; if (c) f.cake = c; metrics() }
  f.setRest = rs => { if (f.started) return; rs.forEach((r, i) => { const b = f.bs[i]; b.rx = b.x = r.x; b.ry = b.y = r.y; b.rsize = b.size = r.size; b.rroll = b.roll = r.roll; b.bank = r.bank || 0 }) }

  function bounds(b) { return { x0: b.mx, x1: f.W - b.mx, y0: b.mx, y1: f.H - b.mx } }
  function pick(b, type) {
    const { x0, x1, y0, y1 } = bounds(b), ins = 0
    const cx = f.cake ? f.cake.cx : f.W / 2
    const rx = (lo, hi) => lerp(lo, hi, rnd())
    let x, y
    if (type === 'S') type = b.x < cx ? 'L' : 'R'
    if (type === 'X') type = b.x < cx ? 'R' : 'L'
    if (type === 'L') { x = rx(x0, x0 + f.W * 0.05); y = rx(f.H * 0.16, f.H * 0.8) }
    else if (type === 'R') { x = rx(x1 - f.W * 0.05, x1); y = rx(f.H * 0.16, f.H * 0.8) }
    else if (type === 'C') { x = cx + (rnd() - 0.5) * Math.min(f.W * 0.24, 320); y = rx(f.H * 0.28, f.H * 0.66) }
    else if (type === 'T') { x = rx(f.W * 0.2, f.W * 0.8); y = rx(y0, y0 + f.H * 0.1) }
    else { x = rx(f.W * 0.2, f.W * 0.8); y = rx(y1 - f.H * 0.12, y1) }   // 'B'
    b.wp = { x: clamp(x, x0, x1), y: clamp(y, y0, y1), type }; b.wpT = 0
  }

  f.start = () => {
    if (f.started) return
    f.started = true; f.t = 0
    for (const b of f.bs) {
      b.ld = b.wd + 0.35 + rnd() * 0.45                           // flutter first, then lift off
      const up = -Math.PI / 2, spread = (0.45 + rnd() * 0.5)       // 25°-55° off vertical, to the left or right
      b.hd = up + b.dir * spread
      b.flipAt = b.ld + [1.8, 3.6, 6][b.i % 3] + rnd() * 1.3   // alternate behind / in front of the cake
      if (!f.reduce) pick(b, b.dir < 0 ? 'L' : 'R')
    }
  }

  const inside = (x, y, r) => f.cake && f.cake.inside ? f.cake.inside(x, y, r) : false

  f.step = dt => {
    dt = clamp(dt, 0, 0.05)
    if (!f.started) return
    f.t += dt
    const t = f.t
    for (const b of f.bs) {
      // ---- wings: start from the resting (open) pose, so the change is continuous ----
      const tw = t - b.wd
      if (tw > 0) {
        const ramp = smooth(tw / 1.8)
        if (f.reduce) { b.wph += TAU * 0.7 * dt; b.a = 16 * (1 - Math.cos(b.wph)) / 2 }
        else {
          const fr = lerp(1.7, b.f0, ramp) * (1 + 0.1 * Math.sin(0.9 * t + b.ph))
          b.wph += TAU * fr * dt
          b.a = lerp(30, b.amp0, ramp) * Math.pow((1 - Math.cos(b.wph)) / 2, 0.85)
        }
      }
      if (f.reduce) continue
      const tl = t - b.ld
      if (tl <= 0) continue
      const m = smooth(tl / 1.9)                                   // lift-off progress 0..1
      // ---- speed: slow lift, gradual acceleration, then moderate cruising ----
      b.v = b.speed * (0.07 + 0.93 * smooth((tl - 0.3) / 3.4))
      // ---- steering towards the current waypoint, with soft edge avoidance ----
      b.wpT += dt
      const dx = b.wp.x - b.x, dy = b.wp.y - b.y, dist = Math.hypot(dx, dy)
      if (dist < Math.max(b.flySize * 0.9, b.r * 1.15) || b.wpT > 9) { b.seq++; pick(b, SEQ[b.seq % SEQ.length]) }
      let tx = (b.wp.x - b.x), ty = (b.wp.y - b.y); const tl2 = Math.hypot(tx, ty) || 1; tx /= tl2; ty /= tl2
      const zone = b.mx + b.r * 0.4
      const pl = clamp((zone - b.x) / zone, 0, 1), pr = clamp((b.x - (f.W - zone)) / zone, 0, 1)
      const pt = clamp((zone - b.y) / zone, 0, 1), pb = clamp((b.y - (f.H - zone)) / zone, 0, 1)
      tx += (pl - pr) * 2.2; ty += (pt - pb) * 2.2
      const want = Math.atan2(ty, tx)
      const wob = 0.4 * Math.sin(b.wobF * t + b.ph) * m
      const maxTurn = b.omega * (0.55 + 0.45 * m) * dt
      const dpsi = clamp(wrapA(want - b.hd), -maxTurn, maxTurn) + wob * dt
      b.hd = wrapA(b.hd + dpsi)
      b.turn += (dpsi / Math.max(dt, 1e-4) - b.turn) * (1 - Math.exp(-dt * 5))
      b.x += Math.cos(b.hd) * b.v * dt; b.y += Math.sin(b.hd) * b.v * dt
      b.x = clamp(b.x, b.mx, f.W - b.mx); b.y = clamp(b.y, b.mx, f.H - b.mx)
      // ---- size: grows from resting size to flying size while lifting (it comes towards the viewer) ----
      const baseSize = lerp(b.rsize, b.flySize, smooth(tl / 2.6))
      // ---- depth + layer ----
      if (t > b.flipAt) { b.sideTarget = -b.sideTarget; b.flipAt = t + 3.2 + rnd() * 2.2 }
      const dp = 0.5 + 0.5 * Math.sin(0.35 * t + b.depthPh)
      const mag = b.sideTarget > 0 ? 90 + 150 * dp : 110 + 190 * dp
      const target = b.sideTarget * mag * (b.sideTarget > 0 ? m : 1)
      let nz = b.z + (target - b.z) * (1 - Math.exp(-dt * 1.5))
      if (b.side > 0 && nz < 0 || b.side < 0 && nz > 0) {          // about to cross the cake plane
        const r = baseSize * 0.55
        if (inside(b.x, b.y, r)) { nz = 0; f.stats.clamps++ }       // never through the cake: wait until clear of its silhouette
        else { b.side = -b.side; f.stats.flips++ }
      }
      b.z = nz
      const s = persp(b.z)
      b.size = baseSize * s
      b.op = 1 - 0.3 * clamp(-b.z / 300, 0, 1)
      // ---- orientation: head follows the heading, banks into turns, pitches with depth movement ----
      const headRoll = b.hd * 180 / Math.PI + 90
      b.k = 7 * m
      b.roll += wrapD(headRoll - b.roll) * (1 - Math.exp(-dt * b.k))
      b.pitch = m * (26 + 9 * Math.sin(0.8 * t + b.ph))
      b.bank += (clamp(b.turn * 16, -30, 30) * m - b.bank) * (1 - Math.exp(-dt * 4))
      b.bodyRot = m * 4 * Math.sin(b.wph + 0.6)
      b.oy = -m * b.size * 0.05 * Math.sin(b.wph)                  // body bobs with each wing beat
    }
  }
  return f
}
