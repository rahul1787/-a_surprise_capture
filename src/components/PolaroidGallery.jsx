import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import Magnetic from './Magnetic'
import PolaroidWall from './gallery/PolaroidWall'
import CircleTrail from './gallery/CircleTrail'
import PhotoUniverse from './gallery/PhotoUniverse'
import IntroFX from './gallery/IntroFX'

// MEMORIES JOURNEY: intro → I. scrapbook wall → II. circular trail → III. photo universe → gift.
// (Kept as PolaroidGallery.jsx so App.jsx and navigation keep working unchanged.)
const chapters = [
  { id: 'wall', label: 'The Wall' }, { id: 'trail', label: 'The Orbit' }, { id: 'universe', label: 'The Universe' },
]
const SUB = ['Three', 'ways', 'to', 'relive', 'the', 'moments', 'that', 'made', 'you,']
const rise = { initial: { opacity: 0, y: 40 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-10% 0px' }, transition: { duration: 1, ease: [0.22, 1, 0.36, 1] } }

export default function PolaroidGallery({ onNext }) {
  const refs = useRef({})
  const [here, setHere] = useState('intro')
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setHere(e.target.dataset.sec)), { threshold: 0.45 })
    Object.values(refs.current).forEach(n => n && io.observe(n))
    return () => io.disconnect()
  }, [])
  const go = id => refs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  const reg = id => n => (refs.current[id] = n)

  return (
    <div className="journey">
      <nav className="chapters" aria-label="Memory chapters">
        {chapters.map((c, i) => (
          <button key={c.id} className={here === c.id ? 'on' : ''} onClick={() => go(c.id)} aria-label={`Go to ${c.label}`}>
            <span>{c.label}</span><i />
          </button>
        ))}
      </nav>

      <section className="sec intro" data-sec="intro" ref={reg('intro')}>
        <div className="intro-light" aria-hidden />
        <IntroFX />
        <h2 className="j-title">
          <motion.span className="metal" initial={{ clipPath: 'inset(-30% 100% -30% -10%)', opacity: 0.3 }} animate={{ clipPath: 'inset(-30% -10% -30% -10%)', opacity: 1 }} transition={{ duration: 1.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}>A Little Gallery</motion.span>
          <motion.span className="metal script" initial={{ clipPath: 'inset(-30% 100% -30% -10%)', opacity: 0.3 }} animate={{ clipPath: 'inset(-30% -10% -30% -10%)', opacity: 1 }} transition={{ duration: 1.7, delay: 0.9, ease: [0.22, 1, 0.36, 1] }}>of You</motion.span>
        </h2>
        <p className="j-sub" aria-label="Three ways to relive the moments that made you, you.">
          {SUB.map((w, i) => <motion.span key={i} className="j-w" aria-hidden initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: 2 + i * 0.07, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>{w}{' '}</motion.span>)}
          <motion.span className="j-w" aria-hidden initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: 2 + SUB.length * 0.07, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}><em>you</em>.</motion.span>
        </p>
        <button className="cue-wrap" onClick={() => go('wall')} aria-label="Scroll to the memories">
          <span className="orb"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l6 6 6-6" /><path d="M6 12l6 6 6-6" /></svg></span>
          <span className="cue-l">Scroll</span>
        </button>
      </section>

      <section className="sec wall-sec" data-sec="wall" ref={reg('wall')}>
        <div className="fade-in" aria-hidden />
        <motion.header className="sec-head dark-on-light" {...rise}><p className="eyebrow">I · The Wall</p><h3>Pinned memories</h3><span>tap or hover a photo</span></motion.header>
        <PolaroidWall />
        <div className="fade-out wall-out" aria-hidden />
      </section>

      <section className="sec trail-sec" data-sec="trail" ref={reg('trail')}>
        <motion.header className="sec-head" {...rise}><p className="eyebrow">II · The Orbit</p><h3 className="metal">Moments in motion</h3></motion.header>
        <div className="orbit-layout">
          <aside className="orbit-message" aria-label="Birthday message">
            <p className="eyebrow">A day to celebrate</p>
            <h4>HAPPY BIRTHDAY</h4>
            <h5>SATHWIKA!</h5>
            <p className="orbit-note">Keep smiling. Keep shining. Keep being you. ✨</p>
          </aside>
          <CircleTrail />
        </div>
      </section>

      <section className="sec uni-sec" data-sec="universe" ref={reg('universe')}>
        <div className="fade-in to-night" aria-hidden />
        <motion.header className="sec-head" {...rise}><p className="eyebrow">III · The Universe</p><h3 className="metal">A galaxy of you</h3><span>move your cursor · tap any photo</span></motion.header>
        <PhotoUniverse />
      </section>

      <section className="sec outro">
        <motion.div {...rise} className="stack center">
          <p className="display small metal">There is still one more thing…</p>
          <Magnetic onClick={onNext}>One last thing <ArrowRight size={16} /></Magnetic>
        </motion.div>
      </section>
    </div>
  )
}
