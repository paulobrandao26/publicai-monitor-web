# Licitalvo · site

Site onde a empresa busca licitações abertas, vê a nota que a IA deu para cada uma e cria um perfil para receber alertas diários no Telegram.

> A API fica em [publicai-monitor-api](https://github.com/paulobrandao26/publicai-monitor-api), com a explicação de como tudo funciona.

**Feito com:** React, TypeScript e Vite.

## Rodar na sua máquina

```bash
npm install
cp .env.example .env   # aponta para a API local; sem ele, usa a API publicada
npm run dev
```

| Arquivo | O que faz |
|---|---|
| `src/App.tsx` | As duas telas e a barra de baixo |
| `src/components/Buscar.tsx` | Tela inicial: barra de busca, e cada resposta abre em uma janela |
| `src/components/Empresa.tsx` | Cadastro da empresa em 4 blocos e conexão com o Telegram |
| `src/components/Alvo.tsx` | A nota da IA desenhada como um alvo |
| `src/services/api.ts` | Chamadas para a API |

O navegador guarda só o código do perfil. Não há login ainda.
