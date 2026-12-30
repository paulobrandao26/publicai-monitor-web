import type { Licitacao } from '../services/api'
import { lerData } from '../utils/licitacao'
import { Alvo } from './Alvo'

function formatarValor(valor: number | null) {
  if (!valor || valor <= 0) return 'Valor não informado'
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
}

function formatarPrazo(prazo: string | null) {
  const data = lerData(prazo)
  if (!data) return 'Prazo não informado'
  const dias = Math.ceil((data.getTime() - Date.now()) / 86_400_000)
  if (dias <= 0) return 'Encerrada'
  if (dias <= 1) return 'Termina em menos de 1 dia'
  return `Até ${data.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}, faltam ${dias} dias`
}

export function LicitacaoItem({ licitacao: lic }: { licitacao: Licitacao }) {
  return (
    <li className="item">
      {lic.nota !== null ? <Alvo nota={lic.nota} /> : <p className="sem-nota">Sem nota</p>}
      <div className="item-corpo">
        <h3>{lic.objeto || 'Objeto não informado'}</h3>
        <p className="item-orgao">{lic.orgao || 'Órgão público'}{lic.municipio && `, ${lic.municipio}/${lic.uf}`}</p>
        <p className="item-dados"><strong>{formatarValor(lic.valor)}</strong> <span>{formatarPrazo(lic.prazo)}</span></p>
        {lic.nota !== null && lic.justificativa && (
          <details>
            <summary>Por que essa nota?</summary>
            <p>{lic.justificativa}</p>
          </details>
        )}
        {lic.link && <a className="item-link" href={lic.link} target="_blank" rel="noreferrer">Abrir no portal do governo</a>}
      </div>
    </li>
  )
}
