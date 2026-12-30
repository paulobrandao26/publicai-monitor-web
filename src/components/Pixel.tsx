// Ícones desenhados ponto a ponto em uma grade de 16x16, como nos programas antigos.
const CORES: Record<string, string> = { k: '#000', w: '#fff', b: '#000080', c: '#1084d0', g: '#008000', l: '#00c000', y: '#ffd800', r: '#c00000', s: '#808080', t: '#dfdfdf' }

const DESENHOS = {
  lupa: ['................', '....kkkk........', '..kkttttkk......', '..kttwwttk......', '.kttwttttck.....', '.ktwtttttck.....', '.kttttttcck.....', '.ktttttcctk.....', '..ktccccck......', '..kkccctkkk.....', '....kkkkkyyk....', '.........kyyk...', '..........kyyk..', '...........kyyk.', '............kk..', '................'],
  certo: ['.....gggggg.....', '...ggllllllgg...', '..gllllllllllg..', '.gllllllllllllg.', '.gllllllllllwwg.', 'glllllllllllwwlg', 'gllllllllllwwllg', 'glwwllllllwwlllg', 'glwwwllllwwllllg', 'gllwwwllwwlllllg', 'glllwwwwwllllllg', '.glllllwwwllllg.', '.glllllwlllllg..', '..gllllllllllg..', '...ggllllllgg...', '.....gggggg.....'],
  aviso: ['.......kk.......', '......kyyk......', '......kyyk......', '.....kyyyyk.....', '.....kykkyk.....', '....kyykkyyk....', '....kyykkyyk....', '...kyyykkyyyk...', '...kyyykkyyyk...', '..kyyyykkyyyyk..', '..kyyyyyyyyyyk..', '.kyyyyykkyyyyyk.', '.kyyyyykkyyyyyk.', 'kyyyyyyyyyyyyyyk', 'kkkkkkkkkkkkkkkk', '................'],
  sino: ['.......kk.......', '......kyyk......', '....kkyyyykk....', '...kyywyyyyyk...', '..kyywyyyyyyyk..', '..kyywyyyyyyyk..', '..kyywyyyyyyyk..', '..kyywyyyyyyyk..', '..kyyyyyyyyyyk..', '.kyyyyyyyyyyyyk.', 'kyyyyyyyyyyyyyyk', 'kkkkkkkkkkkkkkkk', '......kyyk......', '......kyyk......', '.......kk.......', '................'],
  pasta: ['................', '..kkkkk.........', '.kyyyyyk........', '.kyyyyyykkkkkk..', '.kwwwwwwwwwwwyk.', '.kwyyyyyyyyyyyk.', '.kwyyyyyyyyyyyk.', '.kwyyyyyyyyyyyk.', '.kwyyyyyyyyyyyk.', '.kwyyyyyyyyyyyk.', '.kwyyyyyyyyyyyk.', '.kwyyyyyyyyyyyk.', '.kyyyyyyyyyyyyk.', '..kkkkkkkkkkkk..', '................', '................'],
  ajuste: ['................', '.kkkkkkkkkkkkkk.', '.kttttttttttttk.', '.ktkkkkkkkkkktk.', '.ktkccccccccktk.', '.ktkcwwcccccktk.', '.ktkcccccwwcktk.', '.ktkccccccccktk.', '.ktkllllllllktk.', '.ktkllllllllktk.', '.ktkkkkkkkkkktk.', '.ktttttttttgtsk.', '.kkkkkkkkkkkkkk.', '.....kssssk.....', '...kkkkkkkkkk...', '................'],
}

export type NomePixel = keyof typeof DESENHOS

export function Pixel({ nome, tamanho = 16 }: { nome: NomePixel; tamanho?: number }) {
  return (
    <svg className="shrink-0" width={tamanho} height={tamanho} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      {DESENHOS[nome].flatMap((linha, y) =>
        [...linha].map((cor, x) => (CORES[cor] ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={CORES[cor]} /> : null)))}
    </svg>
  )
}
