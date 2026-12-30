import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { Bell, FileSearch, LayoutDashboard, Search, Settings } from 'lucide-react'
import { Ambiente } from './components/Ambiente'
import { Pixel, type NomePixel } from './components/Pixel'
import { Alertas } from './janelas/Alertas'
import { Busca } from './janelas/Busca'
import { Configuracoes } from './janelas/Configuracoes'
import { Oportunidades } from './janelas/Oportunidades'
import { mensagemDeErro, naoEncontrado, obterPerfil, obterStatus, type Perfil, type StatusServidor } from './services/api'
import { CHAVE_ANIMACOES, CHAVE_ESTADO, CHAVE_PERFIL, gravar, ler } from './utils/guardado'

const TELAS = {
  painel: { nome: 'Painel', Icone: LayoutDashboard, pixel: 'lupa' },
  licitacoes: { nome: 'Licitações', Icone: FileSearch, pixel: 'pasta' },
  alertas: { nome: 'Alertas', Icone: Bell, pixel: 'sino' },
  configuracoes: { nome: 'Configurações', Icone: Settings, pixel: 'ajuste' },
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
      <div className={`relative isolate flex h-dvh flex-col-reverse overflow-hidden text-slate-200 md:flex-row ${animacoes ? '' : 'sem-animacao'}`}>
        <Ambiente ativo={animacoes} />

        <nav aria-label="Telas" className="flex shrink-0 border-t border-white/10 bg-slate-900/60 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:w-60 md:flex-col md:gap-1 md:border-r md:border-t-0 md:p-4">
          <p className="mb-6 hidden items-center gap-3 px-2 text-lg font-semibold text-white md:flex">
            <img src="/favicon.svg" alt="" width="32" height="32" />Licitalvo
          </p>
          {(Object.keys(TELAS) as Tela[]).map((id) => {
            const { nome, Icone } = TELAS[id]
            const ativa = tela === id
            return (
              <a key={id} href={`#${id}`} onClick={() => setFechada(false)} aria-current={ativa ? 'page' : undefined}
                className={`relative flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg px-1 text-xs font-medium outline-offset-[-3px] transition-colors md:min-h-11 md:flex-none md:flex-row md:justify-start md:gap-3 md:px-3 md:text-sm ${ativa ? 'text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}>
                {ativa && <motion.span layoutId="ativa" className="absolute inset-0 -z-10 rounded-lg bg-teal-400/15 ring-1 ring-inset ring-teal-300/30" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                <Icone className="size-5 shrink-0" aria-hidden="true" />{nome}
              </a>
            )
          })}
        </nav>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="flex h-14 shrink-0 items-center gap-3 border-b border-white/10 bg-slate-900/40 px-4 backdrop-blur-xl md:px-6">
            <p className="flex min-w-0 flex-1 items-center gap-2.5 text-sm text-slate-200" role="status">
              <span className={`relative flex size-2.5 shrink-0 ${status ? 'text-emerald-400' : 'text-amber-300'}`}>
                <span className="pulso absolute inset-0 rounded-full bg-current opacity-70" /><span className="relative size-2.5 rounded-full bg-current" />
              </span>
              <span className="truncate">{!status ? 'Conectando ao servidor…' : monitorando ? 'Monitoramento ativo (PNCP)' : 'Busca ativa (PNCP)'}</span>
            </p>
            <button type="button" onClick={irParaBusca} className="flex h-11 items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-slate-300 transition-colors hover:bg-white/10 hover:text-white">
              <Search className="size-4" aria-hidden="true" /><span className="hidden sm:inline">Buscar</span><kbd className="hidden font-sans text-xs text-slate-400 lg:inline">Ctrl K</kbd><span className="sr-only sm:hidden">Buscar</span>
            </button>
            <a href="#alertas" onClick={() => setFechada(false)} aria-label={pendente ? 'Alertas: falta ligar o Telegram' : 'Alertas'} className="relative grid size-11 place-items-center rounded-lg text-slate-300 transition-colors hover:bg-white/10 hover:text-white">
              <Bell className="size-5" aria-hidden="true" />
              {pendente && <span className="absolute right-1.5 top-1.5 grid size-4 place-items-center rounded-full bg-rose-600 text-[.65rem] font-bold text-white">1</span>}
            </a>
          </div>

          <main className="area">
            {fechada ? (
              <button type="button" className="atalho" onClick={() => setFechada(false)}>
                <Pixel nome={TELAS[tela].pixel as NomePixel} tamanho={48} />Abrir {TELAS[tela].nome}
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
