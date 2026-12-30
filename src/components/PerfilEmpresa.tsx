import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { apagarPerfil, mensagemDeErro, naoEncontrado, obterPerfil, salvarPerfil, type Perfil } from '../services/api'
import { ESTADOS } from '../utils/estados'

const CHAVE = 'perfil-empresa-id'
const MAX_ESTADOS = 5

// O navegador pode bloquear o armazenamento (aba anônima, por exemplo).
const guardado = {
  ler: () => { try { return localStorage.getItem(CHAVE) } catch { return null } },
  gravar: (id: string) => { try { localStorage.setItem(CHAVE, id) } catch { /* segue sem lembrar */ } },
  limpar: () => { try { localStorage.removeItem(CHAVE) } catch { /* nada a limpar */ } },
}

interface Props {
  buscando: boolean
  onVerOportunidades: (perfil: Perfil) => void
}

export function PerfilEmpresa({ buscando, onVerOportunidades }: Props) {
  const [perfil, setPerfil] = useState<Perfil | null>(null)
  const [editando, setEditando] = useState(false)
  const [carregando, setCarregando] = useState(() => guardado.ler() !== null)
  const [erro, setErro] = useState('')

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
    if (!perfil || !window.confirm('Apagar o perfil e parar os alertas?')) return
    try {
      await apagarPerfil(perfil.id)
      guardado.limpar()
      setPerfil(null)
      setErro('')
    } catch (e) {
      setErro(mensagemDeErro(e))
    }
  }

  return (
    <section className="perfil-section" id="alertas" aria-labelledby="perfil-titulo">
      <h2 id="perfil-titulo">Receba as licitações da sua empresa</h2>
      <p className="perfil-intro">Diga o que você vende. Todo dia a gente procura licitações novas e avisa você no Telegram, de graça.</p>

      {erro && <p className="perfil-erro" role="alert">{erro} {!perfil && guardado.ler() && <button className="link-button" onClick={() => void recarregar()}>Tentar de novo</button>}</p>}
      {carregando && <p role="status">Carregando o perfil… o servidor pode levar até 1 minuto para acordar.</p>}

      {!carregando && perfil && !editando && (
        <div className="perfil-card">
          <h3>{perfil.nome}</h3>
          <p>{perfil.descricao}</p>
          <ul className="keyword-list">
            {[...perfil.ufs, ...perfil.palavras].map((item) => <li key={item}>{item}</li>)}
          </ul>
          <p className={perfil.telegramConectado ? 'perfil-status is-on' : 'perfil-status'}>
            {perfil.telegramConectado
              ? '✓ Alertas ligados no Telegram. Para parar, mande /parar para o robô.'
              : perfil.linkTelegram
                ? 'Falta um passo: conecte o Telegram e toque em "Iniciar".'
                : 'Os alertas pelo Telegram estão desligados neste servidor.'}
          </p>
          <div className="perfil-acoes">
            {!perfil.telegramConectado && perfil.linkTelegram && (
              <a className="search-button" href={perfil.linkTelegram} target="_blank" rel="noreferrer">Conectar Telegram</a>
            )}
            <button className="text-button" type="button" disabled={buscando} onClick={() => onVerOportunidades(perfil)}>Ver oportunidades agora</button>
            <button className="text-button" type="button" onClick={() => setEditando(true)}>Editar</button>
            <button className="link-button" type="button" onClick={() => void apagar()}>Apagar perfil</button>
          </div>
        </div>
      )}

      {!carregando && (editando || (!perfil && !erro)) && (
        <Formulario
          key={perfil?.id ?? 'novo'}
          perfil={perfil}
          onCancelar={perfil ? () => setEditando(false) : undefined}
          onSalvo={(salvo) => {
            guardado.gravar(salvo.id)
            setPerfil(salvo)
            setEditando(false)
            setErro('')
          }}
        />
      )}
    </section>
  )
}

function lerValor(texto: string): number | null {
  // "80.000,00" ou "80000" viram 80000
  const limpo = texto.replace(/[^\d,]/g, '').replace(',', '.')
  return limpo ? Number(limpo) : null
}

const mostrarValor = (valor?: number | null) => (valor == null ? '' : valor.toLocaleString('pt-BR'))

function Formulario({ perfil, onSalvo, onCancelar }: { perfil: Perfil | null; onSalvo: (p: Perfil) => void; onCancelar?: () => void }) {
  const [ufs, setUfs] = useState<string[]>(perfil?.ufs ?? [])
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const campos = new FormData(evento.currentTarget)
    const ler = (nome: string) => String(campos.get(nome) ?? '').trim()

    const palavras = [...new Set(ler('palavras').split(/[,;\n]/).map((p) => p.trim()).filter(Boolean))]
    const valorMin = lerValor(ler('valorMin'))
    const valorMax = lerValor(ler('valorMax'))

    if (palavras.length === 0 || palavras.length > 15 || palavras.some((p) => p.length < 2 || p.length > 60))
      return setErro('Escreva de 1 a 15 palavras-chave, separadas por vírgula.')
    if (ufs.length === 0) return setErro('Escolha pelo menos um estado.')
    if (Number.isNaN(valorMin) || Number.isNaN(valorMax)) return setErro('Confira os valores digitados.')
    if (valorMin !== null && valorMax !== null && valorMin > valorMax) return setErro('O valor mínimo é maior que o máximo.')

    setErro('')
    setSalvando(true)
    try {
      onSalvo(await salvarPerfil(
        { nome: ler('nome'), descricao: ler('descricao'), palavras, ufs, valorMin, valorMax, notaMinima: Number(ler('notaMinima')) },
        perfil?.id,
      ))
    } catch (e) {
      setErro(mensagemDeErro(e))
      setSalvando(false)
    }
  }

  return (
    <form className="perfil-card perfil-form" onSubmit={(e) => void enviar(e)}>
      <label>
        Nome da empresa
        <input name="nome" required minLength={2} maxLength={80} defaultValue={perfil?.nome} autoComplete="organization" />
      </label>
      <label>
        O que ela vende ou faz?
        <textarea name="descricao" required minLength={10} maxLength={600} rows={3} defaultValue={perfil?.descricao} placeholder="Ex.: vendemos computadores e impressoras e fazemos manutenção em escolas e prefeituras." />
        <small>A IA usa este texto para dar a nota. Quanto mais claro, melhor.</small>
      </label>
      <label>
        Palavras-chave, separadas por vírgula
        <input name="palavras" required defaultValue={perfil?.palavras.join(', ')} placeholder="Ex.: computador, notebook, impressora" />
        <small>A licitação precisa ter pelo menos uma delas.</small>
      </label>

      <div className="perfil-campo">
        <label htmlFor="perfil-uf">Estados onde atende (até {MAX_ESTADOS})</label>
        <select id="perfil-uf" value="" disabled={ufs.length >= MAX_ESTADOS} onChange={(e) => setUfs([...ufs, e.target.value])}>
          <option value="">{ufs.length >= MAX_ESTADOS ? 'Limite de estados atingido' : 'Adicionar estado…'}</option>
          {ESTADOS.filter(([sigla]) => !ufs.includes(sigla)).map(([sigla, nome]) => <option key={sigla} value={sigla}>{nome}</option>)}
        </select>
        {ufs.length > 0 && (
          <div className="perfil-ufs">
            {ufs.map((uf) => (
              <button key={uf} type="button" className="suggestion-chip" aria-label={`Remover ${uf}`} onClick={() => setUfs(ufs.filter((u) => u !== uf))}>{uf} ×</button>
            ))}
          </div>
        )}
      </div>

      <div className="perfil-linha">
        <label>
          Valor mínimo (opcional)
          <input name="valorMin" inputMode="decimal" defaultValue={mostrarValor(perfil?.valorMin)} placeholder="R$" />
        </label>
        <label>
          Valor máximo (opcional)
          <input name="valorMax" inputMode="decimal" defaultValue={mostrarValor(perfil?.valorMax)} placeholder="R$" />
        </label>
        <label>
          Avisar quando a nota for
          <select name="notaMinima" defaultValue={perfil?.notaMinima ?? 6}>
            <option value={4}>4 ou mais (mais avisos)</option>
            <option value={6}>6 ou mais</option>
            <option value={8}>8 ou mais (só as melhores)</option>
          </select>
        </label>
      </div>

      {erro && <p className="perfil-erro" role="alert">{erro}</p>}
      <div className="perfil-acoes">
        <button className="search-button" type="submit" disabled={salvando}>{salvando ? 'Salvando…' : perfil ? 'Salvar' : 'Criar perfil'}</button>
        {onCancelar && <button className="text-button" type="button" onClick={onCancelar}>Cancelar</button>}
      </div>
    </form>
  )
}
