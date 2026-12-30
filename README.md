# Licitalvo · site

Site onde a empresa busca licitações abertas, vê a nota que a IA deu para cada uma e cria um perfil para receber alertas diários no Telegram.

> A API fica em [publicai-monitor-api](https://github.com/paulobrandao26/publicai-monitor-api), com a explicação de como tudo funciona.

**Feito com:** React, TypeScript, Vite, Tailwind CSS e Motion.

## Rodar na sua máquina

```bash
npm install
cp .env.example .env   # aponta para a API local; sem ele, usa a API publicada
npm run dev
```

| Pasta ou arquivo | O que faz |
|---|---|
| `src/App.tsx` | Moldura moderna: menu, barra de situação e troca de telas |
| `src/janelas/` | Uma janela para cada tela: busca, licitações, alertas e configurações |
| `src/components/` | Peças do visual retrô: janela, diálogo, tabela e ícones em pixel |
| `src/utils/segmentos.ts` | Palavras-chave prontas de cada ramo |
| `src/services/api.ts` | Chamadas para a API |

O navegador guarda só o código do perfil. Não há login ainda.
