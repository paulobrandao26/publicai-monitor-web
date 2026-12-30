/** Junta as palavras digitadas (separadas por vírgula) às que já existem, sem repetir. */
export function separarPalavras(texto: string, atuais: string[]): string[] {
  const lista = [...atuais]
  for (const parte of texto.split(/[,;\n]/)) {
    const palavra = parte.trim()
    if (palavra && !lista.some((p) => p.toLowerCase() === palavra.toLowerCase())) lista.push(palavra)
  }
  return lista
}
