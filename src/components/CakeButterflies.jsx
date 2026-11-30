import { useEffect, useLayoutEffect, useRef } from 'react'
import { createFlock, COUNT, REST, IMG_W, IMG_H, persp } from './cakeFlight'
import cakeImg from '../assets/cake-photoreal.webp'
import bfTurquoise from '../assets/cake-bf-turquoise.webp'
import bfOrange from '../assets/cake-bf-orange.webp'
import bfBlue from '../assets/cake-bf-blue.webp'
import bfAqua from '../assets/cake-bf-aqua.webp'
import bfTeal from '../assets/cake-bf-teal.webp'
import bfLavender from '../assets/cake-bf-lavender.webp'
import bfGreen from '../assets/cake-bf-green.webp'
import bfMagenta from '../assets/cake-bf-magenta.webp'
import bfIndigo from '../assets/cake-bf-indigo.webp'
import bfRose from '../assets/cake-bf-rose.webp'
import './CakeButterflies.css'

// Ten butterflies resting on the front-right side of the cake (still, wings open). They are part of the cake from the very first frame: while
// resting they live INSIDE the cake's own element (restRef), so they enter, scale and fade together with the cake and always stay glued to it. When the candles are blown they flutter,
// lift off, split left / right and fly around the whole screen in front of and behind the cake (see cakeFlight.js).
// One requestAnimationFrame loop that starts on "blow" and writes transforms straight to the DOM (no React re-renders).
const SPRITES = [bfTurquoise, bfOrange, bfBlue, bfAqua, bfTeal, bfLavender, bfGreen, bfMagenta, bfIndigo, bfRose]
const BW = 220, BH = 158                       // sprite box (px); scaled by transform
const MW = 64, MH = 70                         // cake alpha-mask resolution

export default function CakeButterflies({ cakeRef, restRef, show, blown, reduce, onTakeoff }) {
  const backRef = useRef(null), frontRef = useRef(null)
  const S = useRef({})                           // imperative state: elements, flock, raf, mask
  const props = useRef({ blown, reduce, onTakeoff }); props.current = { blown, reduce, onTakeoff }

  useLayoutEffect(() => {
    const st = S.current
    const back = backRef.current, front = frontRef.current
    st.els = []
    for (let i = 0; i < COUNT; i++) {
      const el = document.createElement('div'); el.className = 'cb'
      const mk = (cls) => { const im = document.createElement('img'); im.className = cls; im.src = SPRITES[REST[i][4]]; im.alt = ''; im.draggable = false; el.appendChild(im); return im }
      const wl = mk('cb-wl'), wr = mk('cb-wr'), body = mk('cb-body')
      el.classList.add('rest')
      st.els.push({ el, wl, wr, body, side: 1, z: null })
    }
    // resting pose: positioned in percentages of the cake photo, tilted along the curvature of the tier they sit on
    const host = restRef && restRef.current
    const placeRest = () => st.els.forEach((e, i) => {
      const [px, py, pw, roll, , bank] = REST[i], s = e.el.style
      s.left = `${px / IMG_W * 100}%`; s.top = `${py / IMG_H * 100}%`; s.width = `${pw / IMG_W * 100}%`; s.height = 'auto'; s.aspectRatio = '470 / 337'
      s.transform = `translate(-50%,-50%) perspective(900px) rotateZ(${roll}deg) rotateY(${bank.toFixed(2)}deg)`
      // the side of the tier that turns away from the light is a little darker, like the frosting around it
      s.filter = `drop-shadow(2px 3px 2px rgba(35,10,0,.5)) brightness(${(1 - 0.2 * Math.min(1, Math.abs(bank) / 40)).toFixed(3)}) saturate(1.05)`
      host && host.appendChild(e.el)
    })
    placeRest()
    // coarse alpha mask of the cake photo: lets a butterfly know whether it is over the cake silhouette
    const im = new Image()
    im.onload = () => {
      try {
        const c = document.createElement('canvas'); c.width = MW; c.height = MH
        const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, MW, MH)
        const d = g.getImageData(0, 0, MW, MH).data, m = new Uint8Array(MW * MH)
        for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] > 40 ? 1 : 0
        st.mask = m
      } catch (e) { st.mask = null }
    }
    im.src = cakeImg

    const measure = () => {
      const img = cakeRef.current, stack = back.parentElement, screen = stack.closest('.screen') || stack
      if (!img) return null
      const ir = img.getBoundingClientRect(), sr = screen.getBoundingClientRect(), kr = stack.getBoundingClientRect()
      const left = ir.left - sr.left, top = ir.top - sr.top, w = ir.width, h = ir.height
      const cake = {
        left, top, w, h, cx: left + w / 2, cy: top + h / 2,
        inside: (x, y, r) => {
          const hit = (px, py) => {
            const u = Math.floor((px - left) / w * MW), v = Math.floor((py - top) / h * MH)
            if (u < 0 || v < 0 || u >= MW || v >= MH) return false
            return st.mask ? st.mask[v * MW + u] === 1 : (py > top + h * 0.08)
          }
          return hit(x, y) || hit(x + r, y) || hit(x - r, y) || hit(x, y + r * .6) || hit(x, y - r * .6) ||
                 hit(x + r * .7, y + r * .45) || hit(x - r * .7, y + r * .45) || hit(x + r * .7, y - r * .45) || hit(x - r * .7, y - r * .45)
        },
      }
      const rest = REST.map(([px, py, pw, roll, , bank]) => ({ x: left + px / IMG_W * w, y: top + py / IMG_H * h, size: pw / IMG_W * w, roll, bank }))
      return { W: sr.width, H: sr.height, ox: sr.left - kr.left, oy: sr.top - kr.top, cake, rest }
    }

    const draw = () => {
      const f = st.flock
      f.bs.forEach((b, i) => {
        const e = st.els[i]
        if (e.side !== b.side) { (b.side > 0 ? front : back).appendChild(e.el); e.side = b.side }
        const k = b.size / BW
        const zi = 500 + Math.round(b.z)
        if (e.z !== zi) { e.el.style.zIndex = zi; e.z = zi }
        e.el.style.opacity = b.op < 0.999 ? b.op.toFixed(3) : ''
        e.el.style.transform =
          `translate3d(${(b.x - BW / 2).toFixed(1)}px,${(b.y + (b.oy || 0) - BH / 2).toFixed(1)}px,0) perspective(900px) ` +
          `rotateZ(${b.roll.toFixed(2)}deg) rotateX(${b.pitch.toFixed(2)}deg) rotateY(${b.bank.toFixed(2)}deg) scale(${k.toFixed(4)})`
        const a = b.a.toFixed(2)
        e.wl.style.transform = `perspective(420px) rotateY(${a}deg)`
        e.wr.style.transform = `perspective(420px) rotateY(${(-b.a).toFixed(2)}deg)`
        e.body.style.transform = b.bodyRot ? `rotate(${b.bodyRot.toFixed(2)}deg)` : ''
      })
    }

    const layout = () => {
      const m = measure(); if (!m) return
      st.layer = { ox: m.ox, oy: m.oy }
      back.style.transform = front.style.transform = `translate(${m.ox}px,${m.oy}px)`
      if (!st.flock) st.flock = createFlock({ W: m.W, H: m.H, rest: m.rest, cake: m.cake, reduce: !!props.current.reduce })
      else { st.flock.setStage(m.W, m.H, m.cake); st.flock.setRest(m.rest) }
      if (st.flock.started) draw()
    }
    st.layout = layout

    let last = 0
    const loop = now => {
      st.raf = requestAnimationFrame(loop)
      const dt = last ? (now - last) / 1000 : 0; last = now
      st.flock.step(dt); draw()
      // initial lift-off and left/right separation are done: let the page know (it then shows CONTINUE; flight carries on)
      if (!st.tk && st.flock.t > (st.flock.reduce ? 1.2 : 3)) { st.tk = true; props.current.onTakeoff && props.current.onTakeoff() }
    }
    st.begin = () => {
      if (st.raf) return
      st.tk = false; layout(); st.flock.reduce = !!props.current.reduce
      st.flock.start()
      st.els.forEach(e => { e.el.classList.remove('rest'); e.el.removeAttribute('style'); front.appendChild(e.el); e.side = 1; e.z = null })   // from the cake to the sky: same place, same size
      draw(); last = 0; st.raf = requestAnimationFrame(loop)
    }
    const onResize = () => layout()
    window.addEventListener('resize', onResize)
    const ro = typeof ResizeObserver !== 'undefined' && cakeRef.current ? new ResizeObserver(onResize) : null
    ro && ro.observe(cakeRef.current)
    const t0 = setTimeout(layout, 60)
    // the cake can move when the caption below it changes (text -> button): keep the butterflies glued to it
    let seen = ''
    const watch = setInterval(() => {
      const img = cakeRef.current; if (!img) return
      const r = img.getBoundingClientRect(), k = [r.left, r.top, r.width, r.height].map(v => Math.round(v)).join()
      if (k !== seen) { seen = k; layout() }
    }, 250)
    return () => {
      clearTimeout(t0); clearInterval(watch); cancelAnimationFrame(st.raf); st.raf = 0
      window.removeEventListener('resize', onResize); ro && ro.disconnect()
      st.els.forEach(e => e.el.remove()); st.els = []; st.flock = null
    }
  }, [cakeRef])

  // the cake has settled: measure the resting positions and let the butterflies fade in on it
  useEffect(() => {
    if (!show) return
    const r = requestAnimationFrame(() => S.current.layout && S.current.layout())
    const t = setTimeout(() => S.current.layout && S.current.layout(), 400)
    return () => { cancelAnimationFrame(r); clearTimeout(t) }
  }, [show])

  // BLOW THE CANDLES: wings start, takeoff begins
  useEffect(() => { if (blown && S.current.begin) S.current.begin() }, [blown])

  return (
    <>
      <div ref={backRef} className={`cbf-layer cbf-back${show ? ' on' : ''}`} aria-hidden="true" />
      <div ref={frontRef} className={`cbf-layer cbf-front${show ? ' on' : ''}`} aria-hidden="true" />
    </>
  )
}
