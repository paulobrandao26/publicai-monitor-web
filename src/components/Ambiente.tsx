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
    <div className="ambiente" aria-hidden="true">
      <motion.i style={longe} className="esfera esfera--1" />
      <motion.i style={perto} className="esfera esfera--2" />
      <motion.i style={longe} className="esfera esfera--3" />
    </div>
  )
}
