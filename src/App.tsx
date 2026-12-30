import { useEffect, useMemo, useState } from 'react'
import { LicitacaoCard } from './components/LicitacaoCard'
import { estaAberta } from './utils/licitacao'
import { SearchBar } from './components/SearchBar'
import { PerfilEmpresa } from './components/PerfilEmpresa'
import { buscarLicitacoes, buscarOportunidades, mensagemDeErro, type Licitacao, type Perfil } from './services/api'
import './App.css'

function App() {
  const [palavra, setPalavra] = useState('')
  const [uf, setUf] = useState('PE')
  const [repetir, setRepetir] = useState<() => void>(() => () => {})
  const [buscaAtual, setBuscaAtual] = useState('')
  const [licitacoes, setLicitacoes] = useState<Licitacao[]>([])
  const [loading, setLoading] = useState(false)
  const [demorando, setDemorando] = useState(false)
  const [erro, setErro] = useState('')
  const [expandido, setExpandido] = useState<string | null>(null)
  const [verEncerradas, setVerEncerradas] = useState(false)

  // Se passar de 8s, avisa que o servidor pode estar "acordando".
  useEffect(() => {
    if (!loading) return setDemorando(false)
    const timer = setTimeout(() => setDemorando(true), 8000)
    return () => clearTimeout(timer)
  }, [loading])

  const abertas = useMemo(() => licitacoes.filter(estaAberta), [licitacoes])
  const encerradas = licitacoes.length - abertas.length
  const mostradas = verEncerradas || abertas.length === 0 ? licitacoes : abertas

  function handleBuscar(termo = palavra) {
    const consulta = termo.trim()
    if (!consulta) return
    setPalavra(consulta)
    void carregar(consulta, () => buscarLicitacoes(consulta, uf))
  }

  function verOportunidades(perfil: Perfil) {
    void carregar(perfil.nome, () => buscarOportunidades(perfil.id))
    document.getElementById('resultados')?.scrollIntoView()
  }

  async function carregar(titulo: string, buscar: () => Promise<Licitacao[]>) {
    if (loading) return
    setBuscaAtual(titulo)
    setRepetir(() => () => void carregar(titulo, buscar))
    setLoading(true)
    setErro('')
    setLicitacoes([])
    setExpandido(null)
    setVerEncerradas(false)

    try {
      const dados = await buscar()
      // Abertas primeiro, depois a maior nota.
      dados.sort((a, b) => Number(estaAberta(b)) - Number(estaAberta(a)) || (b.nota ?? -1) - (a.nota ?? -1))
      setLicitacoes(dados)
    } catch (e) {
      setErro(mensagemDeErro(e))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#inicio" aria-label="PublicAI Monitor, início">
          <span className="brand-mark" aria-hidden="true">P</span>
          <span className="brand-name">Public<span>AI</span> Monitor</span>
        </a>
        <a className="topnav-link" href="#alertas">Criar alerta</a>
      </header>

      <main id="inicio">
        <section className="hero-section" aria-labelledby="hero-title">
          <p className="eyebrow"><span className="live-dot" aria-hidden="true" /> Dados do Portal Nacional de Contratações Públicas</p>
          <h1 id="hero-title">Ache licitações que <em>combinam</em> com a sua empresa.</h1>
          <p className="hero-description">Digite o que você vende. A gente busca licitações abertas no governo e a IA dá uma nota de 0 a 10 para cada uma.</p>
          <div className="search-panel" id="buscar">
            <SearchBar palavra={palavra} uf={uf} onUf={setUf} loading={loading} onChange={setPalavra} onBuscar={handleBuscar} />
          </div>
        </section>

        <section className="results-section" id="resultados" aria-live="polite" aria-busy={loading}>
          {(buscaAtual || loading || erro) && (
            <div className="results-heading">
              <h2>{loading ? 'Buscando oportunidades…' : erro ? 'Não deu para buscar' : <>Resultados para <em>“{buscaAtual}”</em></>}</h2>
              {!loading && !erro && licitacoes.length > 0 && (
                <span className="result-count">{abertas.length} abertas · {encerradas} encerradas</span>
              )}
            </div>
          )}

          {loading && (
            <div className="loading-state" role="status">
              <div className="skeleton-list" aria-hidden="true"><span /><span /><span /></div>
              <p>{demorando ? 'O servidor estava dormindo e está acordando. Pode levar até 1 minuto.' : 'Buscando licitações e pedindo a nota para a IA…'}</p>
            </div>
          )}

          {erro && !loading && (
            <div className="feedback-card feedback-card--error" role="alert">
              <div><strong>Algo deu errado</strong><p>{erro}</p></div>
              <button className="text-button" onClick={repetir}>Tentar de novo</button>
            </div>
          )}

          {!loading && !erro && buscaAtual && licitacoes.length === 0 && (
            <div className="feedback-card" role="status">
              <div><strong>Nada encontrado para “{buscaAtual}”</strong><p>Tente palavras mais gerais, como “software” ou “notebook”, ou outro estado.</p></div>
              <button className="text-button" onClick={() => { setPalavra(''); setBuscaAtual(''); document.getElementById('termo-busca')?.focus() }}>Nova busca</button>
            </div>
          )}

          {!loading && licitacoes.length > 0 && (
            <>
              {abertas.length === 0 && <p className="results-note">Nenhuma está aberta agora. Mostrando as encerradas para referência.</p>}
              <div className="results-list">
                {mostradas.map((licitacao) => (
                  <LicitacaoCard
                    key={licitacao.id}
                    licitacao={licitacao}
                    expandido={expandido === licitacao.id}
                    onToggle={() => setExpandido(expandido === licitacao.id ? null : licitacao.id)}
                  />
                ))}
              </div>
              {abertas.length > 0 && encerradas > 0 && (
                <button className="text-button text-button--center" onClick={() => setVerEncerradas(!verEncerradas)}>
                  {verEncerradas ? 'Esconder encerradas' : `Ver ${encerradas} encerradas`}
                </button>
              )}
            </>
          )}
        </section>

        <PerfilEmpresa buscando={loading} onVerOportunidades={verOportunidades} />

        <section className="how-section" id="como-funciona" aria-labelledby="como-titulo">
          <h2 id="como-titulo">Como funciona</h2>
          <ol className="how-steps">
            <li><span>1</span><h3>Busque</h3><p>Digite um produto ou serviço que sua empresa oferece.</p></li>
            <li><span>2</span><h3>Compare</h3><p>Veja órgão, valor, prazo e se a licitação ainda está aberta.</p></li>
            <li><span>3</span><h3>Decida</h3><p>Abra a análise da IA para entender a nota de aderência.</p></li>
          </ol>
        </section>
      </main>

      <footer className="footer">
        <span>PublicAI Monitor · dados públicos do PNCP</span>
        <a href="#inicio">Voltar ao topo ↑</a>
      </footer>
    </div>
  )
}

export default App
