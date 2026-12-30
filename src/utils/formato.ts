import type { DadosPerfil } from '../services/api'

export const reais = (v: number | null) =>
  v && v > 0 ? v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }) : 'Não informado'

/** "80.000,00" ou "80000" viram 80000. Devolve NaN se não for um número. */
export function lerValor(texto: string): number | null {
  const limpo = texto.replace(/[^\d,]/g, '').replace(',', '.')
  return limpo ? Number(limpo) : null
}

export function separarPalavras(texto: string): string[] {
  const vistas = new Map<string, string>()
  for (const parte of texto.split(/[,;\n]/)) {
    const palavra = parte.trim()
    if (palavra) vistas.set(palavra.toLowerCase(), palavra)
  }
  return [...vistas.values()]
}

export function resumoDosFiltros(p: DadosPerfil) {
  const partes = [p.ufs.join(', ')]
  if (p.valorMin !== null) partes.push(`a partir de ${reais(p.valorMin)}`)
  if (p.soFederal) partes.push('só órgãos federais')
  return partes.join(', ')
}
