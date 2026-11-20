import axios from 'axios'

// Sem VITE_API_URL, usa a API publicada no Render.
const API_URL = import.meta.env.VITE_API_URL || 'https://publicai-monitor-api.onrender.com'

const api = axios.create({
  baseURL: API_URL,
  // O plano grátis do Render "dorme" e leva ~1 min para acordar; 40s cortava a busca no meio.
  timeout: 120_000,
})

export interface Licitacao {
  id: string
  objeto: string
  orgao: string
  valor: number
  prazo: string
  nota: number
  justificativa: string
  palavrasChave: string[]
}

export async function resumirLicitacao(descricao: string): Promise<string> {
  const response = await api.post<{ resumo: string }>('/licitacoes/resumir', { descricao })
  return response.data.resumo
}

export async function buscarLicitacoes(palavra: string): Promise<Licitacao[]> {
  const response = await api.get<Licitacao[]>('/licitacoes/buscar', { params: { palavra } })
  return Array.isArray(response.data) ? response.data : []
}

export function isTimeout(erro: unknown) {
  return axios.isAxiosError(erro) && erro.code === 'ECONNABORTED'
}
