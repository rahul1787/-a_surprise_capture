import { useState } from 'react'
import { motion } from 'framer-motion'
import { getPhotos } from '../../config/photos'
import useMedia from '../../hooks/useMedia'
import PhotoImage from './PhotoImage'

// DESIGN A — scrapbook wall. [left%, top%, rotation°, z, width-scale]. Deliberately uneven, overlapping.
const DESKTOP = [
  [3, 6, -7, 3, 1], [17, 40, 5, 4, 1.05], [33, 4, -3, 5, 1.1], [41, 47, 4, 6, 1],
  [58, 5, 6, 3, 1], [70, 34, -6, 5, 1.08], [82, 4, 4, 4, 1], [57, 55, -4, 7, .95],
]
const MOBILE = [
  [3, 1, -6, 3, 1], [50, 4, 5, 4, 1], [6, 25, 4, 5, 1], [49, 28, -5, 6, 1],
  [3, 49, -4, 4, 1], [50, 52, 6, 5, 1], [8, 73, 3, 6, 1], [50, 76, -5, 3, 1],
]

const Heart = ({ hot }) => (
  <motion.svg className="pin" viewBox="0 0 32 30" width="34" height="32" aria-hidden animate={hot ? { scale: [1, 1.28, 1, 1.18, 1], rotate: [0, -8, 6, 0] } : { scale: 1, rotate: 0 }} transition={hot ? { duration: 1.1, repeat: Infinity } : { duration: .3 }}>
    <defs><linearGradient id="hp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff7a8c" /><stop offset="1" stopColor="#c8334f" /></linearGradient></defs>
    <path d="M16 28 C3 18 1 10 6 5 C10 1 15 3 16 8 C17 3 22 1 26 5 C31 10 29 18 16 28Z" fill="url(#hp)" />
    <ellipse cx="10" cy="9" rx="3.4" ry="2" transform="rotate(-30 10 9)" fill="#fff" opacity=".55" />
  </motion.svg>
)

export default function PolaroidWall() {
  const mobile = useMedia('(max-width: 720px)')
  const photos = getPhotos('polaroidWall', 8)
  const layout = mobile ? MOBILE : DESKTOP
  const [active, setActive] = useState(null) // tap-to-focus for touch screens
  return (
    <div className={`wall ${mobile ? 'is-mobile' : ''}`} onClick={e => { if (e.target === e.currentTarget) setActive(null) }}>
      {photos.map((p, i) => {
        const [l, t, rot, z, k] = layout[i]
        const on = active === i
        return (
          <motion.figure key={p.id} className={`pol ${on ? 'on' : ''}`}
            style={{ left: l + '%', top: t + '%', zIndex: on ? 40 : z, '--k': k }}
            initial={{ opacity: 0, y: 60, rotate: rot + (i % 2 ? 14 : -14), scale: .85 }}
            whileInView={{ opacity: 1, y: 0, rotate: rot, scale: 1 }} viewport={{ once: true, margin: '-8% 0px' }}
            transition={{ type: 'spring', stiffness: 90, damping: 14, delay: (i % 4) * .09 }}
            whileHover={{ y: -16, scale: 1.13, rotate: rot * .25, zIndex: 40, transition: { type: 'spring', stiffness: 220, damping: 16 } }}
            animate={on ? { y: -16, scale: 1.13, rotate: rot * .25 } : undefined}
            onClick={() => setActive(a => (a === i ? null : i))}>
            <Heart hot={on} />
            <div className="pol-photo"><PhotoImage photo={p} seed={i + 1} /><span className="pol-gloss" /></div>
            <figcaption>{p.caption || ''}</figcaption>
          </motion.figure>
        )
      })}
    </div>
  )
}
