import { Bell, Check, FileSearch, FolderOpen, Search, SlidersHorizontal, TriangleAlert } from 'lucide-react'

const ICONES = { lupa: Search, certo: Check, aviso: TriangleAlert, sino: Bell, pasta: FolderOpen, ajuste: SlidersHorizontal, edital: FileSearch }
export type NomeIcone = keyof typeof ICONES

/** Ícone em um botão colorido e macio. A cor de cada um vem do CSS. */
export function Icone({ nome, grande = false }: { nome: NomeIcone; grande?: boolean }) {
  const Desenho = ICONES[nome]
  return <span className={`icone icone--${nome} ${grande ? 'is-grande' : ''}`} aria-hidden="true"><Desenho /></span>
}
