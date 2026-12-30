import { useState } from 'react'
import { Dialogo } from '../components/Dialogo'
import { Janela } from '../components/Janela'
import { Icone } from '../components/Icone'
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
          <Icone nome={erroPerfil ? 'aviso' : 'sino'} grande />
          <div>
            <p>{erroPerfil || 'Você ainda não tem um alerta. Faça uma busca e clique em Salvar alerta.'}</p>
            <div className="botoes"><button className="botao" type="button" onClick={erroPerfil ? onRecarregar : onEditar}>{erroPerfil ? 'Tentar de novo' : 'Criar alerta'}</button></div>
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
          {erro && <p className="erro" role="alert"><Icone nome="aviso" />{erro}</p>}
          <div className="botoes">
            {!perfil.telegramConectado && perfil.linkTelegram && <a className="botao is-principal" href={perfil.linkTelegram} target="_blank" rel="noreferrer">Ligar Telegram</a>}
            <button className="botao" type="button" onClick={onEditar}>Editar</button>
            <button className="botao" type="button" onClick={() => setConfirmando(true)}>Apagar</button>
          </div>
        </>
      )}
      {confirmando && (
        <Dialogo titulo="Apagar alerta" onFechar={() => setConfirmando(false)}>
          <div className="mensagem"><Icone nome="aviso" grande /><p>Apagar o alerta e parar os avisos?</p></div>
          <div className="botoes">
            <button className="botao" type="button" onClick={() => void apagar()}>Apagar</button>
            <button className="botao is-principal" type="button" onClick={() => setConfirmando(false)}>Cancelar</button>
          </div>
        </Dialogo>
      )}
    </Janela>
  )
}
