import { useEffect, useState } from 'react'

const agora = () => new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

export function Relogio() {
  const [hora, setHora] = useState(agora)
  useEffect(() => {
    const timer = setInterval(() => setHora(agora()), 5000)
    return () => clearInterval(timer)
  }, [])
  return <time className="relogio">{hora}</time>
}
