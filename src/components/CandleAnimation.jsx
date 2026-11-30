import { useEffect, useRef } from 'react'
import { createCandleFx } from '../utils/candleFx'
// Transparent canvas laid over the cake photo: five real-looking flames that flicker independently,
// then go out one by one (lean, shrink, ember) while curling smoke rises from each wick and merges.
export default function CandleAnimation({ lit, out, reduce }) {
  const ref = useRef(null), fx = useRef(null)
  useEffect(() => {
    const el = ref.current
    fx.current = createCandleFx(el, { reduce })
    const ro = new ResizeObserver(() => fx.current && fx.current.resize())
    ro.observe(el)
    return () => { ro.disconnect(); fx.current.destroy(); fx.current = null }
  }, [reduce])
  useEffect(() => { fx.current && fx.current.set(lit, out) }, [lit, out, reduce])
  return <canvas ref={ref} className="cake-fx" aria-hidden="true" />
}
