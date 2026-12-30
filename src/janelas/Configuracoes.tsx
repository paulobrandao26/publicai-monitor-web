import { Janela } from '../components/Janela'
import type { StatusServidor } from '../services/api'
import { ESTADOS } from '../utils/estados'

interface Props {
  estado: string
  onEstado: (uf: string) => void
  animacoes: boolean
  onAnimacoes: (ligadas: boolean) => void
  status: StatusServidor | null
  onFechar: () => void
}

export function Configuracoes({ estado, onEstado, animacoes, onAnimacoes, status, onFechar }: Props) {
  const situacao = (ligado?: boolean) => (status ? (ligado ? 'Ligado' : 'Desligado') : 'Sem resposta ainda')
  return (
    <Janela titulo="Configurações" icone="ajuste" largura="32rem" onFechar={onFechar}>
      <div className="filtros">
        <label>Estado que já vem marcado na busca
          <select className="campo" value={estado} onChange={(e) => onEstado(e.target.value)}>
            {ESTADOS.map(([sigla, nome]) => <option key={sigla} value={sigla}>{nome}</option>)}
          </select>
        </label>
        <label className="marcar chave"><input type="checkbox" role="switch" checked={animacoes} onChange={(e) => onAnimacoes(e.target.checked)} />Animações</label>
        <fieldset>
          <legend>Servidor</legend>
          <dl className="ficha">
            <div><dt>Notas da IA</dt><dd>{situacao(status?.ia)}</dd></div>
            <div><dt>Banco de dados</dt><dd>{situacao(status?.banco)}</dd></div>
            <div><dt>Telegram</dt><dd>{situacao(status?.telegram)}</dd></div>
          </dl>
        </fieldset>
        <div className="botoes"><button className="botao is-principal" type="button" onClick={onFechar}>OK</button></div>
      </div>
    </Janela>
  )
}
