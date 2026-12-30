import { useState } from 'react'
import { Dialogo } from '../components/Dialogo'
import { Janela } from '../components/Janela'
import { Pixel } from '../components/Pixel'
import { apagarPerfil, mensagemDeErro, type Perfil } from '../services/api'
import { resumoDosFiltros } from '../utils/formato'

interface Props {
  perfil: Perfil | null
  erroPerfil: string
  onRecarregar: () => void
  onEditar: () => void
  onApagado: () => void
  onFechar: () => void
}

export function Alertas({ perfil, erroPerfil, onRecarregar, onEditar, onApagado, onFechar }: Props) {
  const [confirmando, setConfirmando] = useState(false)
  const [erro, setErro] = useState('')

  async function apagar() {
    if (!perfil) return
    setConfirmando(false)
    try {
      await apagarPerfil(perfil.id)
      onApagado()
    } catch (e) {
      setErro(mensagemDeErro(e))
    }
  }

  return (
    <Janela titulo="Alertas" icone="sino" largura="38rem" onFechar={onFechar}>
      {!perfil ? (
        <div className="mensagem">
          <Pixel nome={erroPerfil ? 'aviso' : 'sino'} tamanho={48} />
          <div>
            <p>{erroPerfil || 'Você ainda não tem um alerta. Faça uma busca e clique em Salvar Alerta.'}</p>
            <div className="botoes"><button className="b95" type="button" onClick={erroPerfil ? onRecarregar : onEditar}>{erroPerfil ? 'Tentar de novo' : 'Criar alerta'}</button></div>
          </div>
        </div>
      ) : (
        <>
          <dl className="ficha campo">
            <div><dt>Empresa</dt><dd>{perfil.nome}</dd></div>
            <div><dt>O que vende</dt><dd>{perfil.descricao}</dd></div>
            <div><dt>Palavras</dt><dd>{perfil.palavras.join(', ')}</dd></div>
            <div><dt>Filtros</dt><dd>{resumoDosFiltros(perfil)}</dd></div>
            <div><dt>Avisar com</dt><dd>nota {perfil.notaMinima} ou mais</dd></div>
            <div><dt>Telegram</dt><dd>{perfil.telegramConectado ? 'Ligado. Para parar, mande /parar para o robô.' : 'Desligado'}</dd></div>
          </dl>
          {erro && <p className="erro" role="alert"><Pixel nome="aviso" />{erro}</p>}
          <div className="botoes">
            {!perfil.telegramConectado && perfil.linkTelegram && <a className="b95 is-padrao" href={perfil.linkTelegram} target="_blank" rel="noreferrer">Ligar Telegram</a>}
            <button className="b95" type="button" onClick={onEditar}>Editar</button>
            <button className="b95" type="button" onClick={() => setConfirmando(true)}>Apagar</button>
          </div>
        </>
      )}
      {confirmando && (
        <Dialogo titulo="Apagar alerta" onFechar={() => setConfirmando(false)}>
          <div className="mensagem"><Pixel nome="aviso" tamanho={48} /><p>Apagar o alerta e parar os avisos?</p></div>
          <div className="botoes">
            <button className="b95" type="button" onClick={() => void apagar()}>Apagar</button>
            <button className="b95 is-padrao" type="button" onClick={() => setConfirmando(false)}>Cancelar</button>
          </div>
        </Dialogo>
      )}
    </Janela>
  )
}
