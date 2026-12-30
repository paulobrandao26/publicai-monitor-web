import { separarPalavras } from '../utils/palavras'

interface Props {
  palavras: string[]
  digitando: string
  maximo: number
  onPalavras: (p: string[]) => void
  onDigitando: (t: string) => void
}

export function CampoPalavras({ palavras, digitando, maximo, onPalavras, onDigitando }: Props) {
  function adicionar(texto: string) {
    onPalavras(separarPalavras(texto, palavras))
    onDigitando('')
  }

  return (
    <>
      <label>Palavras que aparecem no que você vende
        <input
          value={digitando}
          placeholder="Ex.: notebook, microfone, guitarra"
          enterKeyHint="enter"
          onChange={(e) => (/[,;\n]/.test(e.target.value) ? adicionar(e.target.value) : onDigitando(e.target.value))}
          onPaste={(e) => {
            const colado = e.clipboardData.getData('text')
            if (!/[,;\n]/.test(colado)) return
            e.preventDefault()
            adicionar(`${digitando}${colado}`)
          }}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || !digitando.trim() || e.nativeEvent.isComposing) return
            e.preventDefault()
            adicionar(digitando)
          }}
        />
        <small>Aperte Enter ou vírgula para adicionar. Basta a licitação ter uma delas.</small>
      </label>
      {palavras.length > 0 && (
        <ul className="palavras">
          {palavras.map((p) => (
            <li key={p}><button type="button" aria-label={`Remover ${p}`} onClick={() => onPalavras(palavras.filter((x) => x !== p))}>{p}<span aria-hidden="true">×</span></button></li>
          ))}
        </ul>
      )}
      <p className="ajuda">{palavras.length} de {maximo}</p>
    </>
  )
}
