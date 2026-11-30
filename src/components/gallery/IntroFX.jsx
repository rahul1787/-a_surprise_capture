import { useEffect, useMemo, useRef } from 'react'

// Background effects for the gallery intro (everything is decorative, aria-hidden, pointer-events none):
// swaying light beams, bokeh lights, drifting photo frames, fireflies, falling petals and glints on the title.
const R = (a, b) => a + Math.random() * (b - a)
const COL = ['231,201,138', '181,138,72', '160,100,190', '255,242,214']
const PC = ['255,214,200', '231,201,138', '222,150,172', '255,242,214']

export default function IntroFX() {
  const box = useRef(null), cv = useRef(null)

  const bokeh = useMemo(() => Array.from({ length: 16 }, (_, k) => {
    const s = R(50, 170), c = COL[k % 4]
    return { left: `${R(-4, 100)}%`, top: `${R(0, 100)}%`, width: s, height: s,
      background: `radial-gradient(circle,rgba(${c},.9),rgba(${c},.25) 55%,transparent 70%)`, filter: `blur(${R(1, 6)}px)`,
      '--o': R(.12, .3), '--t': `${R(10, 20)}s`, '--d': `${-R(0, 15)}s`, '--dx': `${R(-60, 60)}px`, '--dy': `${R(-80, 40)}px` }
  }), [])
  const frames = useMemo(() => Array.from({ length: 8 }, () => {
    const w = R(38, 86)
    return { left: `${R(2, 96)}%`, width: w, height: w * 1.22, opacity: R(.3, .7), filter: `blur(${R(0, 1.6)}px)`,
      '--t': `${R(24, 40)}s`, '--d': `${-R(0, 36)}s`, '--r0': `${R(-25, 25)}deg`, '--r1': `${R(-25, 25)}deg` }
  }), [])

  useEffect(() => {
    const el = box.current, c = cv.current, g = c.getContext('2d')
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let W = 0, H = 0, FF = [], PT = [], t = 0, raf = 0, vis = true, alive = true, timer = 0

    const size = () => {
      W = el.clientWidth; H = el.clientHeight
      c.width = W * dpr; c.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0)
      FF = Array.from({ length: W < 720 ? 16 : 28 }, () => ({ x: R(0, W), y: R(0, H), a: R(0, 6.28), sp: R(.25, .7), p: R(0, 6), r: R(2, 4.5) }))
      PT = Array.from({ length: W < 720 ? 14 : 24 }, (_, i) => ({ x: R(0, W), y: R(-H, H), s: R(6, 13), vy: R(.5, 1.2), sw: R(.3, 1), p: R(0, 6), rot: R(0, 6.28), vr: R(-.02, .02), c: PC[i % 4], a: R(.35, .7) }))
    }
    const frame = () => {
      raf = requestAnimationFrame(frame)
      if (!vis) return
      t += .016; g.clearRect(0, 0, W, H)
      for (const q of PT) {
        if (!rm) { q.y += q.vy; q.x += Math.sin(t * q.sw + q.p) * .6; q.rot += q.vr; if (q.y > H + 20) { q.y = -20; q.x = R(0, W) } }
        g.save(); g.translate(q.x, q.y); g.rotate(q.rot); g.scale(1, .35 + .65 * Math.abs(Math.sin(t * q.sw * 1.4 + q.p)))
        g.fillStyle = `rgba(${q.c},${q.a})`; g.beginPath(); g.moveTo(0, -q.s); g.quadraticCurveTo(q.s * .9, -q.s * .2, 0, q.s); g.quadraticCurveTo(-q.s * .9, -q.s * .2, 0, -q.s); g.fill(); g.restore()
      }
      for (const d of FF) {
        if (!rm) { d.a += (Math.random() - .5) * .25; d.x += Math.cos(d.a) * d.sp; d.y += Math.sin(d.a) * d.sp; if (d.x < -20) d.x = W + 20; if (d.x > W + 20) d.x = -20; if (d.y < -20) d.y = H + 20; if (d.y > H + 20) d.y = -20 }
        const k = .25 + .75 * Math.max(0, Math.sin(t * 1.6 + d.p)), Rr = d.r * 5, gr = g.createRadialGradient(d.x, d.y, 0, d.x, d.y, Rr)
        gr.addColorStop(0, `rgba(255,240,170,${.95 * k})`); gr.addColorStop(.25, `rgba(255,215,120,${.45 * k})`); gr.addColorStop(1, 'rgba(255,215,120,0)')
        g.fillStyle = gr; g.beginPath(); g.arc(d.x, d.y, Rr, 0, 7); g.fill()
      }
    }
    // little ✦ glints on the gold title
    const glint = () => {
      if (!alive) return
      const title = el.parentElement && el.parentElement.querySelector('.j-title')
      if (title && vis && !document.hidden && !rm) {
        const b = title.getBoundingClientRect(), r = el.getBoundingClientRect(), e = document.createElement('i')
        e.className = 'ifx-glint'; e.textContent = '✦'
        e.style.left = `${b.left - r.left + R(.05, .95) * b.width}px`; e.style.top = `${b.top - r.top + R(.1, .9) * b.height}px`; e.style.fontSize = `${R(12, 24)}px`
        el.appendChild(e)
        e.animate([{ transform: 'translate(-50%,-50%) scale(0) rotate(0)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1) rotate(45deg)', opacity: 1, offset: .4 }, { transform: 'translate(-50%,-50%) scale(0) rotate(90deg)', opacity: 0 }], { duration: 1100, easing: 'ease-out' }).onfinish = () => e.remove()
      }
      timer = setTimeout(glint, 900 + Math.random() * 1600)
    }
    size(); frame(); timer = setTimeout(glint, 2600)
    const ro = new ResizeObserver(size); ro.observe(el)
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting }); io.observe(el)
    return () => { alive = false; clearTimeout(timer); cancelAnimationFrame(raf); ro.disconnect(); io.disconnect() }
  }, [])

  return (
    <div className="intro-fx" ref={box} aria-hidden>
      <div className="ifx-beam ifx-l" /><div className="ifx-beam ifx-r" />
      {bokeh.map((s, i) => <div className="ifx-bk" style={s} key={`b${i}`} />)}
      {frames.map((s, i) => <div className="ifx-fm" style={s} key={`f${i}`}><i /></div>)}
      <canvas ref={cv} className="ifx-cv" />
    </div>
  )
}
