import { useEffect, useRef, useState } from 'react'
import { motion, useAnimation } from 'framer-motion'
import { Unlock } from 'lucide-react'
import { config } from '../config/birthdayConfig'
import Magnetic from './Magnetic'

// Accept the visitor's four-digit DDMM input and compare it with DD/MM in config.
const normalizeBirthday = value => {
  const digits = Array.from(String(value ?? '')).filter(ch => ch >= '0' && ch <= '9').join('')
  if (digits.length !== 4) return ''
  const day = Number(digits.slice(0, 2))
  const month = Number(digits.slice(2, 4))
  if (day < 1 || day > 31 || month < 1 || month > 12) return ''
  return `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}`
}
const ease = [0.22, 1, 0.36, 1]
const R = (a, b) => a + Math.random() * (b - a)
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const Letters = ({ text, delay = 0 }) => Array.from(text).map((ch, i) => (
  <motion.span key={i} style={{ display: 'inline-block', whiteSpace: 'pre' }} initial={{ opacity: 0, y: 34, filter: 'blur(12px)' }}
    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: delay + i * 0.055, duration: 1, ease }}>{ch}</motion.span>
))

// Rose-gold heart: pops in after the letters, then starts to beat.
const Heart = () => (
  <motion.span className="u-heart-pop" aria-hidden initial={{ opacity: 0, scale: 0, rotate: -24 }} animate={{ opacity: 1, scale: 1, rotate: 0 }}
    transition={{ delay: 1.5, type: 'spring', stiffness: 260, damping: 12 }}>
    <span className="u-heart-beat">
      <svg viewBox="0 0 24 24">
        <defs><linearGradient id="uHg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE3D0" /><stop offset=".5" stopColor="#F2B8A0" /><stop offset="1" stopColor="#C9788A" /></linearGradient></defs>
        <path fill="url(#uHg)" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
      </svg>
    </span>
  </motion.span>
)

// Correct date: golden flash and sparks burst from the button.
function celebrate(btn) {
  const b = btn.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2
  const fl = document.createElement('div')
  fl.className = 'u-flash'; fl.style.setProperty('--x', x + 'px'); fl.style.setProperty('--y', y + 'px')
  document.body.appendChild(fl)
  fl.animate([{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 0 }], { duration: 1500, easing: 'ease-out' }).onfinish = () => fl.remove()
  for (let k = 0; k < 34; k++) {
    const p = document.createElement('i'), a = R(0, 6.28), r = R(70, 260)
    p.className = 'u-pt'; p.style.left = x + 'px'; p.style.top = y + 'px'
    document.body.appendChild(p)
    p.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(.2)`, opacity: 0 }],
      { duration: R(700, 1300), easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => p.remove()
  }
}

export default function BirthdayUnlock({ onNext }) {
  const [val, setVal] = useState('')
  const [err, setErr] = useState('')
  const [opening, setOpening] = useState(false)
  const shake = useAnimation()
  const tiltRef = useRef(null)
  const openingRef = useRef(false)

  // Mouse: the card tilts slightly toward the pointer and gold sparkles trail behind it.
  useEffect(() => {
    if (reduced()) return
    let lx = 0, ly = 0
    const reset = () => { if (tiltRef.current) tiltRef.current.style.transform = '' }
    const onMove = e => {
      if (e.pointerType === 'mouse' && tiltRef.current && !openingRef.current) {
        const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5
        tiltRef.current.style.transform = `perspective(900px) rotateY(${(x * 10).toFixed(2)}deg) rotateX(${(-y * 10).toFixed(2)}deg)`
      }
      if (Math.hypot(e.clientX - lx, e.clientY - ly) > 26) {
        lx = e.clientX; ly = e.clientY
        const p = document.createElement('i')
        p.className = 'u-tr'; p.style.left = lx + 'px'; p.style.top = ly + 'px'
        document.body.appendChild(p)
        p.animate([{ opacity: .9, transform: 'scale(1)' }, { opacity: 0, transform: `translate(${R(-12, 12)}px,${R(8, 26)}px) scale(.2)` }], { duration: 800, easing: 'ease-out' }).onfinish = () => p.remove()
      }
    }
    addEventListener('pointermove', onMove)
    document.documentElement.addEventListener('mouseleave', reset)
    return () => { removeEventListener('pointermove', onMove); document.documentElement.removeEventListener('mouseleave', reset) }
  }, [])

  const submit = e => {
    e.preventDefault()
    if (openingRef.current) return
    if (normalizeBirthday(val) && normalizeBirthday(val) === normalizeBirthday(config.birthday)) {
      openingRef.current = true; setOpening(true)
      const quiet = reduced()
      if (!quiet) celebrate(e.currentTarget.querySelector('button[type="submit"]'))
      setTimeout(onNext, quiet ? 300 : 1300) // lock opens, sparks burst, then straight on to the cake
      return
    }
    setErr(val.trim() ? 'Not quite—check the date once and try again 💜' : 'Enter the birthday date to unlock your surprise 💜')
    shake.start({ x: [0, -14, 14, -10, 10, 0], transition: { duration: 0.5 } })
  }
  return (
    <div className="stack center">
      <h1 className="display gold-text unlock-title" aria-label="Heyy Sathh…!">
        <Letters text="Heyy Sathh…!" delay={0.4} />
        <Heart />
      </h1>
      <motion.p className="lead" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5, duration: 1.2 }}>
        A little surprise is waiting for you…
      </motion.p>
      <div ref={tiltRef} className={`u-tilt${opening ? ' out' : ''}`}>
        <motion.form className="glass card" onSubmit={submit} initial={{ opacity: 0, y: 50, rotateX: 18 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: 1.8, duration: 1, ease }}>
          <p className="hint">Enter your birthday to unlock the surprise.</p>
          <motion.input animate={shake} className="field" value={val} onChange={e => { setVal(Array.from(e.target.value).filter(ch => ch >= '0' && ch <= '9').join('').slice(0, 4)); setErr('') }}
            placeholder="DDMM" inputMode="numeric" maxLength={4} aria-label="Birthday in DDMM" autoFocus />
          <span className="underline" />
          <div className="err" role="alert">{err}</div>
          <Magnetic type="submit" className={`btn${opening ? ' unl' : ''}`}><Unlock size={16} /> Unlock</Magnetic>
        </motion.form>
      </div>
    </div>
  )
}
