import { useEffect, useRef, useState, type FormEvent } from 'react'
import { buscarLicitacoes, buscarOportunidades, mensagemDeErro, type Licitacao, type Perfil } from '../services/api'
import { ESTADOS } from '../utils/estados'
import { estaAberta } from '../utils/licitacao'
import { Janela } from './Janela'
import { LicitacaoItem } from './LicitacaoItem'

interface Conversa {
  id: number
  pedido: string
  buscar: () => Promise<Licitacao[]>
  estado: 'buscando' | 'pronto' | 'erro'
  licitacoes: Licitacao[]
  erro: string
}

export interface PedidoPerfil {
  perfil: Perfil
  /** Muda a cada toque, para repetir a busca do mesmo perfil. */
  vez: number
}

const EXEMPLOS = ['Computadores', 'Material de limpeza', 'Instrumentos musicais', 'Manutenção predial']

export function Buscar({ pedidoPerfil }: { pedidoPerfil: PedidoPerfil | null }) {
  const [texto, setTexto] = useState('')
  const [uf, setUf] = useState('PE')
  const [conversas, setConversas] = useState<Conversa[]>([])
  const proximoId = useRef(1)
  const vezAtendida = useRef(0)
  const ultima = useRef<HTMLElement>(null)
  const buscando = conversas.some((c) => c.estado === 'buscando')

  async function executar(id: number, buscar: Conversa['buscar']) {
    const atualizar = (dados: Partial<Conversa>) =>
      setConversas((lista) => lista.map((c) => (c.id === id ? { ...c, ...dados } : c)))
    atualizar({ estado: 'buscando', erro: '' })
    try {
      const licitacoes = (await buscar()).filter(estaAberta).sort((a, b) => (b.nota ?? -1) - (a.nota ?? -1))
      atualizar({ estado: 'pronto', licitacoes })
    } catch (e) {
      atualizar({ estado: 'erro', erro: mensagemDeErro(e) })
    }
  }

  function perguntar(pedido: string, buscar: Conversa['buscar']) {
    const id = proximoId.current++
    setConversas((lista) => [...lista, { id, pedido, buscar, estado: 'buscando', licitacoes: [], erro: '' }])
    void executar(id, buscar)
  }

  function buscarTermo(termo: string) {
    const limpo = termo.trim()
    if (limpo.length < 2 || buscando) return
    const nome = ESTADOS.find(([sigla]) => sigla === uf)?.[1] ?? uf
    setTexto('')
    perguntar(`${limpo} (${nome})`, () => buscarLicitacoes(limpo, uf))
  }

  // A tela "Minha empresa" pediu para ver as oportunidades do perfil.
  useEffect(() => {
    if (!pedidoPerfil || pedidoPerfil.vez === vezAtendida.current) return
    vezAtendida.current = pedidoPerfil.vez
    const { id, nome } = pedidoPerfil.perfil
    const timer = setTimeout(() => perguntar(`O que combina com ${nome}`, () => buscarOportunidades(id)), 0)
    return () => { clearTimeout(timer); vezAtendida.current = 0 }
    // Só o pedido novo dispara a busca; as funções mudam a cada desenho da tela.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pedidoPerfil])

  // Leva a janela mais nova para o topo da tela.
  const maisNova = conversas.at(-1)?.id
  useEffect(() => {
    ultima.current?.scrollIntoView({ block: 'start' })
  }, [maisNova])

  const vazio = conversas.length === 0

  return (
    <div className={vazio ? 'buscar is-vazio' : 'buscar'}>
      <div className="conversa">
        {vazio && (
          <div className="abertura">
            <h1>O que a sua empresa vende?</h1>
            <p>Eu procuro nas licitações abertas do governo e mostro quais acertam o alvo.</p>
          </div>
        )}
        {conversas.map((c, i) => (
          <article key={c.id} ref={i === conversas.length - 1 ? ultima : undefined} className="turno">
            <Janela titulo={c.pedido} recolhe onFechar={() => setConversas((lista) => lista.filter((x) => x.id !== c.id))}>
              <div aria-live="polite"><Resposta conversa={c} onRepetir={() => void executar(c.id, c.buscar)} /></div>
            </Janela>
          </article>
        ))}
      </div>

      <div className="barra">
        <form className="compositor" role="search" onSubmit={(e: FormEvent) => { e.preventDefault(); buscarTermo(texto) }}>
          <label className="so-leitor" htmlFor="termo">O que a sua empresa vende?</label>
          <input id="termo" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Ex.: computadores" maxLength={80} autoComplete="off" enterKeyHint="search" />
          <div className="compositor-linha">
            <label className="so-leitor" htmlFor="estado">Estado</label>
            <select id="estado" value={uf} onChange={(e) => setUf(e.target.value)}>
              {ESTADOS.map(([sigla, nome]) => <option key={sigla} value={sigla}>{nome}</option>)}
            </select>
            <button className="botao" type="submit" disabled={buscando || texto.trim().length < 2}>{buscando ? 'Buscando…' : 'Buscar'}</button>
          </div>
        </form>
        {vazio && (
          <div className="exemplos" aria-label="Exemplos de busca">
            {EXEMPLOS.map((e) => <button key={e} type="button" onClick={() => buscarTermo(e)}>{e}</button>)}
          </div>
        )}
      </div>
    </div>
  )
}

function Resposta({ conversa: c, onRepetir }: { conversa: Conversa; onRepetir: () => void }) {
  if (c.estado === 'buscando') return <Espera />
  if (c.estado === 'erro')
    return <><p>{c.erro}</p><button className="botao-leve" type="button" onClick={onRepetir}>Tentar de novo</button></>
  const n = c.licitacoes.length
  if (n === 0) return <p>Não achei nenhuma licitação aberta com isso. Tente uma palavra mais geral ou outro estado.</p>
  return (
    <>
      <p>{n === 1 ? 'Achei 1 licitação aberta.' : `Achei ${n} licitações abertas, da que mais combina para a que menos combina.`}</p>
      <ul className="lista">{c.licitacoes.map((l) => <LicitacaoItem key={l.id} licitacao={l} />)}</ul>
    </>
  )
}

function Espera() {
  const [demorando, setDemorando] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setDemorando(true), 8000)
    return () => clearTimeout(timer)
  }, [])
  return (
    <div className="espera" role="status">
      <span className="progresso" aria-hidden="true"><i /></span>
      <p>{demorando ? 'O servidor estava dormindo. Pode levar até 1 minuto.' : 'Procurando e dando as notas…'}</p>
    </div>
  )
}
