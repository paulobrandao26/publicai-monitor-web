// O navegador pode bloquear o armazenamento (aba anônima, por exemplo): aí o app segue sem lembrar.
export function ler(chave: string): string | null {
  try { return localStorage.getItem(chave) } catch { return null }
}
export function gravar(chave: string, valor: string | null) {
  try {
    if (valor === null) localStorage.removeItem(chave)
    else localStorage.setItem(chave, valor)
  } catch { /* segue sem lembrar */ }
}
export const CHAVE_PERFIL = 'perfil-empresa-id'
export const CHAVE_ESTADO = 'estado-padrao'
export const CHAVE_ANIMACOES = 'animacoes'
