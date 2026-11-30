import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { config } from './config/birthdayConfig'
import Backdrop from './components/Backdrop'
import MusicControl from './components/MusicControl'
import BirthdayUnlock from './components/BirthdayUnlock'
import BirthdayCake from './components/BirthdayCake'
import BirthdayWishes from './components/BirthdayWishes'
import PolaroidGallery from './components/PolaroidGallery'
import FinalSurprise from './components/FinalSurprise'

// Each scene enters/exits differently: zoom-through-light, rise, slide, 3D tilt, bloom.
const blur = n => `blur(${n}px)`
const variants = {
  unlock:  { initial: { opacity: 0, scale: 0.96 }, exit: { opacity: 0, scale: 1.3, filter: blur(18) } },
  cake:    { initial: { opacity: 0, scale: 0.86, filter: blur(14) }, exit: { opacity: 0, scale: 1.12, y: -60, filter: blur(14) } },
  wishes:  { initial: { opacity: 0, y: 70, filter: blur(10) }, exit: { opacity: 0, x: -140, filter: blur(8) } },
  // gallery is a long scrolling page: no filter/rotateX (they would flatten its 3D scenes), only a fade
  gallery: { initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0, x: 0, scale: 1 }, exit: { opacity: 0 } },
  final:   { initial: { opacity: 0, scale: 1.25, filter: blur(16) }, exit: { opacity: 0 } },
}
const order = ['unlock', 'cake', 'wishes', 'gallery', 'final']

export default function App() {
  const [stage, setStage] = useState('unlock')
  const next = () => setStage(s => order[Math.min(order.indexOf(s) + 1, order.length - 1)])
  const v = variants[stage]
  useEffect(() => { window.scrollTo(0, 0) }, [stage]) // every scene starts at the top
  // Pointer drives the parallax layers (--px/--py) and the soft cursor light (--mx/--my).
  const onMove = e => {
    const s = e.currentTarget.style
    s.setProperty('--px', (e.clientX / innerWidth - 0.5).toFixed(3)); s.setProperty('--py', (e.clientY / innerHeight - 0.5).toFixed(3))
    s.setProperty('--mx', e.clientX + 'px'); s.setProperty('--my', e.clientY + 'px')
  }
  return (
    <div className={`app s-${stage}`} onPointerMove={onMove}>
      <Backdrop scene={stage} />
      <div className="cursor" aria-hidden />
      <MusicControl src={config.music} />
      <AnimatePresence mode="wait">
        <motion.main key={stage} className="screen" initial={v.initial}
          animate={v.animate || { opacity: 1, scale: 1, y: 0, x: 0, rotateX: 0, rotate: 0, filter: blur(0) }}
          exit={v.exit} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
          {stage === 'unlock' && <BirthdayUnlock onNext={next} />}
          {stage === 'cake' && <BirthdayCake onNext={next} />}
          {stage === 'wishes' && <BirthdayWishes onNext={next} />}
          {stage === 'gallery' && <PolaroidGallery onNext={next} />}
          {stage === 'final' && <FinalSurprise onReplay={() => setStage('cake')} />}
        </motion.main>
      </AnimatePresence>
    </div>
  )
}
