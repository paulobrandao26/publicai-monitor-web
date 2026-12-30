import { motion } from 'motion/react'

const TRACOS = 11
const INICIO = -135
const VOLTA = 270

/** Mostrador da nota: acende um traço a cada ponto, e o ponteiro gira até ela. */
export function Nota({ nota }: { nota: number | null }) {
  if (nota === null) return <span className="nota-vazia">Sem nota</span>
  const forca = nota >= 7 ? 'alta' : nota >= 4 ? 'media' : 'baixa'
  return (
    <span className={`nota nota--${forca}`} role="img" aria-label={`Nota ${nota} de 10`}>
      <svg viewBox="0 0 64 64" aria-hidden="true">
        {Array.from({ length: TRACOS }, (_, i) => (
          <circle key={i} cx="32" cy="3.500" r="2.300" className={i <= nota ? 'is-aceso' : ''} transform={`rotate(${INICIO + (VOLTA / (TRACOS - 1)) * i} 32 32)`} />
        ))}
      </svg>
      <span className="nota-botao">
        <motion.i initial={{ rotate: INICIO }} animate={{ rotate: INICIO + (VOLTA / 10) * nota }} transition={{ type: 'spring', stiffness: 70, damping: 13, delay: 0.15 }} />
        <b>{nota}</b>
      </span>
    </span>
  )
}
