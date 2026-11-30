// Pure flight simulation for the five wishes-screen butterflies (no DOM, no React).
// Phase 1 (entry): all five spawn together, scattered, just outside the BOTTOM-RIGHT corner and glide diagonally to a scattered
//   cluster in the TOP-LEFT area, crossing the centre on the way.
// Phase 2 (free flight): each butterfly keeps flying forever. Steering is turn-rate limited (curved paths, never sudden reversals),
//   soft boundary steering keeps them inside the screen, and every third target is a point near the screen centre so they keep
//   returning through the text area.  Butterflies 0-2 are drawn BEHIND the text, 3-4 IN FRONT (fixed for the whole animation).
const TAU = Math.PI * 2
const wrap = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a }
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

export const COUNT = 5
export const BACK_COUNT = 3
export const isFront = i => i >= BACK_COUNT
export const calcSize = (W, H) => clamp(Math.min(W, H) * 0.17, 88, 140)   // identical for all five

// entry cluster (top-left) and spawn scatter (bottom-right), in units of the butterfly size
// Both are a loose staggered chevron pointing up-left (leader out front, wingmen trailing at different depths and spacings), so the
// group enters and settles as one natural formation instead of a straight line.
const CLUSTER = [[0, .55], [2.0, 0], [1.7, 2.3], [3.7, .8], [4.2, 2.9]]
const SPAWN = [[0, .3], [1.9, -.5], [1.5, 1.5], [3.5, .1], [3.9, 1.9]]

export function createFlock(W, H, rnd = Math.random) {
  const f = { W, H, t: 0, reachedTop: false, onTop: null, bs: [], stats: { clamps: 0, minGap: 1e9 } }

  function metrics() {
    f.size = calcSize(f.W, f.H)
    f.m = f.size * 0.62 + 4                                   // sprite half-extent (rotated) + 4px: nothing is ever clipped
    f.base = clamp(Math.hypot(f.W, f.H) * 0.095, 80, 190)     // px/s, scales with the screen
    for (const b of f.bs) { b.speed = f.base * b.sf; b.omega = b.wf; b.r = b.speed / b.omega; b.zone = 1.15 * b.r; b.arrive = Math.max(f.size * .9, 1.2 * b.r) }
  }
  const tm = b => f.m + 16 + b.zone + 4
  const others = b => f.bs.filter(o => o !== b)

  function entryTarget(i) {                          // scattered cluster just inside the top-left boundary zone
    const e = tm(f.bs[i]), kx = Math.min(1, (f.W * 0.9 - 2 * e) / (4.4 * f.size))
    return [e + CLUSTER[i][0] * f.size * kx, e + CLUSTER[i][1] * f.size * 0.55]
  }

  for (let i = 0; i < COUNT; i++) {
    const b = { i, sf: .93 + rnd() * .14, wf: 1.35 + rnd() * .4, ph: rnd() * TAU, kOff: [0, 1, 2, 0, 1][i], k: 0, sector: i * TAU / COUNT + rnd() * .6, entry: true, inside: false, front: isFront(i) }
    f.bs.push(b)
  }
  metrics()
  f.bs.forEach((b, i) => {
    b.x = f.W + 0.8 * f.size + SPAWN[i][0] * f.size; b.y = f.H + 0.8 * f.size + SPAWN[i][1] * f.size
    ;[b.tx, b.ty] = entryTarget(i)
    b.ang = Math.atan2(b.ty - b.y, b.tx - b.x)
  })

  function pickNext(b) {
    b.k++
    const center = (b.k + b.kOff) % 3 === 0
    const mine = others(b)
    const crowd = (x, y) => Math.min(...mine.map(o => Math.hypot(o.tx - x, o.ty - y)), 1e9)
    let best = null, bs = -1e9
    const tries = center ? 6 : 10
    b.sector += 1.9 + rnd() * .9                                  // each butterfly's outward direction keeps rotating, but offset from the others
    for (let n = 0; n < tries; n++) {
      let x, y
      if (center) { x = f.W * (.5 + (rnd() - .5) * .22); y = f.H * (.5 + (rnd() - .5) * .3) }
      else {                                                      // outward leg: a moderate ring around the centre (never near the edges/corners)
        const a = b.sector + (rnd() - .5) * 1.3, u = .62 + rnd() * .26
        const hx = f.W / 2 - tm(b), hy = f.H / 2 - tm(b)
        x = f.W / 2 + Math.cos(a) * hx * u; y = f.H / 2 + Math.sin(a) * hy * u
      }
      const d = Math.hypot(x - b.x, y - b.y)
      const turn = Math.abs(wrap(Math.atan2(y - b.y, x - b.x) - b.ang))
      let s = -turn * 1.2 - Math.max(0, 2 * f.size - crowd(x, y)) / f.size * 2
      if (!center) s -= Math.max(0, .16 * Math.hypot(f.W, f.H) - d) / 120
      if (s > bs) { bs = s; best = [x, y] }
    }
    ;[b.tx, b.ty] = best
  }

  f.step = dt => {
    dt = Math.min(dt, 0.05); f.t += dt
    const sepR = 2.1 * f.size
    for (const b of f.bs) {
      let dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy) || 1
      let vx = dx / d, vy = dy / d
      let wall = 0, slow = 1
      if (b.inside) {                                                 // soft boundary steering (smooth curved turns)
        const ms = f.m + 16, Z = b.zone, l = (Z - (b.x - ms)) / Z, r = (Z - (f.W - ms - b.x)) / Z, t = (Z - (b.y - ms)) / Z, bt = (Z - (f.H - ms - b.y)) / Z
        const K = 5, q = v => K * Math.sqrt(Math.min(v, 1))     // pushes in early, so the turn is finished before the wall
        if (l > 0) vx += q(l); if (r > 0) vx -= q(r); if (t > 0) vy += q(t); if (bt > 0) vy -= q(bt)
        wall = Math.min(1, Math.max(l, r, t, bt, 0))
        const L = b.r * 1.1, px = b.x + Math.cos(b.ang) * L, py = b.y + Math.sin(b.ang) * L   // look-ahead: heading into a wall? steer away now
        vx += 6 * (Math.max(0, ms - px) - Math.max(0, px - (f.W - ms))) / L; vy += 6 * (Math.max(0, ms - py) - Math.max(0, py - (f.H - ms))) / L
      }
      for (const o of f.bs) {                                         // keep spacing between butterflies (weaker next to walls)
        if (o === b) continue
        const ox = b.x - o.x, oy = b.y - o.y, od = Math.hypot(ox, oy) || 1
        if (od < sepR) { const w = (sepR - od) / sepR, k = 2.4 * w * w * (1 - .8 * wall); vx += ox / od * k; vy += oy / od * k }
        if (od < 1.3 * f.size && (-ox * Math.cos(b.ang) - oy * Math.sin(b.ang)) / od > .5) slow = Math.min(slow, .55 + .45 * od / (1.3 * f.size))   // someone right ahead: ease off
      }
      const des = Math.atan2(vy, vx), lim = b.omega * dt
      b.ang += clamp(wrap(des - b.ang), -lim, lim)
      const sp = b.speed * (1 + .05 * Math.sin(f.t * .8 + b.ph)) * slow
      b.x += Math.cos(b.ang) * sp * dt; b.y += Math.sin(b.ang) * sp * dt
      if (!b.inside && b.x >= f.m && b.x <= f.W - f.m && b.y >= f.m && b.y <= f.H - f.m) b.inside = true
      if (b.inside) {                                                 // safety net only; should never trigger
        const cx = clamp(b.x, f.m, f.W - f.m), cy = clamp(b.y, f.m, f.H - f.m)
        if (cx !== b.x || cy !== b.y) { f.stats.clamps++; b.x = cx; b.y = cy }
      }
      if (d < b.arrive) { if (b.entry) b.entry = false; pickNext(b) }
    }
    for (let i = 0; i < COUNT; i++) for (let j = i + 1; j < COUNT; j++) {
      const a = f.bs[i], c = f.bs[j]; if (a.inside && c.inside) f.stats.minGap = Math.min(f.stats.minGap, Math.hypot(a.x - c.x, a.y - c.y))
    }
    if (!f.reachedTop) {                                             // group's first arrival in the top area
      const topLine = Math.max(f.H * .35, entryTarget(0)[1] + .6 * f.size)   // top area = upper 35% (a bit more on very short screens)
      const inTop = f.bs.filter(b => b.inside && b.y <= topLine).length   // top area = upper 35% of the screen; "group arrived" = 3 of 5 are there
      if (inTop >= 3 || f.t > 40) { f.reachedTop = true; f.topAt = f.t; f.onTop && f.onTop() }
    }
  }

  f.placeStatic = () => { f.bs.forEach((b, i) => { [b.x, b.y] = entryTarget(i); b.ang = Math.atan2(f.H * .5 - b.y, f.W * .5 - b.x) + Math.PI }) }   // reduced motion: rest in the top-left cluster

  f.resize = (W, H) => {
    const sx = W / f.W, sy = H / f.H
    for (const b of f.bs) { b.x *= sx; b.y *= sy; b.tx *= sx; b.ty *= sy }
    f.W = W; f.H = H; metrics()
  }
  return f
}
