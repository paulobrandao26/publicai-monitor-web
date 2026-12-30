import { useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { Pixel, type NomePixel } from './Pixel'

interface Props {
  titulo: string
  icone: NomePixel
  children: ReactNode
  rodape?: ReactNode
  onFechar: () => void
  /** Largura máxima fora do modo maximizado. */
  largura?: string
}

export function Janela({ titulo, icone, children, rodape, onFechar, largura = '72rem' }: Props) {
  const [maximizada, setMaximizada] = useState(false)
  const [recolhida, setRecolhida] = useState(false)

  return (
    <motion.section
      layout="position"
      aria-label={titulo}
      className={`janela ${maximizada ? 'is-max' : ''} ${recolhida ? 'is-recolhida' : ''}`}
      style={{ maxWidth: maximizada ? 'none' : largura }}
      initial={{ opacity: 0, scale: 0.92, y: 24 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94, y: 16, transition: { duration: 0.12 } }}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
    >
      <div className="titulo" onDoubleClick={() => setMaximizada(!maximizada)}>
        <Pixel nome={icone} />
        <h1>{titulo}</h1>
        <button type="button" aria-label={recolhida ? 'Restaurar' : 'Minimizar'} onClick={() => setRecolhida(!recolhida)}><i className={recolhida ? 'g-max' : 'g-min'} /></button>
        <button type="button" className="so-largo" aria-label={maximizada ? 'Tamanho normal' : 'Maximizar'} onClick={() => { setMaximizada(!maximizada); setRecolhida(false) }}><i className={maximizada ? 'g-rest' : 'g-max'} /></button>
        <button type="button" aria-label="Fechar" onClick={onFechar}><i className="g-x">×</i></button>
      </div>
      <div className="corpo" hidden={recolhida}>{children}</div>
      {rodape && !recolhida && <div className="rodape">{rodape}</div>}
    </motion.section>
  )
}
