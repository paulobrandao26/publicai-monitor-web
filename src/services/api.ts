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
  municipio?: string
  uf?: string
  valor: number | null
  prazo: string | null
  link?: string | null
  /** null = a IA não conseguiu analisar. */
  nota: number | null
  justificativa: string
  palavrasChave: string[]
  /** Só vem nas oportunidades do alerta salvo: já foi mandada para a empresa? */
  avisada?: boolean
}

/** Endereço de uma licitação no PNCP. */
export interface Compra {
  cnpj: string
  ano: string
  sequencial: number
}

export interface RespostaEdital {
  encontrou: boolean
  resposta: string
  /** `pagina` é null em arquivo Word, que não tem página fixa. */
  fontes: { arquivo: string; pagina: number | null; texto: string }[]
  arquivos: { nome: string; situacao: 'lido' | 'escaneado' | 'formato_nao_suportado' | 'grande_demais' | 'falhou' }[]
}

export interface Filtros {
  palavras: string[]
  ufs: string[]
  valorMin: number | null
  soFederal: boolean
}

export interface StatusServidor {
  banco: boolean
  ia: boolean
  telegram: boolean
}

export interface DadosPerfil {
  nome: string
  descricao: string
  palavras: string[]
  ufs: string[]
  valorMin: number | null
  valorMax: number | null
  notaMinima: number
  soFederal: boolean
}

export interface Perfil extends DadosPerfil {
  id: string
  telegramConectado: boolean
  linkTelegram: string | null
}

export async function obterStatus(): Promise<StatusServidor> {
  return (await api.get<StatusServidor>('/')).data
}

export async function buscarLicitacoes(f: Filtros): Promise<Licitacao[]> {
  const r = await api.get<Licitacao[]>('/licitacoes/buscar', {
    params: { palavra: f.palavras.join(','), uf: f.ufs.join(','), valorMin: f.valorMin ?? undefined, soFederal: f.soFederal },
  })
  return Array.isArray(r.data) ? r.data : []
}

export async function perguntarAoEdital(c: Compra, pergunta: string): Promise<RespostaEdital> {
  return (await api.post<RespostaEdital>(`/editais/${c.cnpj}/${c.ano}/${c.sequencial}/perguntas`, { pergunta })).data
}

export async function buscarOportunidades(perfilId: string): Promise<Licitacao[]> {
  const r = await api.get<Licitacao[]>(`/perfis/${perfilId}/oportunidades`)
  return Array.isArray(r.data) ? r.data : []
}

export async function salvarPerfil(dados: DadosPerfil, id?: string): Promise<Perfil> {
  const r = id ? await api.put<Perfil>(`/perfis/${id}`, dados) : await api.post<Perfil>('/perfis', dados)
  return r.data
}

export async function obterPerfil(id: string): Promise<Perfil> {
  return (await api.get<Perfil>(`/perfis/${id}`)).data
}

export async function apagarPerfil(id: string): Promise<void> {
  await api.delete(`/perfis/${id}`)
}

export function naoEncontrado(erro: unknown) {
  return axios.isAxiosError(erro) && erro.response?.status === 404
}

/** Transforma o erro em uma frase que a pessoa entende. */
export function mensagemDeErro(erro: unknown) {
  if (axios.isAxiosError(erro)) {
    if (erro.code === 'ECONNABORTED') return 'O servidor demorou demais para responder. Tente de novo em instantes.'
    if (erro.response?.status === 429) return 'Muitos pedidos seguidos. Espere um minuto e tente de novo.'
    if (erro.response?.status === 503 && typeof erro.response.data?.message === 'string') return erro.response.data.message as string
    if (erro.response?.status === 400) return 'Algum campo não foi aceito. Confira os dados e tente de novo.'
  }
  return 'Não foi possível falar com o servidor. Confira sua internet e tente de novo.'
}
