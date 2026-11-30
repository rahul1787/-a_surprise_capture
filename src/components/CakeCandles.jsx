import c1 from '../assets/candle-1.webp'
import c2 from '../assets/candle-2.webp'
import c3 from '../assets/candle-3.webp'
import c4 from '../assets/candle-4.webp'
import c5 from '../assets/candle-5.webp'
import './CakeCandles.css'

// The five candles of the cake photo, cut out of it (position and size in cake-photo pixels, 905 x 996).
// Laid over the candle-less cake photo they reproduce the original cake exactly; `placed` of them are shown, one after another.
const IMG_W = 905, IMG_H = 996
const SPRITES = [
  { src: c1, x: 313, y: 78, w: 29, h: 169 },
  { src: c2, x: 373, y: 78, w: 28, h: 171 },
  { src: c3, x: 435, y: 78, w: 27, h: 175 },
  { src: c4, x: 497, y: 78, w: 27, h: 174 },
  { src: c5, x: 561, y: 78, w: 27, h: 170 },
]
export const CANDLE_COUNT = SPRITES.length

export default function CakeCandles({ placed, brightness }) {
  return (
    <div className="cake-candles" aria-hidden="true" style={{ filter: `brightness(${brightness})` }}>
      {SPRITES.map((c, i) => (
        <img key={i} src={c.src} alt="" draggable={false} className={`cake-candle${placed > i ? ' on' : ''}`}
          style={{ left: `${c.x / IMG_W * 100}%`, top: `${c.y / IMG_H * 100}%`, width: `${c.w / IMG_W * 100}%`, height: `${c.h / IMG_H * 100}%` }} />
      ))}
    </div>
  )
}
