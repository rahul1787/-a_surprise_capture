import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import Magnetic from './Magnetic'
import { launchConfetti } from '../utils/confetti'
import { config } from '../config/birthdayConfig'
import CandleAnimation from './CandleAnimation'
import CakeButterflies from './CakeButterflies'
import CakeCandles from './CakeCandles'
import cakeImg from '../assets/cake-nocandles.webp' // the cake photo without its candles; <CakeCandles> places them one by one

const COUNT = 5 // candles on the cake
export default function BirthdayCake({ onNext }) {
  const [placed, setPlaced] = useState(0)
  const [lit, setLit] = useState(0)
  const [blown, setBlown] = useState(false)
  const [out, setOut] = useState(0) // how many candles have been put out (left to right)
  const [takeoff, setTakeoff] = useState(false) // butterflies have lifted off and separated: CONTINUE may appear
  const reduce = useReducedMotion()
  const cakeImgRef = useRef(null)
  const restRef = useRef(null) // the ten butterflies rest in here, inside the cake element, so they arrive together with the cake
  const [transitioning, setTransitioning] = useState(false)
  const nextRef = useRef(onNext)
  useEffect(() => { nextRef.current = onNext }, [onNext])
  // 1) the cake settles, 2) candles are placed one by one, 3) only after ALL candles are placed the flames light one by one
  //    (same timing as the earlier version). BLOW THE CANDLES appears the moment the last flame glows.
  useEffect(() => {
    if (placed >= COUNT) return
    const t = setTimeout(() => setPlaced(p => p + 1), (reduce ? .3 : 1) * (placed === 0 ? 2000 : 650))
    return () => clearTimeout(t)
  }, [placed, reduce])
  useEffect(() => {
    if (placed < COUNT || lit >= COUNT) return
    const t = setTimeout(() => setLit(l => l + 1), (reduce ? .3 : 1) * (lit === 0 ? 900 : 750))
    return () => clearTimeout(t)
  }, [placed, lit, reduce])
  const blow = () => {
    if (blown) return
    setBlown(true)
    launchConfetti(130)
    setTimeout(() => launchConfetti(85), 520)
    setTimeout(() => launchConfetti(45), 1150)
  }
  // the breath sweeps across: candles go out one by one at slightly uneven intervals
  useEffect(() => {
    if (!blown || out >= COUNT) return
    const gaps = [640, 560, 700, 600, 620]
    const t = setTimeout(() => setOut(o => o + 1), (reduce ? .35 : 1) * (out === 0 ? 420 : gaps[out - 1]))
    return () => clearTimeout(t)
  }, [blown, out, reduce])
  const continueToWishes = () => {
    if (transitioning) return
    setTransitioning(true)
    nextRef.current()
  }
  const ready = lit === COUNT && !blown
  const flameLevel = Math.max(0, lit - out) / COUNT // 1 = all flames burning, 0 = all out

  return (
    <div className="stack center">
      {/* Small floating birthday pennants on the left; balloons drift behind the cake. */}
      <div className="cake-decor" aria-hidden="true">
        <span className="cake-balloon balloon-a"><i /></span>
        <span className="cake-balloon balloon-b"><i /></span>
        <span className="cake-balloon balloon-c"><i /></span>
        <span className="cake-balloon balloon-d"><i /></span>
        <span className="cake-balloon balloon-e"><i /></span>
        <span className="cake-balloon balloon-f"><i /></span>
        <div className="cake-hanging-stars">
          {Array.from({ length: 7 }, (_, i) => <span key={i} className={`hanging-star hs-${i + 1}`}><i>✦</i></span>)}
        </div>
        <div className="cake-floating-confetti">
          {Array.from({ length: 24 }, (_, i) => <i key={i} style={{ '--i': i, '--x': `${(i * 37) % 100}%`, '--delay': `${-((i * 1.73) % 18)}s`, '--duration': `${12 + (i % 7) * 1.8}s` }} />)}
        </div>
      </div>
      {/* the room darkens as candles are lit, then fades fully to black after the wish */}
      <motion.div className="cake-dark" aria-hidden animate={{ opacity: blown ? 1 : lit / COUNT * 0.9 }} transition={{ duration: blown ? 3 : 1.2 }} />
      <div className="cake-spot" aria-hidden />
      {blown && <>
        <motion.div className="flash" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.55, 0] }} transition={{ duration: 1.8 }} />
        <motion.div className="cake-wish-burst" aria-hidden initial={{ opacity: 0, scale: .35 }} animate={{ opacity: [0, 1, 0], scale: [0.35, 1.3, 1.8], rotate: [0, 18, 35] }} transition={{ duration: 2.1, ease: 'easeOut' }}>
          {Array.from({length: 22}, (_, i) => <i key={i} style={{'--angle': `${i * (360 / 22)}deg`, '--distance': `${105 + (i % 4) * 24}px`, '--delay': `${(i % 5) * .035}s`}} />)}
        </motion.div>
      </>}
      <div className="cake-wrap">
        <motion.div className="cake" role="img" aria-label="Birthday cake"
          initial={{ y: 140, opacity: 0, scale: 0.8 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}>
          <img ref={cakeImgRef} className="cake-img" src={cakeImg} alt="" width="905" height="996" draggable={false}
            style={{ filter: `drop-shadow(0 26px 30px #000c) brightness(${(0.8 + 0.2 * flameLevel).toFixed(3)})` }} />
          <div ref={restRef} className="cbf-rest" aria-hidden="true" />
          <CakeCandles placed={placed} brightness={(0.8 + 0.2 * flameLevel).toFixed(3)} />
          <CandleAnimation lit={lit} out={out} reduce={reduce} />
        </motion.div>
      </div>

      {/* ten butterflies resting on the cake from the first moment; they take off when the candles are blown */}
      <CakeButterflies cakeRef={cakeImgRef} restRef={restRef} show blown={blown} reduce={reduce} onTakeoff={() => setTakeoff(true)} />

      <div className="caption-area">
        {lit < COUNT && !blown && <p className="eyebrow dim">{placed < COUNT ? 'Placing the candles…' : 'Lighting the candles…'}</p>}
        {ready && (
          <motion.div className="stack center" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
            <p className="display small gold-text">Make a wish, birthday girl! ✨</p>
            <Magnetic onClick={blow}>Blow the Candles 🕯️</Magnetic>
          </motion.div>
        )}
        {blown && !takeoff && <p className="eyebrow">Your wish is on its way… ✨</p>}
        {blown && takeoff && !transitioning && (
          <motion.div className="stack center" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
            <p className="eyebrow">Your wish is on its way… ✨</p>
            <Magnetic onClick={continueToWishes}>Continue <span aria-hidden>→</span></Magnetic>
          </motion.div>
        )}
      </div>
    </div>
  )
}
