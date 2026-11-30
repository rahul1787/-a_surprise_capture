import { useRef, useState } from 'react'
import { Music, Pause } from 'lucide-react'
// Renders nothing if no music file is configured. Never autoplays.
export default function MusicControl({ src }) {
  const ref = useRef(null)
  const [on, setOn] = useState(false)
  if (!src) return null
  const toggle = async () => {
    const a = ref.current
    try { if (a.paused) { await a.play(); setOn(true) } else { a.pause(); setOn(false) } } catch { setOn(false) }
  }
  return (
    <>
      <audio ref={ref} src={src} loop preload="none" />
      <button className="music glass" onClick={toggle} aria-label={on ? 'Pause music' : 'Play music'}>
        {on ? <Pause size={18} /> : <Music size={18} />}
        <span className={`bars ${on ? 'on' : ''}`}><i /><i /><i /></span>
      </button>
    </>
  )
}
