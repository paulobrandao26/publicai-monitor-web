import type { Compra, Licitacao } from '../services/api'

/** O código do PNCP ("cnpj-1-sequencial/ano") diz onde estão os arquivos da licitação. */
export function lerCompra(id: string): Compra | null {
  const partes = /^(\d{14})-\d+-(\d+)\/(\d{4})$/.exec(id)
  return partes && { cnpj: partes[1], sequencial: Number(partes[2]), ano: partes[3] }
}

export function lerData(prazo: string | null) {
  if (!prazo) return null
  const data = new Date(prazo)
  return Number.isNaN(data.getTime()) ? null : data
}

export function estaAberta(lic: Licitacao) {
  const data = lerData(lic.prazo)
  return !data || data.getTime() > Date.now()
}
