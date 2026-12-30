import { useCallback, useEffect, useState } from 'react'
import { Carga } from '../components/Carga'
import { Janela } from '../components/Janela'
import { Pixel } from '../components/Pixel'
import { Tabela } from '../components/Tabela'
import { buscarOportunidades, mensagemDeErro, type Licitacao, type Perfil } from '../services/api'

export function Oportunidades({ perfil, onCriar, onFechar }: { perfil: Perfil | null; onCriar: () => void; onFechar: () => void }) {
  const [licitacoes, setLicitacoes] = useState<Licitacao[] | null>(null)
  const [erro, setErro] = useState('')
  const id = perfil?.id

  const carregar = useCallback(async () => {
    if (!id) return
    setErro('')
    setLicitacoes(null)
    try {
      setLicitacoes(await buscarOportunidades(id))
    } catch (e) {
      setErro(mensagemDeErro(e))
    }
  }, [id])

  useEffect(() => {
    const timer = setTimeout(() => void carregar(), 0)
    return () => clearTimeout(timer)
  }, [carregar])

  return (
    <Janela titulo={perfil ? `Licitações para ${perfil.nome}` : 'Licitações da minha empresa'} icone="pasta" onFechar={onFechar}
      rodape={<span>{licitacoes ? `${licitacoes.length} abertas que combinam com o alerta` : 'Pronto'}</span>}>
      <div className="painel-resultado">
        {!perfil ? (
          <div className="campo aguardando"><Pixel nome="pasta" tamanho={48} /><p>Salve um alerta e as licitações da sua empresa aparecem aqui.</p><button className="b95" type="button" onClick={onCriar}>Criar alerta</button></div>
        ) : erro ? (
          <div className="campo aguardando"><Pixel nome="aviso" tamanho={48} /><p>{erro}</p><button className="b95" type="button" onClick={() => void carregar()}>Tentar de novo</button></div>
        ) : !licitacoes ? (
          <div className="campo aguardando"><Carga texto="Separando o que combina com a empresa…" /></div>
        ) : licitacoes.length === 0 ? (
          <div className="campo aguardando"><Pixel nome="pasta" tamanho={48} /><p>Nada aberto agora com os filtros do seu alerta.</p></div>
        ) : <Tabela licitacoes={licitacoes} />}
      </div>
    </Janela>
  )
}
