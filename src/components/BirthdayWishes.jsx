import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { config } from '../config/birthdayConfig'
import Magnetic from './Magnetic'
import GlowDots from './GlowDots'
import Butterflies from './Butterflies'

// Birthday reveal styled after the user's red-and-white typography reference.
const ease = [0.22, 1, 0.36, 1]
const name = config.name.toUpperCase()

// Sequence: wishes text finishes (~2.4s) -> falling dots start (DOTS_AT) -> at the same moment the five butterflies enter together
// from the bottom-right -> when the group first reaches the top area the Memories button fades in.
const DOTS_AT = 2600, BUTTERFLIES_AFTER_DOTS = 0

export default function BirthdayWishes({ onNext }) {
  const [dots, setDots] = useState(false)
  const [flies, setFlies] = useState(false)
  const [cta, setCta] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setDots(true), DOTS_AT)
    return () => clearTimeout(t)
  }, [])
  useEffect(() => {            // starts at the moment the falling dots are mounted (= their animation start)
    if (!dots) return
    const t = setTimeout(() => setFlies(true), BUTTERFLIES_AFTER_DOTS)
    return () => clearTimeout(t)
  }, [dots])
  return (
    <div className="reveal">
      {dots && <GlowDots variant="fall" n={56} nMobile={38} />}
      {flies && <Butterflies onReachTop={() => setCta(true)} />}
      <h1 className="reveal-h" aria-label={`Happy Birthday ${config.name}!`}>
        <span className="rl-wrap"><motion.span className="rl" initial={{ opacity: 0, y: 60, scale: .92 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 1, delay: .7, ease }}>HAPPY</motion.span></span>
        <span className="rl-wrap"><motion.span className="rl" initial={{ opacity: 0, y: 60, scale: .92 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 1, delay: 1.05, ease }}>BIRTHDAY</motion.span></span>
        <span className="rl-wrap"><motion.span className="rl rl-name" initial={{ opacity: 0, y: 60, scale: .92 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 1, delay: 1.4, ease }}>{name}</motion.span></span>
      </h1>
      <motion.div className="reveal-cta" initial={false} animate={{ opacity: cta ? 1 : 0, y: cta ? 0 : 16 }} transition={{ duration: 1.4, ease }} style={{ visibility: cta ? 'visible' : 'hidden' }}>
        <Magnetic onClick={onNext}>Step into a box of memories.. <ArrowRight size={16} /></Magnetic>
      </motion.div>
    </div>
  )
}
