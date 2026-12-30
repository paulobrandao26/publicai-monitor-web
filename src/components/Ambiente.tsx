import { useEffect } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'

/** Fundo com profundidade: as camadas andam em velocidades diferentes conforme o mouse. */
export function Ambiente({ ativo }: { ativo: boolean }) {
  const reduzir = useReducedMotion()
  const x = useSpring(useMotionValue(0), { stiffness: 60, damping: 20 })
  const y = useSpring(useMotionValue(0), { stiffness: 60, damping: 20 })
  const ligado = ativo && !reduzir

  useEffect(() => {
    if (!ligado || !window.matchMedia('(pointer: fine)').matches) return
    const mover = (e: PointerEvent) => {
      x.set(e.clientX / window.innerWidth - 0.5)
      y.set(e.clientY / window.innerHeight - 0.5)
    }
    window.addEventListener('pointermove', mover)
    return () => window.removeEventListener('pointermove', mover)
  }, [ligado, x, y])

  const longe = { x: useTransform(x, (v) => v * -30), y: useTransform(y, (v) => v * -30) }
  const perto = { x: useTransform(x, (v) => v * -70), y: useTransform(y, (v) => v * -70) }

  return (
    <div className="absolute inset-0 -z-10 overflow-hidden bg-linear-to-br from-[#0f172a] to-[#112a2e]" aria-hidden="true">
      <motion.div style={longe} className="absolute -top-40 left-1/4 size-[42rem] rounded-full bg-teal-400/15 blur-3xl" />
      <motion.div style={longe} className="absolute -bottom-52 -right-24 size-[38rem] rounded-full bg-sky-500/15 blur-3xl" />
      <motion.div style={perto} className="absolute left-[4%] top-[14%] h-72 w-96 -rotate-6 rounded-3xl border border-white/10 bg-white/5" />
      <motion.div style={perto} className="absolute bottom-[6%] right-[3%] h-80 w-[28rem] rotate-6 rounded-3xl border border-white/10 bg-white/5" />
    </div>
  )
}
