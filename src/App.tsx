import { useEffect, useState } from 'react'
import { Buscar, type PedidoPerfil } from './components/Buscar'
import { Empresa } from './components/Empresa'
import { Fundo } from './components/Fundo'
import { Relogio } from './components/Relogio'

type Tela = 'buscar' | 'empresa'
const lerTela = (): Tela => (window.location.hash === '#empresa' ? 'empresa' : 'buscar')

export default function App() {
  const [tela, setTela] = useState<Tela>(lerTela)
  const [pedido, setPedido] = useState<PedidoPerfil | null>(null)

  // A tela fica no endereço, então o "voltar" do celular funciona como em um app.
  useEffect(() => {
    const aoMudar = () => setTela(lerTela())
    window.addEventListener('hashchange', aoMudar)
    return () => window.removeEventListener('hashchange', aoMudar)
  }, [])

  return (
    <div className="app">
      <Fundo />
      {/* As duas telas ficam montadas: trocar de aba não apaga a conversa nem o que foi digitado. */}
      <main hidden={tela !== 'buscar'}><Buscar pedidoPerfil={pedido} /></main>
      <main hidden={tela !== 'empresa'}>
        <Empresa onVerOportunidades={(perfil) => {
          setPedido((p) => ({ perfil, vez: (p?.vez ?? 0) + 1 }))
          window.location.hash = 'buscar'
        }} />
      </main>
      <nav className="abas" aria-label="Telas">
        <strong className="abas-marca"><img src="/favicon.svg" alt="" width="28" height="28" />Licitalvo</strong>
        <a href="#buscar" aria-current={tela === 'buscar' ? 'page' : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.500" /><path d="m20 20-4.200-4.200" /></svg>Buscar
        </a>
        <a href="#empresa" aria-current={tela === 'empresa' ? 'page' : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V9l8-5 8 5v11zM9.500 20v-6h5v6" /></svg>Minha empresa
        </a>
        <Relogio />
      </nav>
    </div>
  )
}
