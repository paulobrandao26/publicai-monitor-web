import type { FormEvent } from 'react'

interface Props {
  palavra: string
  loading: boolean
  onChange: (valor: string) => void
  onBuscar: (termo?: string) => void | Promise<void>
}

const sugestoes = ['Computadores', 'Software', 'Suporte técnico', 'Rede']

export function SearchBar({ palavra, loading, onChange, onBuscar }: Props) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void onBuscar()
  }

  return (
    <div className="search-content">
      <form className="search-form" onSubmit={handleSubmit} role="search">
        <label className="sr-only" htmlFor="termo-busca">O que sua empresa oferece?</label>
        <svg className="search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <input
          id="termo-busca"
          className="search-input"
          type="search"
          placeholder="Ex.: computadores, software"
          value={palavra}
          onChange={(event) => onChange(event.target.value)}
          autoComplete="off"
          enterKeyHint="search"
        />
        <button className="search-button" type="submit" disabled={loading || !palavra.trim()}>
          {loading ? <><span className="button-spinner" aria-hidden="true" /> Buscando</> : 'Buscar'}
        </button>
      </form>
      <div className="suggestions">
        <span className="suggestions-label">Tente:</span>
        {sugestoes.map((sugestao) => (
          <button className="suggestion-chip" key={sugestao} type="button" onClick={() => void onBuscar(sugestao)} disabled={loading}>
            {sugestao}
          </button>
        ))}
      </div>
    </div>
  )
}
