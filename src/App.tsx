import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { Bell, FileSearch, LayoutDashboard, Search, Settings } from 'lucide-react'
import { Ambiente } from './components/Ambiente'
import { Icone as IconeTela } from './components/Icone'
import { Alertas } from './janelas/Alertas'
import { Busca } from './janelas/Busca'
import { Configuracoes } from './janelas/Configuracoes'
import { Oportunidades } from './janelas/Oportunidades'
import { mensagemDeErro, naoEncontrado, obterPerfil, obterStatus, type Perfil, type StatusServidor } from './services/api'
import { CHAVE_ANIMACOES, CHAVE_ESTADO, CHAVE_PERFIL, gravar, ler } from './utils/guardado'

const TELAS = {
  painel: { nome: 'Painel', Icone: LayoutDashboard, icone: 'lupa' },
  licitacoes: { nome: 'Licitações', Icone: FileSearch, icone: 'pasta' },
  alertas: { nome: 'Alertas', Icone: Bell, icone: 'sino' },
  configuracoes: { nome: 'Configurações', Icone: Settings, icone: 'ajuste' },
} as const
type Tela = keyof typeof TELAS

const lerTela = (): Tela => {
  const nome = window.location.hash.slice(1)
  return nome in TELAS ? (nome as Tela) : 'painel'
}

export default function App() {
  const [tela, setTela] = useState<Tela>(lerTela)
  const [fechada, setFechada] = useState(false)
  const [status, setStatus] = useState<StatusServidor | null>(null)
  const [perfil, setPerfil] = useState<Perfil | null>(null)
  const [erroPerfil, setErroPerfil] = useState('')
  const [estado, setEstado] = useState(() => ler(CHAVE_ESTADO) ?? 'PE')
  const [animacoes, setAnimacoes] = useState(() => ler(CHAVE_ANIMACOES) !== 'nao')
  /** Muda quando o alerta carrega ou é apagado, para o formulário começar com os dados certos. */
  const [versao, setVersao] = useState(0)
  const campo = useRef<HTMLTextAreaElement>(null)

  const ir = useCallback((destino: Tela) => {
    setFechada(false)
    window.location.hash = destino
  }, [])

  // A tela fica no endereço, então o "voltar" do celular funciona.
  useEffect(() => {
    const aoMudar = () => { setTela(lerTela()); setFechada(false) }
    window.addEventListener('hashchange', aoMudar)
    return () => window.removeEventListener('hashchange', aoMudar)
  }, [])

  // Serve também para acordar o servidor antes da primeira busca.
  useEffect(() => { obterStatus().then(setStatus, () => setStatus(null)) }, [])

  const recarregar = useCallback(async (primeira = false) => {
    const id = ler(CHAVE_PERFIL)
    if (!id) return
    try {
      setPerfil(await obterPerfil(id))
      setErroPerfil('')
      if (primeira) setVersao((v) => v + 1)
    } catch (e) {
      if (naoEncontrado(e)) { gravar(CHAVE_PERFIL, null); setPerfil(null); setErroPerfil('') }
      else setErroPerfil(mensagemDeErro(e))
    }
  }, [])

  // Atualiza ao abrir e quando a pessoa volta do Telegram para esta aba.
  useEffect(() => {
    const inicio = setTimeout(() => void recarregar(true), 0)
    const aoVoltar = () => { if (document.visibilityState === 'visible') void recarregar() }
    document.addEventListener('visibilitychange', aoVoltar)
    return () => { clearTimeout(inicio); document.removeEventListener('visibilitychange', aoVoltar) }
  }, [recarregar])

  const irParaBusca = useCallback(() => {
    ir('painel')
    setTimeout(() => campo.current?.focus(), 60)
  }, [ir])

  useEffect(() => {
    const atalho = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); irParaBusca() }
    }
    window.addEventListener('keydown', atalho)
    return () => window.removeEventListener('keydown', atalho)
  }, [irParaBusca])

  const pendente = perfil !== null && !perfil.telegramConectado
  const monitorando = Boolean(status?.banco && status.telegram)
  const fechar = () => setFechada(true)

  return (
    <MotionConfig reducedMotion={animacoes ? 'user' : 'always'}>
      <div className={`app ${animacoes ? '' : 'sem-animacao'}`}>
        <Ambiente ativo={animacoes} />

        <nav aria-label="Telas" className="menu">
          <p className="marca"><img src="/favicon.svg" alt="" width="40" height="40" />Licitalvo</p>
          {(Object.keys(TELAS) as Tela[]).map((id) => {
            const { nome, Icone } = TELAS[id]
            const ativa = tela === id
            return (
              <a key={id} href={`#${id}`} onClick={() => setFechada(false)} aria-current={ativa ? 'page' : undefined} className={`menu-item menu-item--${id}`}>
                {ativa && <motion.span layoutId="ativa" className="menu-fundo" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                <Icone aria-hidden="true" />{nome}
              </a>
            )
          })}
        </nav>

        <div className="conteudo">
          <div className="topo">
            <p className="situacao" role="status">
              <i className={status ? 'luz' : 'luz is-esperando'} aria-hidden="true" />
              <span>{!status ? 'Conectando ao servidor…' : monitorando ? 'Monitoramento ativo (PNCP)' : 'Busca ativa (PNCP)'}</span>
            </p>
            <button type="button" className="redondo redondo--busca" onClick={irParaBusca} aria-label="Ir para a busca" title="Ir para a busca (Ctrl K)"><Search aria-hidden="true" /></button>
            <a className="redondo redondo--sino" href="#alertas" onClick={() => setFechada(false)} aria-label={pendente ? 'Alertas: falta ligar o Telegram' : 'Alertas'}>
              <Bell aria-hidden="true" />{pendente && <b>1</b>}
            </a>
          </div>

          <main className="area">
            {fechada ? (
              <button type="button" className="atalho" onClick={() => setFechada(false)}>
                <IconeTela nome={TELAS[tela].icone} grande />Abrir {TELAS[tela].nome}
              </button>
            ) : (
              <>
                {/* O painel fica montado: trocar de tela não apaga a busca. */}
                <div className="contents" hidden={tela !== 'painel'}>
                  <Busca key={versao} perfil={perfil} estadoPadrao={estado} campoRef={campo} onFechar={fechar}
                    onSalvo={(p) => { gravar(CHAVE_PERFIL, p.id); setPerfil(p) }} />
                </div>
                <AnimatePresence mode="wait">
                  {tela === 'licitacoes' && <Oportunidades key="licitacoes" perfil={perfil} onCriar={irParaBusca} onFechar={fechar} />}
                  {tela === 'alertas' && <Alertas key="alertas" perfil={perfil} erroPerfil={erroPerfil} onRecarregar={() => void recarregar(true)} onEditar={irParaBusca} onFechar={fechar}
                    onApagado={() => { gravar(CHAVE_PERFIL, null); setPerfil(null); setVersao((v) => v + 1) }} />}
                  {tela === 'configuracoes' && <Configuracoes key="configuracoes" status={status} onFechar={fechar} estado={estado} animacoes={animacoes}
                    onEstado={(uf) => { gravar(CHAVE_ESTADO, uf); setEstado(uf) }} onAnimacoes={(v) => { gravar(CHAVE_ANIMACOES, v ? 'sim' : 'nao'); setAnimacoes(v) }} />}
                </AnimatePresence>
              </>
            )}
          </main>
        </div>
      </div>
    </MotionConfig>
  )
}
