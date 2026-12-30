import { useEffect, useId, useRef, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { X } from 'lucide-react'

interface Props {
  titulo: string
  children: ReactNode
  onFechar: () => void
}

/** Usa o <dialog> do navegador: prende o foco e fecha com Esc sem código extra. */
export function Dialogo({ titulo, children, onFechar }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const dialogo = ref.current
    if (dialogo && !dialogo.open) dialogo.showModal()
    return () => dialogo?.close()
  }, [])

  return (
    <dialog ref={ref} aria-labelledby={id} onCancel={(e) => { e.preventDefault(); onFechar() }}>
      <motion.div className="janela" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 520, damping: 26 }}>
        <div className="titulo">
          <h2 id={id}>{titulo}</h2>
          <button type="button" className="fechar" aria-label="Fechar" onClick={onFechar}><X /></button>
        </div>
        <div className="corpo-dialogo">{children}</div>
      </motion.div>
    </dialog>
  )
}
