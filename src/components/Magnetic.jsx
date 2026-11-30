import { motion, useMotionValue, useSpring } from 'framer-motion'
// Button that leans toward the pointer (desktop) and shimmers; works fine on touch too.
export default function Magnetic({ children, className = 'btn', ...rest }) {
  const x = useMotionValue(0), y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 220, damping: 16 }), sy = useSpring(y, { stiffness: 220, damping: 16 })
  return (
    <motion.button className={className} style={{ x: sx, y: sy }} whileTap={{ scale: 0.95 }}
      onPointerMove={e => { const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left - r.width / 2) * 0.22); y.set((e.clientY - r.top - r.height / 2) * 0.3) }}
      onPointerLeave={() => { x.set(0); y.set(0) }} {...rest}>
      <span className="btn-in">{children}</span>
    </motion.button>
  )
}
