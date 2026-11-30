import { useEffect, useMemo, useRef } from 'react'
import { getPhotos } from '../../config/photos'
import useMedia from '../../hooks/useMedia'
import PhotoImage from './PhotoImage'

// DESIGN B — circular photo trail.
// A "curly ribbon" (prolate cycloid) gives one near-perfect ring with a long tail sweeping out
// of it. Every photo is its OWN 3D element riding that curve; the rotation moves photos along
// the path, nothing is rotated as one flat image.
const COUNT = 22
const U = 0.3            // horizontal drift per radian (relative to ring radius) — smaller = rounder ring
const TH = Math.PI * 1.5 // half-range of the curve parameter

function buildPath() {
  const pts = [], N = 700
  for (let i = 0; i <= N; i++) {
    const th = -TH + (2 * TH * i) / N
    pts.push({ x: U * th - Math.sin(th), y: -Math.cos(th) })
  }
  const len = [0]
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y))
  return { pts, len, total: len[len.length - 1] }
}
function at(path, s) { // position + tangent at arc-length s
  const { pts, len } = path
  let lo = 0, hi = len.length - 1
  while (hi - lo > 1) { const m = (lo + hi) >> 1; len[m] < s ? (lo = m) : (hi = m) }
  const f = (s - len[lo]) / (len[hi] - len[lo] || 1), a = pts[lo], b = pts[hi]
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, ang: Math.atan2(b.y - a.y, b.x - a.x) }
}

export default function CircleTrail() {
  const stage = useRef(null), els = useRef([])
  const photos = useMemo(() => getPhotos('circleTrail', COUNT), [])
  const path = useMemo(buildPath, [])
  const touch = useMedia('(hover: none)')
  const st = useRef({ phase: 0, speed: 0, target: 0, hoverCard: false, drag: null, vel: 0, w: 0, h: 0, vis: true })

  useEffect(() => {
    const el = stage.current, S = st.current
    const measure = () => { S.w = el.clientWidth; S.h = el.clientHeight }
    measure()
    const ro = new ResizeObserver(measure); ro.observe(el)
    const io = new IntersectionObserver(([e]) => { S.vis = e.isIntersecting }, { threshold: 0 }); io.observe(el)
    let raf, last = performance.now()
    const jitter = photos.map((_, i) => ({ tilt: ((i * 53) % 25) - 12, bob: (i * 37) % 7, flip: ((i * 29) % 21) - 10 }))
    const frame = now => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      if (!S.vis) return
      // ease speed toward its target: slows down smoothly when the pointer leaves
      S.speed += (S.target - S.speed) * Math.min(1, dt * 2.4); if (Math.abs(S.speed) < 0.002 && S.target === 0) S.speed = 0
      if (!S.drag) { S.phase += (S.speed + S.vel) * dt; S.vel *= Math.pow(0.04, dt); if (Math.abs(S.vel) < 0.002) S.vel = 0 }
      const R = Math.max(104, Math.min(200, S.w * 0.15)), cx = S.w * 0.5, cy = S.h * 0.44
      const size = Math.max(54, R * 0.5)
      const gap = path.total / COUNT
      photos.forEach((_, i) => {
        const node = els.current[i]; if (!node) return
        const s = (((i * gap + S.phase * gap) % path.total) + path.total) % path.total
        const p = at(path, s)
        const edge = Math.min(s, path.total - s) / path.total, fade = Math.max(0, Math.min(1, edge / 0.06))
        const x = cx + p.x * R + (p.x * R - 0) * 0.0, y = cy + p.y * R + 0.12 * R
        const ang = p.ang * 57.3 * 0.22 + jitter[i].tilt * 1.5 // mostly upright, gently following the curve
        const ry = ((x - S.w * 0.5) / S.w) * -26 + jitter[i].flip * 0.6 // each card leans toward the viewer's centre
        const z = Math.sin(s * 5 + i) * 18 + 20
        node.style.transform = `translate3d(${x - size / 2}px,${y - size / 2}px,${z}px) rotateZ(${ang}deg) rotateY(${ry}deg)`
        node.style.opacity = fade
        node.style.width = node.style.height = size + 'px'
      })
    }
    raf = requestAnimationFrame(frame)
    if (touch) S.target = 0.1 // touch devices have no hover, so drift gently and let people drag
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect() }
  }, [photos, path, touch])

  const S = st.current
  const spacing = () => Math.max(1, (stage.current?.clientWidth || 800) * 0.09)
  const onEnter = () => { if (!touch) S.target = 0.34 }
  const onLeave = () => { if (!touch) S.target = 0; S.drag = null }
  const onDown = e => { if (e.pointerType === 'mouse') return; S.drag = { x: e.clientX, t: performance.now() }; S.vel = 0; try { stage.current.setPointerCapture(e.pointerId) } catch {} }
  const onMove = e => {
    if (!S.drag) return
    const dx = e.clientX - S.drag.x, now = performance.now(), dt = Math.max(1, now - S.drag.t)
    S.phase -= dx / spacing(); S.vel = (-dx / spacing()) / (dt / 1000) * 0.4; S.drag = { x: e.clientX, t: now }
  }
  const onUp = () => { S.drag = null }

  return (
    <div className="trail" ref={stage} onPointerEnter={onEnter} onPointerLeave={onLeave} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
      {photos.map((p, i) => (
        <div key={p.id} className="tr-card" ref={n => (els.current[i] = n)}
          onPointerEnter={() => { S.hoverCard = true; if (!touch) S.target = 0.04 }}
          onPointerLeave={() => { S.hoverCard = false; if (!touch) S.target = 0.34 }}>
          <div className="tr-inner"><PhotoImage photo={p} seed={i + 3} /></div>
        </div>
      ))}
      <div className="trail-hint">{touch ? 'drag to spin' : 'hover to set it in motion'}</div>
    </div>
  )
}
