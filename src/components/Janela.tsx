import { useState, type ReactNode } from 'react'

interface Props {
  titulo: string
  children: ReactNode
  /** Mostra o botão de recolher. */
  recolhe?: boolean
  onFechar?: () => void
  className?: string
}

export function Janela({ titulo, children, recolhe = false, onFechar, className = '' }: Props) {
  const [aberta, setAberta] = useState(true)
  return (
    <section className={`janela ${className}`} aria-label={titulo}>
      <div className="janela-barra">
        <img src="/favicon.svg" alt="" width="20" height="20" />
        <h2>{titulo}</h2>
        {recolhe && (
          <button type="button" aria-expanded={aberta} aria-label={aberta ? 'Recolher' : 'Abrir'} onClick={() => setAberta(!aberta)}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d={aberta ? 'M4 11h8' : 'M4 4h8v8H4z'} /></svg>
          </button>
        )}
        {onFechar && (
          <button type="button" className="fechar" aria-label="Fechar" onClick={onFechar}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8m0-8-8 8" /></svg>
          </button>
        )}
      </div>
      <div className="janela-corpo" hidden={!aberta}>{children}</div>
    </section>
  )
}
