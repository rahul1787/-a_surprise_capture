// Candle flames, blow-out and smoke, drawn on one transparent canvas laid over the cake photo.
// No dependencies. Everything is sized in "S" units (S = canvas width = cake photo width).
// Smoke is a particle plume: a thin filament leaves the wick, wiggles, then a shared curl-noise
// wind folds it, spreads it and merges neighbouring plumes into one soft cloud that thins out.

// wick tips: x as a fraction of the cake width, y in S units from the top of the cake photo.
export const CANDLES = [0.3599, 0.4269, 0.4943, 0.5635, 0.635].map(x => ({ x, y: 0.0945 }))
// the canvas reaches 0.75 S above the photo so smoke has room to rise (see .cake-fx in global.css)
export const FX_ABOVE = 0.68 / 1.68

const rand = (a, b) => a + Math.random() * (b - a)
const sstep = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) }
// smooth organic noise from a few incommensurate sines
const wob = (t, s) => (Math.sin(t * 1.7 + s) + 0.6 * Math.sin(t * 2.9 + s * 1.3) + 0.35 * Math.sin(t * 5.3 + s * 2.1)) / 1.95
// 2D value noise + curl for the turbulent air
const hash = (x, y) => { const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h) }
const vnoise = (x, y) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf)
  return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) + hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v
}
const psi = (x, y, t) => vnoise(x + t * .35, y - t * .2) + .5 * vnoise(x * 2.1 + 7 - t * .5, y * 2.1 + 3)
function curl(x, y, t) {
  const e = .06
  return [(psi(x, y + e, t) - psi(x, y - e, t)) / (2 * e), -(psi(x + e, y, t) - psi(x - e, y, t)) / (2 * e)]
}

export function createCandleFx(canvas, { reduce = false } = {}) {
  const ctx = canvas.getContext('2d')
  let S = 300, OY = 0, dpr = 1, raf = 0, running = false, last = 0, T = 0, dead = false
  const parts = []
  const cs = CANDLES.map((c, i) => ({ ...c, i, state: 'off', t0: 0, ph: rand(0, 20), den: rand(.85, 1.15), emit: -1, ember: 0, nseed: rand(0, 50) }))
  // lumpy, warm-grey smoke puffs (3 variants) so the cloud looks billowy, not like smooth discs
  const sprs = [11, 23, 37].map(seed => {
    const c = document.createElement('canvas'); c.width = c.height = 128
    const g = c.getContext('2d'); let sd = seed
    const rn = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647 }
    const blob = (x, y, r, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r)
      ;[[0, a], [.35, a * .7], [.7, a * .22], [1, 0]].forEach(([o, al]) => gr.addColorStop(o, `rgba(192,186,190,${al})`)); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2) }
    blob(64, 64, 58, .22)
    for (let i = 0; i < 14; i++) { const an = rn() * 6.283, d = 8 + rn() * 34; blob(64 + Math.cos(an) * d, 64 + Math.sin(an) * d, 11 + rn() * 15, .55) }
    return c
  })
  const flick = reduce ? .3 : 1

  function resize() {
    const r = canvas.getBoundingClientRect(); if (!r.width) return
    dpr = Math.min(window.devicePixelRatio || 1, 2); S = r.width
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr)
    OY = r.height * FX_ABOVE; ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    if (!running) draw()
  }
  function set(lit, out) {
    const now = performance.now() / 1000
    cs.forEach((c, i) => {
      if (i < lit && c.state === 'off') { c.state = 'lit'; c.t0 = now }
      if (i < out && (c.state === 'lit' || c.state === 'off')) {
        if (c.state === 'off') { c.state = 'out'; c.ember = 0 } else { c.state = 'dying'; c.t0 = now }
      }
      if (i >= lit && i >= out && c.state !== 'off') { c.state = 'off'; c.emit = -1; c.ember = 0 } // reset (relight)
    })
    if (lit === 0 && out === 0) parts.length = 0
    start()
  }
  function start() { if (!running && !dead) { running = true; last = performance.now(); raf = requestAnimationFrame(loop) } }

  function flame(c, now, sz, lean, bright) {
    const x = c.x * S, y = OY + c.y * S, t = now
    const n1 = wob(t * 1.15, c.nseed), n2 = wob(t * 1.9 + 3, c.nseed + 9), n3 = wob(t * .8 + 7, c.nseed + 4)
    const h = .092 * S * sz * (1 + .075 * n1 * flick + (Math.random() - .5) * .02 * flick)
    const w = .0185 * S * Math.pow(sz, .75) * (1 + .06 * n2 * flick)
    const sway = .1 * n3 * flick + lean * .95
    const tx = x + sway * h, ty = y - h * (1 - .22 * Math.abs(lean))
    const br = bright * (.9 + .1 * n2 * flick)
    // light on the wax and rim around the candle (small, soft, flickering)
    ctx.globalCompositeOperation = 'lighter'
    let g = ctx.createRadialGradient(x, y + .02 * S, 0, x, y + .02 * S, .075 * S)
    g.addColorStop(0, `rgba(255,170,80,${.2 * br})`); g.addColorStop(1, 'rgba(255,120,40,0)')
    ctx.fillStyle = g; ctx.fillRect(x - .08 * S, y - .06 * S, .16 * S, .16 * S)
    ctx.save(); ctx.translate(x, y + .17 * S); ctx.scale(1, .3)   // glow pooling on the frosting
    g = ctx.createRadialGradient(0, 0, 0, 0, 0, .13 * S)
    g.addColorStop(0, `rgba(255,150,60,${.14 * br})`); g.addColorStop(1, 'rgba(255,110,30,0)')
    ctx.fillStyle = g; ctx.fillRect(-.13 * S, -.13 * S, .26 * S, .26 * S); ctx.restore()
    g = ctx.createRadialGradient(x, y - h * .45, 0, x, y - h * .45, h * 1.3)  // tight halo around the flame
    g.addColorStop(0, `rgba(255,175,70,${.22 * br})`); g.addColorStop(.5, `rgba(255,130,40,${.06 * br})`); g.addColorStop(1, 'rgba(255,100,20,0)')
    ctx.fillStyle = g; ctx.fillRect(x - h * 1.4, y - h * 1.9, h * 2.8, h * 2.8)
    const shape = (k, kw, c0, c1, op) => {
      const ww = w * kw, hh = h * k, X = x + (tx - x) * k, Y = y - hh * (1 - .0)
      ctx.beginPath(); ctx.moveTo(x, y + ww * .55)
      ctx.bezierCurveTo(x - ww * 1.3, y + ww * .05, x - ww * .9 + (X - x) * .12, y - hh * .55, X, Y)
      ctx.bezierCurveTo(x + ww * .9 + (X - x) * .12, y - hh * .55, x + ww * 1.3, y + ww * .05, x, y + ww * .55)
      const gr = ctx.createLinearGradient(0, y + ww * .55, 0, Y); gr.addColorStop(0, c0); gr.addColorStop(1, c1)
      ctx.globalCompositeOperation = op; ctx.fillStyle = gr; ctx.fill()
    }
    shape(1, 1, `rgba(255,115,25,${.9 * br})`, 'rgba(255,165,50,0)', 'source-over')
    shape(.8, .76, `rgba(255,185,55,${.95 * br})`, `rgba(255,230,140,${.25 * br})`, 'lighter')
    shape(.5, .45, `rgba(255,250,228,${br})`, 'rgba(255,244,200,.1)', 'lighter')
    g = ctx.createRadialGradient(x, y + w * .1, 0, x, y + w * .1, w * .75)  // blue base
    g.addColorStop(0, `rgba(95,140,255,${.7 * br})`); g.addColorStop(1, 'rgba(95,140,255,0)')
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g
    ctx.beginPath(); ctx.ellipse(x, y + w * .1, w * .8, w * .95, 0, 0, 7); ctx.fill()
    ctx.globalCompositeOperation = 'source-over'
  }

  // Simple smoke: one thin wisp per candle that rises, curls gently, widens a little and fades.
  function emit(c, dt) {
    const e = c.emit
    const rate = e < .9 ? 55 : 55 * Math.exp(-(e - .9) / .3)
    let n = rate * c.den * dt * (reduce ? .5 : 1) + Math.random()
    while (n-- >= 1) {
      parts.push({ x: c.x * S + rand(-.4, .4), y: OY + (c.y - .004) * S, vx: 0, vy: -.07 * S, age: 0, rot: rand(0, 6.283),
        life: reduce ? 1.8 : rand(2.8, 3.8), r0: rand(.003, .0042) * S, r1: rand(.014, .022) * S, a: rand(.08, .11), spr: sprs[(Math.random() * 3) | 0], c })
    }
  }
  function drawSmoke(dt) {
    ctx.globalCompositeOperation = 'source-over'
    const rm = reduce ? .4 : 1
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.age += dt
      if (p.age > p.life) { parts.splice(i, 1); continue }
      const k = p.age / p.life
      const [cx] = curl(p.x / S * 5, p.y / S * 5, T * .7)
      const sway = Math.cos(p.age * 3.4 + p.c.ph) * .02 * S * sstep(.1, 1.2, p.age) * rm   // gentle curl, grows as it rises
      const tvx = sway + cx * .03 * S * sstep(.2, 1, p.age) * rm + .004 * S
      const tvy = -.075 * S * (1 - .55 * k)
      const f = Math.min(1, dt * 3)
      p.vx += (tvx - p.vx) * f; p.vy += (tvy - p.vy) * f
      p.x += p.vx * dt; p.y += p.vy * dt
      const r = p.r0 + (p.r1 - p.r0) * Math.pow(k, .7)
      const a = p.a * Math.min(1, p.age / .1) * Math.pow(1 - k, 1.3)
      if (a < .002) continue
      const cs_ = Math.cos(p.rot) * dpr, sn_ = Math.sin(p.rot) * dpr
      ctx.globalAlpha = a; ctx.setTransform(cs_, sn_, -sn_, cs_, p.x * dpr, p.y * dpr); ctx.drawImage(p.spr, -r, -r, r * 2, r * 2)
    }
    ctx.globalAlpha = 1; ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  function draw(dt = 0, now = performance.now() / 1000) {
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr)
    let busy = false
    for (const c of cs) {
      if (c.state === 'lit') {
        const p = Math.min(1, Math.max(0, now - c.t0) / (reduce ? .3 : .65))
        const sz = p < 1 ? sstep(0, 1, p) * (1 + .22 * Math.sin(p * Math.PI)) : 1
        flame(c, now, sz, 0, .35 + .65 * sstep(0, .5, p)); busy = true
      } else if (c.state === 'dying') {
        const D = reduce ? .3 : .62, p = Math.max(0, now - c.t0) / D
        if (p >= 1) { c.state = 'out'; c.emit = 0; c.ember = 1 }
        else {
          const lean = Math.min(1.15, Math.pow(p, .7) * 1.3), sz = Math.max(.05, 1 - Math.pow(p, 1.7) * .93) * (1 + .22 * p * Math.sin(p * 55 + c.ph))
          flame(c, now, sz, lean, 1 - p * .55); busy = true
          if (p > .8 && c.emit < 0) c.emit = 0 // smoke starts just as the flame is dying
        }
      }
      if (c.emit >= 0) {
        if (dt) { c.emit += dt; if (c.emit < 2.2) emit(c, dt) }
        if (c.emit < 2.4) busy = true
      }
      if (c.ember > 0) {
        if (dt) c.ember = Math.max(0, c.ember - dt * .42)
        const x = c.x * S, y = OY + c.y * S, r = .011 * S, a = c.ember * (.8 + .2 * Math.sin(now * 17 + c.ph))
        ctx.globalCompositeOperation = 'lighter'
        const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.6); g.addColorStop(0, `rgba(255,120,45,${.9 * a})`); g.addColorStop(1, 'rgba(255,60,0,0)')
        ctx.fillStyle = g; ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); ctx.globalCompositeOperation = 'source-over'; busy = true
      }
    }
    if (dt) T += dt
    if (parts.length) { drawSmoke(dt); busy = true }
    return busy
  }
  function loop(ms) {
    if (dead) return
    const dt = Math.min(.05, (ms - last) / 1000); last = ms
    const busy = draw(dt, ms / 1000)
    if (busy) raf = requestAnimationFrame(loop); else running = false
  }
  resize(); 
  return { set, resize, destroy() { dead = true; cancelAnimationFrame(raf) }, _parts: parts }
}
