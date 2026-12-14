import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'

export const card = 'rounded-3xl border border-white bg-white/90 p-5 text-slate-900 shadow-xl shadow-blue-950/10 backdrop-blur-xl sm:p-7'
export const input = 'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 outline-none focus:ring-2 focus:ring-blue-600'
export const button = 'rounded-xl bg-blue-800 px-5 py-2.5 font-bold text-white shadow-[0_4px_0_#172554] transition active:translate-y-1 active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-4 disabled:opacity-50'

// Card that leans toward the mouse in 3D. Stays flat on touch and reduced motion.
export function Tilt({ children, className, max = 6 }) {
  const still = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-max, max]), { stiffness: 180, damping: 18 })
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [max, -max]), { stiffness: 180, damping: 18 })
  const move = e => {
    if (still || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX - r.left) / r.width - 0.5)
    y.set((e.clientY - r.top) / r.height - 0.5)
  }
  return (
    <motion.div className={className} onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0) }}
      style={{ rotateX, rotateY, transformPerspective: 1000 }}>
      {children}
    </motion.div>
  )
}

export const Status = ({ data, error }) => (
  <>
    {error && <p role="alert" className="rounded-xl bg-red-100 p-3 text-red-800">{error}</p>}
    {!data && !error && <p className={card}>Loading…</p>}
  </>
)
