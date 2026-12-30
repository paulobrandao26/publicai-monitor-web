/** Céu com faixas de luz. É só decoração, por isso fica escondido dos leitores de tela. */
export function Fundo() {
  return (
    <div className="fundo" aria-hidden="true">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="faixa-a" x2="1"><stop stopColor="#9fe3ff" stopOpacity="0" /><stop offset=".5" stopColor="#d8f6ff" stopOpacity=".75" /><stop offset="1" stopColor="#7fd6ff" stopOpacity="0" /></linearGradient>
          <linearGradient id="faixa-b" x2="1"><stop stopColor="#b6f08a" stopOpacity="0" /><stop offset=".45" stopColor="#a8ea6e" stopOpacity=".7" /><stop offset="1" stopColor="#5bc4a0" stopOpacity="0" /></linearGradient>
        </defs>
        <path className="faixa" fill="url(#faixa-a)" d="M-100 690C240 520 520 820 860 660S1330 520 1560 610V700C1300 640 1120 740 880 760S260 660-100 800Z" />
        <path className="faixa faixa--2" fill="url(#faixa-b)" d="M-100 800C200 700 560 900 900 770S1360 690 1560 740V800C1330 780 1160 850 920 860S240 800-100 890Z" />
      </svg>
      <i /><i /><i />
    </div>
  )
}
