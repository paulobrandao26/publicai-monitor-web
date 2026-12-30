import { useEffect, useState } from 'react'

/** Barra de progresso em blocos. O servidor grátis dorme, então avisa quando demora. */
export function Carga({ texto, demora = 'O servidor estava dormindo. Pode levar até 1 minuto.' }: { texto: string; demora?: string }) {
  const [demorando, setDemorando] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setDemorando(true), 8000)
    return () => clearTimeout(timer)
  }, [])
  return (
    <div className="carga" role="status">
      <p>{demorando ? demora : texto}</p>
      <span className="progresso" aria-hidden="true"><i /></span>
    </div>
  )
}
