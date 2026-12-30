import type { Licitacao } from '../services/api'
import { estaAberta, lerData } from '../utils/licitacao'

interface Props {
  licitacao: Licitacao
  expandido: boolean
  onToggle: () => void
}

function formatarValor(valor: number | null) {
  if (!valor || valor <= 0) return 'Valor não informado'
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(valor)
}

function formatarData(data: Date) {
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).format(data)
}

function getNivel(nota: number) {
  if (nota >= 7) return { texto: 'Alta aderência', classe: 'alta' }
  if (nota >= 4) return { texto: 'Aderência média', classe: 'media' }
  return { texto: 'Baixa aderência', classe: 'baixa' }
}

export function LicitacaoCard({ licitacao: lic, expandido, onToggle }: Props) {
  const detalhesId = `analise-${lic.id.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const data = lerData(lic.prazo)
  const aberta = estaAberta(lic)
  const analisada = lic.nota !== null
  const nivel = getNivel(lic.nota ?? 0)

  let status = 'Prazo não informado'
  if (data) status = aberta ? `Aberta até ${formatarData(data)}` : `Encerrada em ${formatarData(data)}`

  return (
    <article className={`opportunity-card ${expandido ? 'is-expanded' : ''} ${aberta ? '' : 'is-closed'} ${analisada ? '' : 'sem-nota'}`}>
      <div className="opportunity-main">
        <div className="opportunity-meta">
          <span className={`status-pill ${aberta ? 'is-open' : ''}`}>{status}</span>
          <span className="org-name">{lic.orgao || 'Órgão público'}{lic.municipio && ` · ${lic.municipio}/${lic.uf}`}</span>
        </div>
        <h3>{lic.objeto || 'Objeto não informado'}</h3>
        <p className="opportunity-value">{formatarValor(lic.valor)}</p>
        {lic.link && <p className="opportunity-link"><a href={lic.link} target="_blank" rel="noreferrer">Abrir no portal do governo ↗</a></p>}

        {analisada ? (
          <>
            <button className="analysis-toggle" type="button" aria-expanded={expandido} aria-controls={detalhesId} onClick={onToggle}>
              {expandido ? 'Ocultar análise' : 'Ver análise da IA'}
              <span aria-hidden="true" className={expandido ? 'chevron is-open' : 'chevron'}>⌄</span>
            </button>
            {expandido && (
              <div className="analysis-details" id={detalhesId}>
                <p className="analysis-copy">{lic.justificativa}</p>
                {lic.palavrasChave?.length > 0 && (
                  <ul className="keyword-list" aria-label="Palavras-chave">
                    {lic.palavrasChave.map((palavra) => <li key={palavra}>{palavra}</li>)}
                  </ul>
                )}
              </div>
            )}
          </>
        ) : (
          <p className="analysis-missing">Análise da IA indisponível para este item.</p>
        )}
      </div>

      {analisada && (
        <div className={`relevance relevance--${nivel.classe}`} aria-label={`Nota ${lic.nota} de 10, ${nivel.texto}`}>
          <span className="relevance-score">{lic.nota}<small>/10</small></span>
          <span className="relevance-level">{nivel.texto}</span>
        </div>
      )}
    </article>
  )
}
