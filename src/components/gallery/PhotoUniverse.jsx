import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { getPhotos } from '../../config/photos'
import PhotoImage from './PhotoImage'

// DESIGN C — photo universe (plum / black + gold).
// Every card is a flat element (no 3D hit-testing), so hover and click work on ALL photos. Depth comes from parallax, per-card tilt and size.
// The layout is computed from the section size: all ten photos always fit inside it, on any screen.
const N = 10
const FAC = [1, .84, .94, .8, .9, .86, 1, .82, .92, .88]   // size variety
const ROT = [-7, 5, -4, 7, -6, 5, -8, 6, -5, 7]            // resting tilt (deg)
const DEP = [.2, .55, .1, .8, .6, .3, .9, .4, .7, .15]     // 0 far … 1 near: near photos travel more with the cursor
const SCL = [.94, 1, .92, 1.04, .98, .94, 1.05, .95, 1, .92]
const PX = d => 20 + d * 70, PY = d => 10 + d * 26          // parallax travel (px) per unit of cursor offset

// rows of cards for the width of the section; the card size follows the room each row has
function computeLayout(W, H) {
  const top = 16, bot = H - 40
  const rows = W >= 900 ? [5, 5] : W >= 600 ? [4, 3, 3] : [3, 2, 3, 2]
  const rh = (bot - top) / rows.length, slot = W / Math.max(...rows)
  const lay = []
  let k = 0
  rows.forEach((n, r) => {
    for (let j = 0; j < n; j++, k++) {
      const wMax = Math.min(slot * .72, (rh - 30 - 38) / 1.25 + 12), w = Math.max(70, wMax * FAC[k]), h = (w - 12) * 1.25 + 38
      lay.push({
        w, h,
        cx: W / 2 + (j - (n - 1) / 2) * slot + (((k * 37) % 11) - 5) / 5 * slot * .04,
        cy: top + rh * (r + .5) + (((k * 53) % 9) - 4) / 4 * rh * .03,
      })
    }
  })
  return lay
}

// star lines: a minimum spanning tree always links EVERY photo (any screen size), plus each photo's nearest neighbour for a few loops
function computeEdges(lay) {
  const edges = [], has = new Set()
  const d = (a, b) => Math.hypot(lay[a].cx - lay[b].cx, lay[a].cy - lay[b].cy)
  const add = (a, b) => { const key = Math.min(a, b) + '-' + Math.max(a, b); if (!has.has(key)) { has.add(key); edges.push([a, b]) } }
  const tree = [0], rest = new Set(lay.map((_, i) => i).filter(i => i))
  while (rest.size) {
    let best = null
    for (const i of tree) for (const j of rest) { const x = d(i, j); if (!best || x < best[0]) best = [x, i, j] }
    add(best[1], best[2]); tree.push(best[2]); rest.delete(best[2])
  }
  lay.forEach((_, i) => {
    const o = lay.map((_, j) => j).filter(j => j !== i).sort((p, q) => d(i, p) - d(i, q))
    add(i, o[0]); if (d(i, o[1]) < d(i, o[0]) * 1.3) add(i, o[1])
  })
  return edges
}

function Lightbox({ photos, open, setOpen }) {
  const { i, dir } = open, n = photos.length
  const go = d => setOpen({ i: (i + d + n) % n, dir: d })
  const sx = useRef(null)
  useEffect(() => {
    const key = e => { if (e.key === 'Escape') setOpen(null); if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1) }
    window.addEventListener('keydown', key)
    const was = document.body.style.overflow; document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', key); document.body.style.overflow = was }
  }, [i]) // eslint-disable-line react-hooks/exhaustive-deps
  const p = photos[i], pv = photos[(i + n - 1) % n], nx = photos[(i + 1) % n]
  return createPortal(
    <div className="uni-lb" role="dialog" aria-modal="true" aria-label="Photo viewer"
      onClick={e => { if (e.target === e.currentTarget) setOpen(null) }}
      onPointerDown={e => { sx.current = e.clientX }}
      onPointerUp={e => { if (sx.current != null && Math.abs(e.clientX - sx.current) > 60 && !e.target.closest('button')) go(e.clientX < sx.current ? 1 : -1); sx.current = null }}>
      <button className="uni-x" aria-label="Close" onClick={() => setOpen(null)}>✕</button>
      <button className="uni-nav uni-prev" aria-label="Previous photo" onClick={e => { e.stopPropagation(); go(-1) }}>‹</button>
      <div className={`uni-lbw${p.src ? ' full' : ''}`}>
        <div className="uni-gh uni-ghl" aria-hidden="true" onClick={e => { e.stopPropagation(); go(-1) }}><PhotoImage photo={pv} seed={((i + n - 1) % n) + 5} /></div>
        {/* key = the photo: the slide-in animation plays again on every change, in the direction of travel */}
        <div className="uni-lbc" key={i} style={{ '--dx': dir }}>
          <div className={`uni-lbp${p.src ? ' full' : ''}`}><PhotoImage photo={p} seed={i + 5} /></div>
          <div className="uni-lbt">{p.caption || ''}</div>
        </div>
        <div className="uni-gh uni-ghr" aria-hidden="true" onClick={e => { e.stopPropagation(); go(1) }}><PhotoImage photo={nx} seed={((i + 1) % n) + 5} /></div>
      </div>
      <button className="uni-nav uni-next" aria-label="Next photo" onClick={e => { e.stopPropagation(); go(1) }}>›</button>
      <div className="uni-cnt">{i + 1} / {n}</div>
    </div>,
    document.body,
  )
}

export default function PhotoUniverse() {
  const photos = useMemo(() => getPhotos('photoUniverse', N), [])
  const root = useRef(null), canvas = useRef(null), stage = useRef(null), els = useRef([])
  const S = useRef({ tx: 0, ty: 0, cx: 0, cy: 0, hov: -1, lay: [], edges: [] })
  const [lay, setLay] = useState([])
  const [go, setGo] = useState(false)       // fly-in starts when the section scrolls into view
  const [open, setOpen] = useState(null)    // { i, dir } while the lightbox is open

  useLayoutEffect(() => {
    const el = root.current, c = canvas.current, ctx = c.getContext('2d'), st = S.current
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let stars = [], dust = [], raf = 0, t = 0, vis = true, W = 0, H = 0

    const measure = () => {
      W = el.clientWidth; H = el.clientHeight
      c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      stars = Array.from({ length: Math.round(W * H / 2800) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() ** 3 * 1.4 + .25, a: .3 + Math.random() * .6, tw: Math.random() < .14 ? .6 + Math.random() * 1.6 : 0, p: Math.random() * 6 }))
      dust = Array.from({ length: W < 720 ? 22 : 42 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 3.2, vy: -(.1 + Math.random() * .3), vx: (Math.random() - .5) * .15, a: .2 + Math.random() * .5, p: Math.random() * 6, blur: Math.random() < .4 }))
      st.lay = computeLayout(W, H); st.edges = computeEdges(st.lay)
      setLay(st.lay.map(o => ({ ...o, fx: W / 2 - o.cx, fy: H / 2 - o.cy })))
    }

    const place = () => {
      if (stage.current) stage.current.style.transform = `rotateX(${(-st.cy * 7).toFixed(2)}deg) rotateY(${(st.cx * 9).toFixed(2)}deg)`
      els.current.forEach((n, i) => {
        if (!n) return
        n.style.translate = `${st.cx * PX(DEP[i])}px ${st.cy * PY(DEP[i])}px`
        n.style.transform = `rotate(${ROT[i]}deg) scale(${SCL[i]}) perspective(900px) rotateY(${(st.cx * DEP[i] * 22).toFixed(2)}deg) rotateX(${(-st.cy * DEP[i] * 14).toFixed(2)}deg)`
      })
    }

    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      for (const s of stars) {
        ctx.globalAlpha = s.tw ? s.a * (.55 + .45 * Math.sin(t * s.tw + s.p)) : s.a
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x - st.cx * 12 * s.r, s.y - st.cy * 8 * s.r, s.r, 0, 7); ctx.fill()
      }
      ctx.lineWidth = 1
      for (const [a, b] of st.edges) {
        const A = st.lay[a], B = st.lay[b], hot = st.hov === a || st.hov === b
        ctx.globalAlpha = hot ? .7 : .13; ctx.strokeStyle = hot ? '#ffe1a0' : '#e7c98a'
        ctx.beginPath()
        ctx.moveTo(A.cx + st.cx * PX(DEP[a]), A.cy + st.cy * PY(DEP[a])); ctx.lineTo(B.cx + st.cx * PX(DEP[b]), B.cy + st.cy * PY(DEP[b])); ctx.stroke()
      }
      for (const d of dust) {
        if (!rm) { d.y += d.vy; d.x += d.vx + Math.sin(t + d.p) * .12; if (d.y < -10) { d.y = H + 10; d.x = Math.random() * W } }
        const x = d.x - st.cx * 40 * d.r / 4, y = d.y - st.cy * 30 * d.r / 4, R = d.r * (d.blur ? 5 : 3), g = ctx.createRadialGradient(x, y, 0, x, y, R)
        g.addColorStop(0, `rgba(255,223,150,${d.a * (.6 + .4 * Math.sin(t * 1.3 + d.p))})`); g.addColorStop(1, 'rgba(255,223,150,0)')
        ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill()
      }
      ctx.globalAlpha = 1
    }

    const loop = () => {
      raf = requestAnimationFrame(loop)
      if (!vis) return
      t += .016
      st.cx += (st.tx - st.cx) * .06; st.cy += (st.ty - st.cy) * .06
      place(); draw()
    }
    measure(); place(); draw(); loop()
    const ro = new ResizeObserver(() => { measure(); place() }); ro.observe(el)
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (e.isIntersecting) setGo(true) }, { threshold: .2 }); io.observe(el)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect() }
  }, [])

  // mouse parallax (touch keeps the page scrolling normally)
  const move = e => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    S.current.tx = (e.clientX - r.left) / r.width - .5; S.current.ty = (e.clientY - r.top) / r.height - .5
  }
  const leave = () => { S.current.tx = 0; S.current.ty = 0 }

  return (
    <div className={`uni${go ? ' go' : ''}`} ref={root} onPointerMove={move} onPointerLeave={leave}>
      <canvas ref={canvas} className="stars" aria-hidden />
      <div className="uni-nebula" aria-hidden />
      <div className="uni-stage" ref={stage}>
        {lay.map((o, i) => {
          const p = photos[i]
          return (
            <div key={p.id} ref={n => { els.current[i] = n }} className="uni-item" role="button" tabIndex={0} aria-label={`Open photo: ${p.caption || 'memory'}`}
              style={{ left: o.cx - o.w / 2, top: o.cy - o.h / 2, width: o.w, zIndex: 10 + Math.round(DEP[i] * 10), opacity: .8 + DEP[i] * .2 }}
              onClick={() => setOpen({ i, dir: 0 })}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen({ i, dir: 0 }) } }}
              onPointerEnter={() => { S.current.hov = i }} onPointerLeave={() => { if (S.current.hov === i) S.current.hov = -1 }}>
              <div className="uni-en" style={{ '--d': `${i * .09}s`, '--fx': `${o.fx}px`, '--fy': `${o.fy}px` }}>
                <div className="uni-float" style={{ animationDuration: `${9 + (i % 4) * 1.2}s`, animationDelay: `${-i * 1.7}s` }}>
                  <div className="uni-card">
                    <PhotoImage photo={p} seed={i + 5} /><span className="uni-gloss" />
                    <div className="uni-cap">{p.caption || ''}</div>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
      {open && <Lightbox photos={photos} open={open} setOpen={setOpen} />}
    </div>
  )
}
