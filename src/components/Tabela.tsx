import { useState } from 'react'
import { MessageCircleQuestion } from 'lucide-react'
import { motion } from 'motion/react'
import type { Licitacao } from '../services/api'
import { reais } from '../utils/formato'
import { lerCompra, lerData } from '../utils/licitacao'
import { Nota } from './Nota'

function prazo(lic: Licitacao) {
  const data = lerData(lic.prazo)
  return data ? data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : '—'
}

export function Tabela({ licitacoes, onPerguntar }: { licitacoes: Licitacao[]; onPerguntar: (l: Licitacao) => void }) {
  const [escolhida, setEscolhida] = useState(licitacoes[0]?.id)
  const atual = licitacoes.find((l) => l.id === escolhida) ?? licitacoes[0]
  const mostraAviso = licitacoes.some((l) => l.avisada !== undefined)

  return (
    <div className="resultado">
      <div className="grade-rolagem" tabIndex={0} aria-label="Licitações encontradas">
        <table className="grade">
          <thead>
            <tr><th>Nota</th><th>Órgão público</th><th>Objeto</th><th>Valor estimado</th><th>Prazo</th>{mostraAviso && <th>Avisado</th>}</tr>
          </thead>
          <tbody>
            {licitacoes.map((l, i) => (
              <motion.tr key={l.id} data-escolhida={l.id === atual?.id || undefined} onClick={() => setEscolhida(l.id)}
                initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 10) * 0.045, duration: 0.22 }}>
                <td data-nome="Nota"><Nota nota={l.nota} /></td>
                <td data-nome="Órgão">{l.orgao}{l.municipio && <small>{l.municipio}/{l.uf}</small>}</td>
                <td data-nome="Objeto">
                  <button type="button" aria-pressed={l.id === atual?.id} onClick={() => setEscolhida(l.id)}>{l.objeto}</button>
                </td>
                <td data-nome="Valor">{reais(l.valor)}</td>
                <td data-nome="Prazo">{prazo(l)}</td>
                {mostraAviso && <td data-nome="Avisado"><span className={l.avisada ? 'selo is-sim' : 'selo'}>{l.avisada ? 'Sim' : 'Não'}</span></td>}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
      {atual && (
        <div className="detalhe" aria-live="polite">
          <p className="detalhe-codigo">Código {atual.id}</p>
          <p className="detalhe-objeto">{atual.objeto}</p>
          <p>{atual.nota === null ? 'A IA não conseguiu dar nota para esta.' : <><b>Nota {atual.nota} de 10.</b> {atual.justificativa}</>}</p>
          <div className="detalhe-botoes">
            {lerCompra(atual.id) && <button type="button" className="botao is-principal" onClick={() => onPerguntar(atual)}><MessageCircleQuestion />Perguntar sobre este edital</button>}
            {atual.link && <a className="botao" href={atual.link} target="_blank" rel="noreferrer">Abrir no portal do governo</a>}
          </div>
        </div>
      )}
    </div>
  )
}
