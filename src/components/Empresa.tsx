import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { apagarPerfil, mensagemDeErro, naoEncontrado, obterPerfil, salvarPerfil, type DadosPerfil, type Perfil } from '../services/api'
import { ESTADOS } from '../utils/estados'
import { CampoPalavras } from './CampoPalavras'
import { Janela } from './Janela'
import { separarPalavras } from '../utils/palavras'

const CHAVE = 'perfil-empresa-id'
const MAX_ESTADOS = 5
const MAX_PALAVRAS = 15

// O navegador pode bloquear o armazenamento (aba anônima, por exemplo).
const guardado = {
  ler: () => { try { return localStorage.getItem(CHAVE) } catch { return null } },
  gravar: (id: string) => { try { localStorage.setItem(CHAVE, id) } catch { /* segue sem lembrar */ } },
  limpar: () => { try { localStorage.removeItem(CHAVE) } catch { /* nada a limpar */ } },
}

const VAZIO: DadosPerfil = { nome: '', descricao: '', palavras: [], ufs: [], valorMin: null, valorMax: null, notaMinima: 6 }
const TITULOS = ['Conte sobre a empresa', 'Que palavras procurar?', 'Onde vocês atendem?', 'Quando avisar?']

const nomeUf = (uf: string) => ESTADOS.find(([sigla]) => sigla === uf)?.[1] ?? uf
const reais = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })

function resumoValor({ valorMin, valorMax }: DadosPerfil) {
  if (valorMin === null && valorMax === null) return 'Qualquer valor'
  if (valorMin === null) return `Até ${reais(valorMax!)}`
  if (valorMax === null) return `A partir de ${reais(valorMin)}`
  return `De ${reais(valorMin)} a ${reais(valorMax)}`
}

export function Empresa({ onVerOportunidades }: { onVerOportunidades: (perfil: Perfil) => void }) {
  const [perfil, setPerfil] = useState<Perfil | null>(null)
  /** Bloco aberto para edição; null mostra o resumo do perfil salvo. */
  const [editando, setEditando] = useState<number | null>(null)
  const [carregando, setCarregando] = useState(() => guardado.ler() !== null)
  const [erro, setErro] = useState('')
  const [confirmarApagar, setConfirmarApagar] = useState(false)

  const recarregar = useCallback(async () => {
    const id = guardado.ler()
    if (!id) return
    try {
      setPerfil(await obterPerfil(id))
      setErro('')
    } catch (e) {
      if (naoEncontrado(e)) {
        guardado.limpar()
        setPerfil(null)
        setErro('')
      } else setErro(mensagemDeErro(e))
    } finally {
      setCarregando(false)
    }
  }, [])

  // Atualiza ao abrir e quando a pessoa volta do Telegram para esta aba.
  useEffect(() => {
    const inicio = setTimeout(() => void recarregar(), 0)
    const aoVoltar = () => { if (document.visibilityState === 'visible') void recarregar() }
    document.addEventListener('visibilitychange', aoVoltar)
    return () => {
      clearTimeout(inicio)
      document.removeEventListener('visibilitychange', aoVoltar)
    }
  }, [recarregar])

  async function apagar() {
    if (!perfil) return
    try {
      await apagarPerfil(perfil.id)
      guardado.limpar()
      setPerfil(null)
      setErro('')
    } catch (e) {
      setErro(mensagemDeErro(e))
    }
    setConfirmarApagar(false)
  }

  function aoSalvar(salvo: Perfil) {
    guardado.gravar(salvo.id)
    setPerfil(salvo)
    setEditando(null)
  }

  if (carregando) return <Janela titulo="Minha empresa" className="empresa"><div className="espera" role="status"><span className="progresso" aria-hidden="true"><i /></span><p>Abrindo o perfil. Pode levar até 1 minuto.</p></div></Janela>

  if (!perfil && erro)
    return <Janela titulo="Minha empresa" className="empresa"><p className="erro" role="alert">{erro}</p><button className="botao-leve" type="button" onClick={() => void recarregar()}>Tentar de novo</button></Janela>

  if (!perfil) return <Blocos dados={VAZIO} onSalvo={aoSalvar} />
  if (editando !== null) return <Blocos dados={perfil} id={perfil.id} unico={editando} onSalvo={aoSalvar} onCancelar={() => setEditando(null)} />

  const linhas = [
    ['Empresa', perfil.descricao],
    ['Palavras', perfil.palavras.join(', ')],
    ['Estados', perfil.ufs.map(nomeUf).join(', ')],
    ['Avisos', `${resumoValor(perfil)}, nota ${perfil.notaMinima} ou mais`],
  ]

  return (
    <Janela titulo={perfil.nome} className="empresa">
      <div className={perfil.telegramConectado ? 'telegram is-ligado' : 'telegram'}>
        <p>{perfil.telegramConectado
          ? 'Avisos ligados. Todo dia de manhã, as novidades chegam no seu Telegram.'
          : perfil.linkTelegram
            ? 'Falta ligar os avisos. Abra o Telegram e toque em "Iniciar".'
            : 'Os avisos pelo Telegram ainda não estão ligados neste servidor.'}</p>
        {!perfil.telegramConectado && perfil.linkTelegram && <a className="botao" href={perfil.linkTelegram} target="_blank" rel="noreferrer">Ligar avisos</a>}
      </div>
      <ul className="resumo">
        {linhas.map(([nome, valor], i) => (
          <li key={nome}><button type="button" onClick={() => setEditando(i)}><span>{nome}</span><strong>{valor}</strong><em>Editar</em></button></li>
        ))}
      </ul>
      {erro && <p className="erro" role="alert">{erro}</p>}
      <button className="botao botao--largo" type="button" onClick={() => onVerOportunidades(perfil)}>Ver o que combina agora</button>
      {confirmarApagar ? (
        <div className="confirmar" role="alert">
          <p>Apagar o perfil e parar os avisos?</p>
          <button className="botao-leve botao-perigo" type="button" onClick={() => void apagar()}>Apagar</button>
          <button className="botao-leve" type="button" onClick={() => setConfirmarApagar(false)}>Manter</button>
        </div>
      ) : <button className="botao-texto" type="button" onClick={() => setConfirmarApagar(true)}>Apagar perfil</button>}
    </Janela>
  )
}

function lerValor(texto: string): number | null {
  // "80.000,00" ou "80000" viram 80000
  const limpo = texto.replace(/[^\d,]/g, '').replace(',', '.')
  return limpo ? Number(limpo) : null
}
const mostrarValor = (v: number | null) => (v === null ? '' : v.toLocaleString('pt-BR'))

interface PropsBlocos {
  dados: DadosPerfil
  id?: string
  /** Edita só este bloco, em vez de passar pelos quatro. */
  unico?: number
  onSalvo: (p: Perfil) => void
  onCancelar?: () => void
}

function Blocos({ dados, id, unico, onSalvo, onCancelar }: PropsBlocos) {
  const [bloco, setBloco] = useState(unico ?? 0)
  const [nome, setNome] = useState(dados.nome)
  const [descricao, setDescricao] = useState(dados.descricao)
  const [palavras, setPalavras] = useState(dados.palavras)
  const [digitando, setDigitando] = useState('')
  const [ufs, setUfs] = useState(dados.ufs)
  const [valorMin, setValorMin] = useState(mostrarValor(dados.valorMin))
  const [valorMax, setValorMax] = useState(mostrarValor(dados.valorMax))
  const [notaMinima, setNotaMinima] = useState(dados.notaMinima)
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)
  const ultimo = unico !== undefined || bloco === TITULOS.length - 1

  async function avancar(evento: FormEvent) {
    evento.preventDefault()
    // Quem digitou e não apertou Enter também quer aquela palavra.
    const todas = separarPalavras(digitando, palavras)
    const min = lerValor(valorMin)
    const max = lerValor(valorMax)

    const problema = [
      () => nome.trim().length < 2 ? 'Escreva o nome da empresa.' : descricao.trim().length < 10 ? 'Conte um pouco mais do que a empresa vende.' : '',
      () => todas.length === 0 ? 'Adicione pelo menos uma palavra.' : todas.length > MAX_PALAVRAS ? `Use até ${MAX_PALAVRAS} palavras.` : todas.some((p) => p.length < 2 || p.length > 60) ? 'Cada palavra precisa ter de 2 a 60 letras.' : '',
      () => ufs.length === 0 ? 'Escolha pelo menos um estado.' : '',
      () => Number.isNaN(min) || Number.isNaN(max) ? 'Confira os valores.' : min !== null && max !== null && min > max ? 'O valor mínimo é maior que o máximo.' : '',
    ][bloco]()
    setErro(problema)
    if (problema) return

    setPalavras(todas)
    setDigitando('')
    if (!ultimo) return setBloco(bloco + 1)

    setSalvando(true)
    try {
      onSalvo(await salvarPerfil({ nome: nome.trim(), descricao: descricao.trim(), palavras: todas, ufs, valorMin: min, valorMax: max, notaMinima }, id))
    } catch (e) {
      setErro(mensagemDeErro(e))
      setSalvando(false)
    }
  }

  function voltar() {
    setErro('')
    if (onCancelar) onCancelar()
    else setBloco(bloco - 1)
  }

  return (
    <Janela titulo={TITULOS[bloco]} className="empresa">
    <form className="blocos" onSubmit={(e) => void avancar(e)}>
      {unico === undefined && (
        <div className="passos" role="img" aria-label={`Passo ${bloco + 1} de ${TITULOS.length}`}>
          {TITULOS.map((t, i) => <span key={t} className={i <= bloco ? 'is-feito' : ''} />)}
        </div>
      )}
      <div className="bloco" key={bloco}>
        {bloco === 0 && <>
          <label>Nome da empresa
            <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={80} autoComplete="organization" />
          </label>
          <label>O que ela vende ou faz?
            <textarea value={descricao} onChange={(e) => setDescricao(e.target.value)} maxLength={600} rows={4} placeholder="Ex.: vendemos notebooks, caixas de som e instrumentos musicais para escolas e bandas." />
            <small>A nota de cada licitação sai deste texto.</small>
          </label>
        </>}

        {bloco === 1 && (
          <CampoPalavras palavras={palavras} digitando={digitando} maximo={MAX_PALAVRAS} onPalavras={setPalavras} onDigitando={setDigitando} />
        )}

        {bloco === 2 && <>
          <p className="ajuda">Escolha até {MAX_ESTADOS} estados.</p>
          <div className="estados">
            {ESTADOS.map(([sigla, nomeEstado]) => {
              const marcado = ufs.includes(sigla)
              return (
                <button key={sigla} type="button" aria-pressed={marcado} aria-label={nomeEstado} title={nomeEstado}
                  disabled={!marcado && ufs.length >= MAX_ESTADOS}
                  onClick={() => setUfs(marcado ? ufs.filter((u) => u !== sigla) : [...ufs, sigla])}>{sigla}</button>
              )
            })}
          </div>
          <p className="ajuda" aria-live="polite">{ufs.map(nomeUf).join(', ')}</p>
        </>}

        {bloco === 3 && <>
          <div className="dupla">
            <label>Valor mínimo
              <input inputMode="decimal" value={valorMin} onChange={(e) => setValorMin(e.target.value)} placeholder="Sem mínimo" />
            </label>
            <label>Valor máximo
              <input inputMode="decimal" value={valorMax} onChange={(e) => setValorMax(e.target.value)} placeholder="Sem máximo" />
            </label>
          </div>
          <fieldset className="opcoes">
            <legend>Avisar a partir de qual nota?</legend>
            {([[4, 'Nota 4', 'Mais avisos, alguns nem tão certeiros'], [6, 'Nota 6', 'Bom equilíbrio'], [8, 'Nota 8', 'Só as que acertam em cheio']] as const).map(([valor, titulo, texto]) => (
              <label key={valor}>
                <input type="radio" name="nota" checked={notaMinima === valor} onChange={() => setNotaMinima(valor)} />
                <span><strong>{titulo}</strong> {texto}</span>
              </label>
            ))}
          </fieldset>
        </>}

        {erro && <p className="erro" role="alert">{erro}</p>}
      </div>
      <div className="blocos-acoes">
        {(bloco > 0 || onCancelar) && <button className="botao-leve" type="button" onClick={voltar}>{onCancelar ? 'Cancelar' : 'Voltar'}</button>}
        <button className="botao" type="submit" disabled={salvando}>{salvando ? 'Salvando…' : ultimo ? 'Salvar' : 'Continuar'}</button>
      </div>
    </form>
    </Janela>
  )
}
