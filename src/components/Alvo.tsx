const CENTRO = 32
const RAIO = 26
const ANGULO = -Math.PI / 4

/** A nota vira um tiro no alvo: 10 acerta o centro, 0 fica na borda. */
export function Alvo({ nota }: { nota: number }) {
  const distancia = ((10 - nota) / 10) * RAIO
  const forca = nota >= 7 ? 'alta' : nota >= 4 ? 'media' : 'baixa'
  return (
    <div className={`alvo alvo--${forca}`} role="img" aria-label={`Nota ${nota} de 10`}>
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <circle className="alvo-disco" cx={CENTRO} cy={CENTRO} r={31} />
        <circle className="alvo-claro" cx={CENTRO} cy={CENTRO} r={23} />
        <circle className="alvo-disco" cx={CENTRO} cy={CENTRO} r={15} />
        <circle className="alvo-claro" cx={CENTRO} cy={CENTRO} r={7} />
        <path className="alvo-brilho" d="M7 26a25 21 0 0 1 50 0c-15-8-35-8-50 0z" />
        <circle className="alvo-tiro" cx={CENTRO + Math.cos(ANGULO) * distancia} cy={CENTRO + Math.sin(ANGULO) * distancia} r={5.5} />
      </svg>
      <strong aria-hidden="true">{nota}</strong>
    </div>
  )
}
