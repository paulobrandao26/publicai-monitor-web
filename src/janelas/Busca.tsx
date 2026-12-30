import { useEffect, useRef, useState, type FormEvent, type Ref } from 'react'
import { AnimatePresence } from 'motion/react'
import { Carga } from '../components/Carga'
import { Dialogo } from '../components/Dialogo'
import { Janela } from '../components/Janela'
import { Pixel } from '../components/Pixel'
import { Tabela } from '../components/Tabela'
import { buscarLicitacoes, mensagemDeErro, salvarPerfil, type Filtros, type Licitacao, type Perfil } from '../services/api'
import { ESTADOS } from '../utils/estados'
import { lerValor, separarPalavras } from '../utils/formato'
import { estaAberta } from '../utils/licitacao'
import { SEGMENTOS } from '../utils/segmentos'

const MAX_ESTADOS = 3
const MAX_PALAVRAS = 15

interface Props {
  perfil: Perfil | null
  estadoPadrao: string
  campoRef: Ref<HTMLTextAreaElement>
  onSalvo: (p: Perfil) => void
  onFechar: () => void
}

type Resultado = { tipo: 'vazio' } | { tipo: 'buscando' } | { tipo: 'erro'; texto: string } | { tipo: 'pronto'; vez: number; licitacoes: Licitacao[] }
type Aberto = null | 'cadastro' | { salvo: Perfil }

export function Busca({ perfil, estadoPadrao, campoRef, onSalvo, onFechar }: Props) {
  const [palavras, setPalavras] = useState(perfil?.palavras.join(', ') ?? '')
  const [segmento, setSegmento] = useState('')
  const [valorMin, setValorMin] = useState(perfil?.valorMin?.toLocaleString('pt-BR') ?? '')
  const [ufs, setUfs] = useState<string[]>(perfil?.ufs ?? [estadoPadrao])
  const [soFederal, setSoFederal] = useState(perfil?.soFederal ?? false)
  const [erro, setErro] = useState('')
  const [resultado, setResultado] = useState<Resultado>({ tipo: 'vazio' })
  const [aberto, setAberto] = useState<Aberto>(null)

  // No celular o resultado fica embaixo do formulário: desce até ele sozinho.
  const painel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (resultado.tipo !== 'vazio' && window.matchMedia('(max-width: 63.99rem)').matches)
      painel.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [resultado.tipo])

  // O estado padrão vem primeiro; os outros ficam em ordem alfabética.
  const estados = [...ESTADOS].sort(([a], [b]) => Number(b === estadoPadrao) - Number(a === estadoPadrao))

  function lerFiltros(): Filtros | null {
    const lista = separarPalavras(palavras)
    const valor = lerValor(valorMin)
    const problema =
      lista.length === 0 ? 'Digite pelo menos uma palavra-chave ou escolha um segmento.'
      : lista.length > MAX_PALAVRAS ? `Use até ${MAX_PALAVRAS} palavras-chave.`
      : lista.some((p) => p.length < 2 || p.length > 60) ? 'Cada palavra-chave precisa ter de 2 a 60 letras.'
      : ufs.length === 0 ? 'Marque pelo menos um estado.'
      : Number.isNaN(valor) ? 'Confira o valor mínimo.'
      : ''
    setErro(problema)
    return problema ? null : { palavras: lista, ufs, valorMin: valor, soFederal }
  }

  async function buscar(e: FormEvent) {
    e.preventDefault()
    const filtros = lerFiltros()
    if (!filtros || resultado.tipo === 'buscando') return
    setResultado({ tipo: 'buscando' })
    try {
      const licitacoes = (await buscarLicitacoes(filtros)).filter(estaAberta).sort((a, b) => (b.nota ?? -1) - (a.nota ?? -1))
      setResultado({ tipo: 'pronto', vez: Date.now(), licitacoes })
    } catch (e) {
      setResultado({ tipo: 'erro', texto: mensagemDeErro(e) })
    }
  }

  function limpar() {
    setPalavras('')
    setSegmento('')
    setValorMin('')
    setUfs([estadoPadrao])
    setSoFederal(false)
    setErro('')
    setResultado({ tipo: 'vazio' })
  }

  function escolherSegmento(nome: string) {
    setSegmento(nome)
    const novo = SEGMENTOS.find((s) => s.nome === nome)
    if (novo) setPalavras(novo.palavras)
  }

  const situacao = {
    vazio: 'Pronto',
    buscando: 'Buscando no PNCP…',
    erro: 'A busca não terminou',
    pronto: resultado.tipo === 'pronto' ? `${resultado.licitacoes.length} ${resultado.licitacoes.length === 1 ? 'licitação aberta' : 'licitações abertas'}` : '',
  }[resultado.tipo]

  return (
    <>
      <Janela titulo="Licitalvo - Busca e Alertas de Licitações" icone="lupa" onFechar={onFechar}
        rodape={<><span>{situacao}</span><span className="so-largo">Fonte: PNCP, pregões eletrônicos e dispensas</span></>}>
        <div className="colunas">
          <form className="filtros" onSubmit={(e) => void buscar(e)}>
            <label>Segmento
              <select className="campo" value={segmento} onChange={(e) => escolherSegmento(e.target.value)}>
                <option value="">Escolha para preencher as palavras</option>
                {SEGMENTOS.map((s) => <option key={s.nome}>{s.nome}</option>)}
              </select>
            </label>
            <label>Palavras-chave, separadas por vírgula
              <textarea ref={campoRef} className="campo" rows={2} value={palavras} placeholder="Ex.: computador, notebook" onChange={(e) => { setPalavras(e.target.value); setSegmento('') }} />
            </label>
            <label>Valor mínimo (R$)
              <input className="campo" inputMode="decimal" value={valorMin} placeholder="Sem mínimo" onChange={(e) => setValorMin(e.target.value)} />
            </label>
            <fieldset>
              <legend>Estados (até {MAX_ESTADOS})</legend>
              <div className="campo caixa-estados">
                {estados.map(([sigla, nome]) => (
                  <label key={sigla} className="marcar" title={nome}>
                    <input type="checkbox" checked={ufs.includes(sigla)} disabled={!ufs.includes(sigla) && ufs.length >= MAX_ESTADOS}
                      onChange={(e) => setUfs(e.target.checked ? [...ufs, sigla] : ufs.filter((u) => u !== sigla))} />{sigla}
                  </label>
                ))}
              </div>
              <label className="marcar"><input type="checkbox" checked={soFederal} onChange={(e) => setSoFederal(e.target.checked)} />Só órgãos federais</label>
            </fieldset>
            <fieldset>
              <legend>Avisar por</legend>
              <div className="canais">
                <label className="marcar"><input type="checkbox" checked readOnly aria-readonly="true" />Telegram</label>
                <label className="marcar"><input type="checkbox" disabled />WhatsApp (em breve)</label>
                <label className="marcar"><input type="checkbox" disabled />E-mail (em breve)</label>
              </div>
            </fieldset>
            {erro && <p className="erro" role="alert"><Pixel nome="aviso" />{erro}</p>}
            <div className="botoes">
              <button className="b95 is-padrao" type="submit" disabled={resultado.tipo === 'buscando'}>Buscar Licitações</button>
              <button className="b95" type="button" onClick={() => { if (lerFiltros()) setAberto('cadastro') }}>Salvar Alerta</button>
              <button className="b95" type="button" onClick={limpar}>Limpar</button>
            </div>
          </form>

          <div className="painel-resultado" ref={painel}>
            {resultado.tipo === 'vazio' && <div className="campo aguardando"><Pixel nome="pasta" tamanho={48} /><p>Escolha um segmento ou digite as palavras-chave e clique em <b>Buscar Licitações</b>. A IA dá uma nota de 0 a 10 para cada uma.</p></div>}
            {resultado.tipo === 'buscando' && <div className="campo aguardando"><Carga texto="Procurando licitações e dando as notas…" /></div>}
            {resultado.tipo === 'erro' && <div className="campo aguardando"><Pixel nome="aviso" tamanho={48} /><p>{resultado.texto}</p></div>}
            {resultado.tipo === 'pronto' && (resultado.licitacoes.length > 0
              ? <Tabela key={resultado.vez} licitacoes={resultado.licitacoes} />
              : <div className="campo aguardando"><Pixel nome="pasta" tamanho={48} /><p>Nenhuma licitação aberta com esses filtros. Tente palavras mais gerais, outro estado ou tire o valor mínimo.</p></div>)}
          </div>
        </div>
      </Janela>

      <AnimatePresence>
        {aberto === 'cadastro' && (
          <Cadastro perfil={perfil} filtros={{ palavras: separarPalavras(palavras), ufs, valorMin: lerValor(valorMin), soFederal }}
            onFechar={() => setAberto(null)} onSalvo={(p) => { onSalvo(p); setAberto({ salvo: p }) }} />
        )}
        {aberto && typeof aberto === 'object' && (
          <Dialogo titulo="Notificação — Alerta salvo!" onFechar={() => setAberto(null)}>
            <div className="mensagem">
              <Pixel nome="certo" tamanho={48} />
              <p>{aberto.salvo.telegramConectado
                ? 'Alerta ativado! As novidades chegam no seu Telegram todo dia de manhã.'
                : aberto.salvo.linkTelegram
                  ? 'Alerta salvo! Falta só ligar o Telegram: toque no botão e depois em "Iniciar".'
                  : 'Alerta salvo! Os avisos pelo Telegram ainda não estão ligados neste servidor.'}</p>
            </div>
            <div className="botoes">
              {!aberto.salvo.telegramConectado && aberto.salvo.linkTelegram && <a className="b95 is-padrao" href={aberto.salvo.linkTelegram} target="_blank" rel="noreferrer">Ligar Telegram</a>}
              <button className="b95" type="button" onClick={() => setAberto(null)}>OK</button>
            </div>
          </Dialogo>
        )}
      </AnimatePresence>
    </>
  )
}

function Cadastro({ perfil, filtros, onFechar, onSalvo }: { perfil: Perfil | null; filtros: Filtros; onFechar: () => void; onSalvo: (p: Perfil) => void }) {
  const [nome, setNome] = useState(perfil?.nome ?? '')
  const [descricao, setDescricao] = useState(perfil?.descricao ?? '')
  const [notaMinima, setNotaMinima] = useState(perfil?.notaMinima ?? 6)
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  async function salvar(e: FormEvent) {
    e.preventDefault()
    if (nome.trim().length < 2) return setErro('Escreva o nome da empresa.')
    if (descricao.trim().length < 10) return setErro('Conte um pouco mais do que a empresa vende.')
    setErro('')
    setSalvando(true)
    try {
      onSalvo(await salvarPerfil({ ...filtros, nome: nome.trim(), descricao: descricao.trim(), valorMax: perfil?.valorMax ?? null, notaMinima }, perfil?.id))
    } catch (e) {
      setErro(mensagemDeErro(e))
      setSalvando(false)
    }
  }

  return (
    <Dialogo titulo="Salvar Alerta" onFechar={onFechar}>
      <form className="filtros" onSubmit={(e) => void salvar(e)}>
        <label>Nome da empresa
          <input className="campo" value={nome} maxLength={80} autoComplete="organization" onChange={(e) => setNome(e.target.value)} />
        </label>
        <label>O que ela vende ou faz?
          <textarea className="campo" rows={3} maxLength={600} value={descricao} placeholder="Ex.: vendemos caixas de som e instrumentos para escolas." onChange={(e) => setDescricao(e.target.value)} />
        </label>
        <label>Avisar quando a nota for
          <select className="campo" value={notaMinima} onChange={(e) => setNotaMinima(Number(e.target.value))}>
            <option value={4}>4 ou mais (mais avisos)</option>
            <option value={6}>6 ou mais</option>
            <option value={8}>8 ou mais (só as melhores)</option>
          </select>
        </label>
        {erro && <p className="erro" role="alert"><Pixel nome="aviso" />{erro}</p>}
        <div className="botoes">
          <button className="b95 is-padrao" type="submit" disabled={salvando}>{salvando ? 'Salvando…' : 'Salvar'}</button>
          <button className="b95" type="button" onClick={onFechar}>Cancelar</button>
        </div>
      </form>
    </Dialogo>
  )
}
