import { useLayoutEffect, useRef } from 'react'
import useMedia from '../hooks/useMedia'
import butterflyImg from '../assets/butterfly-blue.png'
import { createFlock, COUNT, isFront } from './flock'
import './Butterflies.css'

// Five identical blue butterflies flying as one group (see flock.js for the flight logic).
// Two stacking layers: butterflies 0-2 sit BEHIND the wishes text, 3-4 IN FRONT of it. A butterfly never changes layer.
// Wing flapping is a separate CSS animation on the wing images, so it never depends on (or stops with) the flight.
const FLAP = [.42, .46, .40, .44, .48]
const PHASE = [0, -.13, -.27, -.07, -.21]

export default function Butterflies({ onReachTop }) {
  const backRef = useRef(null)
  const els = useRef([])
  const cb = useRef(onReachTop)
  cb.current = onReachTop
  const reduce = useMedia('(prefers-reduced-motion: reduce)')

  useLayoutEffect(() => {
    const host = backRef.current
    const flock = createFlock(host.clientWidth, host.clientHeight)
    flock.onTop = () => cb.current && cb.current()
    const place = () => {
      const s = flock.size, wob = reduce ? 0 : 1
      host.parentElement.style.setProperty('--bf-w', s + 'px')
      flock.bs.forEach((b, i) => {
        const el = els.current[i]; if (!el) return
        const rot = b.ang * 180 / Math.PI + 90 + wob * 5 * Math.sin(flock.t * 2.1 + b.ph)
        el.style.transform = `translate3d(${(b.x - s / 2).toFixed(1)}px,${(b.y - s * .34).toFixed(1)}px,0) rotate(${rot.toFixed(1)}deg)`
      })
    }
    if (reduce) {                                         // reduced motion: no flight, they rest in the top-left cluster, wings flap gently
      flock.placeStatic(); place()
      const t = setTimeout(() => cb.current && cb.current(), 1800)
      return () => clearTimeout(t)
    }
    place()
    let raf = 0, last = performance.now()
    const loop = now => { flock.step((now - last) / 1000); last = now; place(); raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    const onResize = () => flock.resize(host.clientWidth, host.clientHeight)
    window.addEventListener('resize', onResize)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', onResize) }
  }, [reduce])

  const layer = front => (
    <div className={`bf-layer ${front ? 'bf-front' : 'bf-back'}`} ref={front ? undefined : backRef} aria-hidden>
      {Array.from({ length: COUNT }, (_, i) => i).filter(i => isFront(i) === front).map(i => (
        <div key={i} className="bf" ref={el => (els.current[i] = el)}>
          <div className="bf-flap" style={{ '--fd': FLAP[i] + 's', '--fp': PHASE[i] + 's' }}>
            <img className="bf-img bf-wl" src={butterflyImg} alt="" draggable={false} />
            <img className="bf-img bf-wr" src={butterflyImg} alt="" draggable={false} />
            <img className="bf-img bf-body" src={butterflyImg} alt="" draggable={false} />
          </div>
        </div>
      ))}
    </div>
  )
  return <>{layer(false)}{layer(true)}</>
}
