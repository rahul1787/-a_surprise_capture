import { useState } from 'react'

// Painted placeholder "photographs": each is a small cinematic scene (sky, light, hills, flowers)
// with a girl seen from behind, so the frames look like finished prints before real photos exist.
const SCENES = {
  dusk:     { sky: ['#f3a56b', '#7b4a6e', '#2a2140'], sun: '#ffd9a0', hills: ['#3b2a4a', '#241a35'], flower: '#ffb3a0', hair: '#1a1220', top: '#3a2b52', lamp: true },
  library:  { sky: ['#6b4630', '#3b2418', '#1d120c'], sun: '#ffcf8a', hills: ['#4a2e1e', '#2a1a10'], flower: '#d8a05a', hair: '#4a2a22', top: '#e9b2b0', books: true },
  blossom:  { sky: ['#e8f0e4', '#bcd6c4', '#7fa58a'], sun: '#ffffff', hills: ['#6f9a7a', '#4d7a5c'], flower: '#ffffff', hair: '#18121a', top: '#f6ece6', flowers: 26 },
  sunset:   { sky: ['#ffb36b', '#e0764f', '#6a4a6a'], sun: '#fff0c0', hills: ['#6a4660', '#3b2a48'], flower: '#ffd27a', hair: '#2a1a1c', top: '#cfd2dc' },
  garden:   { sky: ['#cfe3a8', '#7fae6a', '#2f5a3a'], sun: '#fff7c8', hills: ['#2f6a3c', '#1d4a2a'], flower: '#ff7fa0', hair: '#2a2a2e', top: '#f4d9dc', flowers: 22 },
  meadow:   { sky: ['#a8d0ee', '#d8ecf3', '#9bc27a'], sun: '#ffffff', hills: ['#78a85a', '#4f8a3e'], flower: '#ff9db8', hair: '#3a2420', top: '#fbe9e2', flowers: 16 },
  lanterns: { sky: ['#1d1a3a', '#3b2a5a', '#6a4470'], sun: '#ffd88a', hills: ['#1a1428', '#0e0a18'], flower: '#ffd88a', hair: '#0e0a14', top: '#8a6a9a', lights: true },
  night:    { sky: ['#0a1030', '#1d2a5a', '#3b3a7a'], sun: '#fff3c0', hills: ['#141a38', '#0a0e24'], flower: '#fff3c0', hair: '#0a0a12', top: '#c9b6e0', lights: true },
  rose:     { sky: ['#f6d6c8', '#e9a8a0', '#a85a64'], sun: '#fff3e0', hills: ['#8a3a4a', '#5a2234'], flower: '#ff6a86', hair: '#2a1616', top: '#fff2ea', flowers: 18 },
  hills:    { sky: ['#ffd9a8', '#f2a77a', '#8a5a7a'], sun: '#fff6d8', hills: ['#8a5a6a', '#4a3350'], flower: '#ffe6a0', hair: '#1c1418', top: '#e8dde8' },
}
// deterministic pseudo-random so a given scene always draws the same flowers
const prng = seed => () => (seed = (seed * 9301 + 49297) % 233280) / 233280

function Scene({ name = 'dusk', seed = 1 }) {
  const s = SCENES[name] || SCENES.dusk, r = prng(seed * 17 + name.length * 31), uid = `${name}-${seed}`
  const bloom = Array.from({ length: s.flowers || 0 }, () => ({ x: r() * 200, y: 118 + r() * 82, d: 3 + r() * 5 }))
  const stars = s.lights ? Array.from({ length: 26 }, () => ({ x: r() * 200, y: r() * 110, d: 0.6 + r() * 1.6 })) : []
  return (
    <svg viewBox="0 0 200 250" preserveAspectRatio="xMidYMid slice" aria-hidden style={{ width: '100%', height: '100%', display: 'block' }}>
      <defs>
        <linearGradient id={`sk-${uid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s.sky[0]} /><stop offset=".55" stopColor={s.sky[1]} /><stop offset="1" stopColor={s.sky[2]} /></linearGradient>
        <radialGradient id={`su-${uid}`} cx=".5" cy=".5"><stop offset="0" stopColor={s.sun} stopOpacity=".95" /><stop offset="1" stopColor={s.sun} stopOpacity="0" /></radialGradient>
        <linearGradient id={`hl-${uid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s.hills[0]} /><stop offset="1" stopColor={s.hills[1]} /></linearGradient>
        <radialGradient id={`vg-${uid}`} cx=".5" cy=".45" r=".75"><stop offset=".55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".38" /></radialGradient>
      </defs>
      <rect width="200" height="250" fill={`url(#sk-${uid})`} />
      <circle cx={70 + (seed % 4) * 22} cy="92" r="64" fill={`url(#su-${uid})`} />
      {stars.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.d} fill={s.sun} opacity=".85" />)}
      {s.books && [0, 1, 2, 3, 4, 5].map(i => <rect key={i} x={6 + i * 33} y={20 + (i % 3) * 8} width="26" height={110 - (i % 3) * 8} fill="#2a170f" opacity=".55" />)}
      {s.lamp && <g><rect x="22" y="40" width="3" height="90" fill="#150f1e" /><circle cx="23.5" cy="38" r="6" fill={s.sun} opacity=".9" /></g>}
      <path d="M0 150 Q55 118 110 140 T200 128 V250 H0Z" fill={`url(#hl-${uid})`} opacity=".85" />
      <path d="M0 176 Q70 150 130 170 T200 160 V250 H0Z" fill={`url(#hl-${uid})`} />
      {bloom.map((p, i) => <g key={i}><circle cx={p.x} cy={p.y} r={p.d} fill={s.flower} opacity=".9" /><circle cx={p.x} cy={p.y} r={p.d * .35} fill="#fff7d0" /></g>)}
      {/* girl from behind: shoulders, long hair, head */}
      <path d="M52 250 Q54 196 100 192 Q146 196 148 250Z" fill={s.top} />
      <path d="M68 250 Q60 206 74 168 Q76 132 100 128 Q126 132 126 168 Q140 206 132 250 Q112 232 100 236 Q88 232 68 250Z" fill={s.hair} />
      <ellipse cx="100" cy="146" rx="22" ry="26" fill={s.hair} />
      <path d="M84 138 Q100 124 116 138" stroke="#fff" strokeOpacity=".16" strokeWidth="3" fill="none" strokeLinecap="round" />
      <rect width="200" height="250" fill={`url(#vg-${uid})`} />
    </svg>
  )
}

// A photograph. Real `photo.src` wins; if it is missing or fails to load, a painted scene shows instead.
export default function PhotoImage({ photo, seed = 1, className = '', style }) {
  const [failed, setFailed] = useState(false)
  const real = photo?.src && !failed
  return (
    <div className={`pimg ${className}`} style={style}>
      {real
        ? <img src={photo.src} alt={photo.caption || 'A memory'} loading="lazy" draggable={false} onError={() => setFailed(true)} />
        : <Scene name={photo?.scene} seed={seed} />}
    </div>
  )
}
