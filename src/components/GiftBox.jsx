import { motion } from 'framer-motion'

// Black-and-gold gift box. On open: 1) ribbon unties, 2) lid lifts, 3) golden light bursts out, 4) a letter rises.
const loopL = 'M150 118C118 66 76 90 102 117C118 131 140 125 150 118Z'
const loopR = 'M150 118C182 66 224 90 198 117C182 131 160 125 150 118Z'
const wig = r => ({ hover: { rotate: [0, r, -r, 0], transition: { duration: 0.7 } } })
const pivot = (x, y) => ({ transformBox: 'view-box', transformOrigin: `${x}px ${y}px` })

export default function GiftBox({ open, onOpen }) {
  const lift = { type: 'spring', stiffness: 60, damping: 11, delay: 0.95 }
  return (
    <motion.button className="gift" onClick={onOpen} disabled={open} aria-label="Open the gift" initial="rest" whileHover="hover"
      animate={open ? { y: 0 } : { y: [0, -9, 0] }} transition={open ? {} : { repeat: Infinity, duration: 3.6, ease: 'easeInOut' }}>
      <svg viewBox="0 0 300 290" overflow="visible">
        <defs>
          <linearGradient id="gbox" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#050509" /><stop offset=".3" stopColor="#1e1a2b" /><stop offset=".7" stopColor="#14111d" /><stop offset="1" stopColor="#040407" /></linearGradient>
          <linearGradient id="glid" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#0a0a10" /><stop offset=".3" stopColor="#2a2438" /><stop offset=".7" stopColor="#1a1626" /><stop offset="1" stopColor="#07070c" /></linearGradient>
          <linearGradient id="grib" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8a6430" /><stop offset=".35" stopColor="#fff2d6" /><stop offset=".65" stopColor="#e7c98a" /><stop offset="1" stopColor="#7a5628" /></linearGradient>
          <linearGradient id="gribH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff2d6" /><stop offset=".5" stopColor="#e7c98a" /><stop offset="1" stopColor="#8a6430" /></linearGradient>
          <linearGradient id="gbeam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#fff2d6" stopOpacity=".95" /><stop offset=".5" stopColor="#e7c98a" stopOpacity=".3" /><stop offset="1" stopColor="#e7c98a" stopOpacity="0" /></linearGradient>
          <radialGradient id="gin"><stop offset="0" stopColor="#fffbe8" /><stop offset="1" stopColor="#e7b95a" /></radialGradient>
          <radialGradient id="gsh"><stop offset="0" stopColor="#000" stopOpacity=".7" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
          <radialGradient id="gburst"><stop offset="0" stopColor="#fffbe8" stopOpacity="1" /><stop offset=".35" stopColor="#f3d28a" stopOpacity=".6" /><stop offset="1" stopColor="#e7c98a" stopOpacity="0" /></radialGradient>
          <linearGradient id="gpaper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fffaf0" /><stop offset="1" stopColor="#efe0c4" /></linearGradient>
        </defs>
        <ellipse cx="150" cy="268" rx="125" ry="14" fill="url(#gsh)" />
        {/* light burst behind & above the box */}
        <motion.circle cx="150" cy="150" r="170" fill="url(#gburst)" style={{ pointerEvents: 'none' }} initial={{ opacity: 0, scale: 0.2 }} animate={open ? { opacity: [0, 1, 0.35], scale: [0.2, 1.3, 1.1] } : { opacity: 0 }} transition={{ delay: 1.1, duration: 1.8, times: [0, 0.35, 1] }} />
        <motion.polygon points="82,152 218,152 300,-150 0,-150" fill="url(#gbeam)" style={{ pointerEvents: 'none' }} initial={{ opacity: 0 }} animate={{ opacity: open ? 0.85 : 0 }} transition={{ delay: 1.15, duration: 1.4 }} />
        <rect x="70" y="150" width="160" height="112" rx="5" fill="url(#gbox)" />
        <rect x="70" y="150" width="160" height="112" rx="5" fill="none" stroke="#e7c98a" strokeOpacity=".35" />
        <rect x="70" y="150" width="30" height="112" fill="#000" opacity=".35" /><rect x="205" y="150" width="25" height="112" fill="#000" opacity=".4" />
        <path d="M82 158V250" stroke="#fff" strokeOpacity=".12" strokeWidth="3" />
        {/* ribbon on the box front: unties sideways */}
        <motion.g animate={open ? { scaleX: 0, opacity: 0 } : { scaleX: 1, opacity: 1 }} transition={{ duration: 0.7, delay: 0.25 }} style={pivot(150, 200)}>
          <rect x="138" y="150" width="24" height="112" fill="url(#grib)" /><rect x="70" y="198" width="160" height="14" fill="url(#gribH)" />
        </motion.g>
        <motion.ellipse cx="150" cy="152" rx="76" ry="8" fill="url(#gin)" initial={{ opacity: 0 }} animate={{ opacity: open ? 1 : 0 }} transition={{ delay: 1, duration: 0.8 }} />
        {/* letter rises out of the box */}
        <motion.g initial={{ opacity: 0, y: 40 }} animate={open ? { opacity: [0, 1, 1, 0], y: [40, -34, -64, -82] } : { opacity: 0 }} transition={{ delay: 1.7, duration: 2.1, times: [0, 0.35, 0.8, 1] }}>
          <rect x="100" y="104" width="100" height="70" rx="3" fill="url(#gpaper)" />
          <path d="M100 106L150 144L200 106" fill="none" stroke="#b58a48" strokeOpacity=".5" />
          <circle cx="150" cy="142" r="8" fill="#b58a48" /><path d="M146 142l3 3 5-6" stroke="#fff2d6" strokeWidth="1.6" fill="none" />
        </motion.g>
        {open && [0, 1, 2, 3, 4, 5, 6, 7].map(k => (
          <motion.circle key={k} cx={95 + k * 15} cy={150} r={2 + (k % 3)} fill="#ffe7a8" initial={{ opacity: 0, y: 0 }} animate={{ opacity: [0, 1, 0], y: -120 - (k % 4) * 40, x: (k - 3.5) * 8 }}
            transition={{ duration: 2.6 + (k % 3) * 0.5, delay: 1.2 + k * 0.22, repeat: Infinity, ease: 'easeOut' }} />
        ))}
        {/* lid, ribbon and bow */}
        <motion.g animate={open ? { y: -110, x: 46, rotate: -12 } : { y: 0, x: 0, rotate: 0 }} transition={lift} style={pivot(150, 136)}>
          <rect x="60" y="118" width="180" height="36" rx="6" fill="url(#glid)" /><rect x="60" y="118" width="180" height="36" rx="6" fill="none" stroke="#e7c98a" strokeOpacity=".5" />
          <rect x="60" y="118" width="180" height="5" rx="3" fill="#fff" opacity=".12" /><rect x="60" y="148" width="180" height="6" fill="#000" opacity=".35" />
          <motion.rect x="138" y="118" width="24" height="36" fill="url(#grib)" animate={open ? { opacity: 0 } : { opacity: 1 }} transition={{ duration: .5, delay: .3 }} />
          <motion.g variants={wig(-4)} style={pivot(150, 118)}>
            {/* the bow's loops spread and its tails fall away as the ribbon opens */}
            <motion.g animate={open ? { scale: 1.18, opacity: 0 } : { scale: 1, opacity: 1 }} transition={{ duration: 0.9, delay: 0.2 }} style={pivot(150, 118)}>
              <motion.path d={loopL} fill="url(#grib)" animate={open ? { rotate: -34 } : { rotate: 0 }} transition={{ duration: .8, delay: .1 }} style={pivot(150, 118)} />
              <motion.path d={loopR} fill="url(#grib)" animate={open ? { rotate: 34 } : { rotate: 0 }} transition={{ duration: .8, delay: .1 }} style={pivot(150, 118)} />
              <path d="M150 118C124 84 92 96 106 114" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" /><path d="M150 118C176 84 208 96 194 114" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" />
              <path d="M146 122L124 170L138 163L145 178L154 126Z" fill="url(#gribH)" /><path d="M154 122L176 170L162 163L155 178L146 126Z" fill="url(#gribH)" />
              <ellipse cx="150" cy="119" rx="11" ry="9" fill="url(#grib)" /><ellipse cx="147" cy="116" rx="4" ry="3" fill="#fff" opacity=".6" />
            </motion.g>
          </motion.g>
        </motion.g>
      </svg>
    </motion.button>
  )
}
