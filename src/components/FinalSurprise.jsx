import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import { config } from '../config/birthdayConfig'
import { launchConfetti } from '../utils/confetti'
import GiftBox from './GiftBox'
import Magnetic from './Magnetic'

// The letter displays only the exact text supplied in birthdayConfig.finalMessage.
export default function FinalSurprise({ onReplay }) {
  const [open, setOpen] = useState(false)
  const reveal = () => { setOpen(true); setTimeout(() => launchConfetti(70), 1300) }
  const lines = (config.finalMessage || '').split('\n')

  const renderLine = line => {
    const trimmed = line.trim()
    if (!trimmed) return null
    if (trimmed.startsWith('**') && trimmed.endsWith('**')) {
      return <strong>{trimmed.slice(2, -2)}</strong>
    }
    return trimmed
  }

  return (
    <div className="stack center final">
      {!open && <>
        <p className="eyebrow">For {config.nickname}</p>
        <h2 className="display metal">{config.finalTitle}</h2>
      </>}
      <div className={`gift-stage ${open ? 'is-open' : ''}`}><GiftBox open={open} onOpen={reveal} /></div>
      <AnimatePresence mode="wait">
        {!open ? (
          <motion.p key="h" className="eyebrow dim" exit={{ opacity: 0 }}>Tap the ribbon</motion.p>
        ) : (
          <motion.div key="m" className="stack center" initial={{ opacity: 0, y: 35 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 3.2, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}>
            <article className="letter letter-exact">
              {lines.map((line, i) => (
                line.trim()
                  ? <motion.p key={i} className="letter-line" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 3.8 + i * 0.22, duration: 0.65 }}>{renderLine(line)}</motion.p>
                  : <div key={i} className="letter-gap" aria-hidden />
              ))}
            </article>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 5.2, duration: 0.8 }}>
              <Magnetic className="btn ghost" onClick={onReplay}><RotateCcw size={15} /> Replay the cake</Magnetic>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
