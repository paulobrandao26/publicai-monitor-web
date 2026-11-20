import type { Licitacao } from '../services/api'

export function lerData(prazo: string) {
  if (!prazo) return null
  const data = new Date(prazo)
  return Number.isNaN(data.getTime()) ? null : data
}

export function estaAberta(lic: Licitacao) {
  const data = lerData(lic.prazo)
  return !data || data.getTime() > Date.now()
}

export function temAnalise(lic: Licitacao) {
  return !/^(Erro|Não foi possível)/i.test(lic.justificativa ?? '')
}
