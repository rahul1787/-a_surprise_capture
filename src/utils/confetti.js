// Depth-aware confetti: two soft "cannons" from the bottom corners. Far pieces are
// small, slow and faint; near pieces are bigger and brighter. Pieces tumble in 3D
// (height scales with cos) and a few gold glints twinkle near the centre.
export function launchConfetti(count = 90) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const c = document.createElement('canvas')
  Object.assign(c.style, { position: 'fixed', inset: 0, zIndex: 99, pointerEvents: 'none' })
  const dpr = window.devicePixelRatio || 1, W = innerWidth, H = innerHeight
  c.width = W * dpr; c.height = H * dpr
  document.body.appendChild(c)
  const ctx = c.getContext('2d'); ctx.scale(dpr, dpr)
  const cols = ['#e6c58a', '#f4d3d6', '#c98a96', '#faf3e6', '#b5405f', '#f2dba8']
  const ps = Array.from({ length: count }, (_, i) => {
    const z = Math.random(), left = i % 2 === 0, k = 0.7 + z * 0.5
    return { x: left ? -8 : W + 8, y: H * (0.8 + Math.random() * 0.15),
      vx: (left ? 1 : -1) * (4 + Math.random() * 7) * k, vy: -(13 + Math.random() * 11) * k,
      g: 0.16 + z * 0.14, s: 4 + z * 7, a: 0.4 + z * 0.6, t: Math.random() * 6, vt: 0.08 + Math.random() * 0.14,
      r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.14, col: cols[i % cols.length], shape: i % 5 === 0 ? 'c' : i % 7 === 0 ? 'r' : 'p' }
  })
  const glints = Array.from({ length: 16 }, () => ({ x: W * (0.2 + Math.random() * 0.6), y: H * (0.2 + Math.random() * 0.45), s: 3 + Math.random() * 5, o: Math.random() * 90 }))
  let f = 0
  const star = (x, y, s) => { ctx.beginPath(); ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s, y); ctx.quadraticCurveTo(x, y, x, y + s); ctx.quadraticCurveTo(x, y, x - s, y); ctx.quadraticCurveTo(x, y, x, y - s); ctx.fill() }
  const tick = () => {
    ctx.clearRect(0, 0, W, H)
    const fade = Math.min(1, (260 - f) / 70)
    ps.forEach(p => {
      p.vy += p.g; p.vx *= 0.985; p.vy *= 0.992; p.x += p.vx; p.y += p.vy; p.t += p.vt; p.r += p.vr
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.col; ctx.globalAlpha = p.a * fade
      const sq = Math.max(0.15, Math.abs(Math.cos(p.t)))
      if (p.shape === 'c') { ctx.beginPath(); ctx.ellipse(0, 0, p.s / 2, (p.s / 2) * sq, 0, 0, 7); ctx.fill() }
      else if (p.shape === 'r') ctx.fillRect(-p.s * 1.4, -1, p.s * 2.8, 2.2 * sq + 0.6)
      else ctx.fillRect(-p.s / 2, (-p.s * 0.28) * sq, p.s, p.s * 0.56 * sq)
      ctx.restore()
    })
    ctx.fillStyle = '#fff3d0'
    glints.forEach(g => { const l = (f - g.o) / 40; if (l > 0 && l < 1) { ctx.globalAlpha = Math.sin(l * Math.PI) * 0.9 * fade; star(g.x, g.y, g.s * (0.5 + l)) } })
    if (++f < 260) requestAnimationFrame(tick); else c.remove()
  }
  tick()
}
