import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, FileText, Send } from 'lucide-react'
import { motion } from 'motion/react'
import { mensagemDeErro, naoEncontrado, perguntarAoEdital, type Licitacao, type RespostaEdital } from '../services/api'
import { reais } from '../utils/formato'
import { lerCompra, lerData } from '../utils/licitacao'
import { Carga } from './Carga'
import { Icone } from './Icone'
import { Nota } from './Nota'

const SUGESTOES = ['Quais documentos preciso para participar?', 'Qual é o prazo de entrega?', 'Como e quando é o pagamento?', 'Quais são as multas?']

interface Troca {
  id: number
  pergunta: string
  resposta?: RespostaEdital
  erro?: string
}

/** Só a licitação escolhida na tela, com um espaço para perguntar sobre o edital dela. */
export function Pergunte({ licitacao, onVoltar }: { licitacao: Licitacao; onVoltar: () => void }) {
  const [texto, setTexto] = useState('')
  const [trocas, setTrocas] = useState<Troca[]>([])
  const voltar = useRef<HTMLButtonElement>(null)
  const ultima = useRef<HTMLLIElement>(null)
  const esperando = trocas.some((t) => !t.resposta && !t.erro)
  const prazo = lerData(licitacao.prazo)

  // A lista sumiu: leva o foco e a tela para o começo desta visão.
  useEffect(() => {
    voltar.current?.focus({ preventScroll: true })
    voltar.current?.scrollIntoView({ block: 'center' })
  }, [])
  useEffect(() => {
    if (trocas.length) ultima.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [trocas])

  async function perguntar(pergunta: string) {
    const compra = lerCompra(licitacao.id)
    if (esperando || !compra || pergunta.length < 3) return
    const id = trocas.length
    const concluir = (fim: Partial<Troca>) => setTrocas((lista) => lista.map((t) => (t.id === id ? { ...t, ...fim } : t)))
    setTrocas((lista) => [...lista, { id, pergunta }])
    setTexto('')
    try {
      concluir({ resposta: await perguntarAoEdital(compra, pergunta) })
    } catch (e) {
      concluir({ erro: naoEncontrado(e) ? 'Esta licitação não tem arquivos no portal para eu ler.' : mensagemDeErro(e) })
    }
  }

  function enviar(e: FormEvent) {
    e.preventDefault()
    void perguntar(texto.trim())
  }

  return (
    <div className="foco">
      <aside className="foco-resumo">
        <button ref={voltar} type="button" className="botao" onClick={onVoltar}><ArrowLeft />Voltar à lista</button>
        <div className="foco-nota"><Nota nota={licitacao.nota} /><p>{licitacao.justificativa}</p></div>
        <p className="foco-objeto">{licitacao.objeto}</p>
        <dl className="ficha">
          <div><dt>Órgão</dt><dd>{licitacao.orgao}</dd></div>
          {licitacao.municipio && <div><dt>Cidade</dt><dd>{licitacao.municipio}/{licitacao.uf}</dd></div>}
          <div><dt>Valor</dt><dd>{reais(licitacao.valor)}</dd></div>
          {prazo && <div><dt>Propostas até</dt><dd>{prazo.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' })}</dd></div>}
        </dl>
        {licitacao.link && <a className="botao" href={licitacao.link} target="_blank" rel="noreferrer">Abrir no portal do governo</a>}
      </aside>

      <section className="conversa" aria-label="Pergunte sobre este edital">
        <div className="conversa-lista" tabIndex={0} aria-live="polite">
          {trocas.length === 0 ? (
            <div className="conversa-inicio">
              <Icone nome="edital" grande />
              <h2>Pergunte sobre este edital</h2>
              <p>A IA procura no texto do edital e responde mostrando de onde tirou. Comece por uma destas ou escreva a sua.</p>
              <div className="sugestoes">
                {SUGESTOES.map((s) => <button key={s} type="button" className="botao" onClick={() => void perguntar(s)}>{s}</button>)}
              </div>
            </div>
          ) : (
            <ol>
              {trocas.map((t, i) => (
                <motion.li key={t.id} ref={i === trocas.length - 1 ? ultima : undefined} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
                  <p className="balao-pergunta">{t.pergunta}</p>
                  <div className="balao-resposta">
                    {t.erro ? <p className="erro">{t.erro}</p>
                      : t.resposta ? <Resposta resposta={t.resposta} />
                      : <Carga texto="Lendo o edital…" demora="Edital grande demora mais. Pode levar até 1 minuto." />}
                  </div>
                </motion.li>
              ))}
            </ol>
          )}
        </div>
        <form className="conversa-campo" onSubmit={enviar}>
          <input className="campo" aria-label="Sua pergunta sobre o edital" placeholder="Ex.: precisa de atestado técnico?" value={texto} maxLength={300} onChange={(e) => setTexto(e.target.value)} />
          <button className="botao is-principal" type="submit" aria-label="Perguntar" disabled={esperando || texto.trim().length < 3}><Send /></button>
        </form>
        <p className="conversa-aviso">A IA pode errar. Confira no edital antes de mandar a proposta.</p>
      </section>
    </div>
  )
}

function Resposta({ resposta }: { resposta: RespostaEdital }) {
  const naoLidos = resposta.arquivos.filter((a) => a.situacao !== 'lido')
  return (
    <>
      <p className="resposta-texto">{resposta.resposta}</p>
      {resposta.fontes.length > 0 && (
        <div className="fontes">
          <b>De onde tirei</b>
          {resposta.fontes.map((f, i) => (
            <details key={i}>
              <summary><FileText />{f.pagina ? `Página ${f.pagina}` : 'Trecho do edital'}<span>{f.arquivo}</span></summary>
              <p>{f.texto}</p>
            </details>
          ))}
        </div>
      )}
      {naoLidos.length > 0 && <p className="nao-lidos">Não consegui ler: {naoLidos.map((a) => a.nome).join(', ')}.</p>}
    </>
  )
}
