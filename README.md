<p align="center">
  <img src="assets/logo-tile.png" width="96" alt="Logo do Xadrez IA" />
</p>

<h1 align="center">Xadrez IA</h1>

<p align="center">
  <b>Um treinador de xadrez no bolso: Stockfish no próprio celular + um coach de IA que explica cada lance em português.</b>
</p>

<p align="center">
  <img alt="Expo SDK 58" src="https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white" />
  <img alt="React Native" src="https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white" />
  <img alt="Testes" src="https://img.shields.io/badge/testes-395%20passando-2ea44f?logo=jest&logoColor=white" />
  <img alt="Stockfish" src="https://img.shields.io/badge/motor-Stockfish-5a8f3e" />
  <img alt="Gemini e Claude" src="https://img.shields.io/badge/IA-Gemini%20%7C%20Claude-8E75FF" />
</p>

---

## Por que este projeto existe

A maioria dos apps de xadrez diz **qual** lance é melhor, mas não **por quê**. O Xadrez IA junta as duas coisas:

- o **Stockfish** roda dentro do celular e decide o que é bom ou ruim;
- um **modelo de linguagem** recebe só os fatos verificados pelo motor e explica em linguagem simples.

Como a IA não "joga xadrez" sozinha, ela não inventa variantes: o motor dá os fatos e o modelo só redige a explicação.

## Funcionalidades

| | |
|---|---|
| **Jogar contra o computador** | 8 níveis (≈400 a ≈2600), relógio com acréscimo, barra de avaliação, dicas, aviso de peças ameaçadas e navegação pelos lances. |
| **Bot adaptativo** | Um rating contínuo que sobe quando você vence e desce quando perde. A força do motor é interpolada entre os níveis até achar o seu ponto. |
| **Coach de IA** | "Por quê?" explica o melhor lance, "Ameaças?" mostra o que o adversário quer fazer, e o **resumo pós-partida** aponta o momento decisivo e 3 lições práticas. |
| **Curso completo** | 6 módulos (fundamentos, táticas, estratégia, aberturas, finais e prática) com demonstrações animadas, quizzes e prova final. |
| **Treino** | 174 puzzles gerados e verificados pelo motor, com **repetição espaçada**, treino de finais e de repertório de aberturas. |
| **Análise de partidas** | Importa PGN ou partidas do Chess.com e classifica cada lance (melhor, imprecisão, erro, erro grave) com precisão no estilo Lichess. |
| **Meus erros** | Detecta padrões nos seus erros (peça solta, garfo, mate sofrido) e transforma em treino. |
| **Hábito** | Meta diária, sequência de dias, temas do tabuleiro, vibração e backup/restauração dos dados. |

## Destaques técnicos

- **Motor de xadrez no aparelho, sem servidor.** O Stockfish (WebAssembly) roda numa WebView invisível e conversa com o app pelo protocolo **UCI**, com fila de buscas e descarte de respostas antigas ([`src/engine/`](src/engine)).
- **IA com respostas verificáveis.** O app manda ao modelo um JSON com os fatos (posição, lances, avaliações), validado de forma estrita antes do envio ([`apps/mobile/src/coach/core/validate.ts`](apps/mobile/src/coach/core/validate.ts)). O prompt proíbe inventar lances fora dos dados.
- **Coach no aparelho.** O Gemini é chamado direto do celular, com a chave guardada só nele.
- **Análise no estilo Lichess.** Converte centipeões em probabilidade de vitória, classifica cada lance pela chance perdida e calcula a precisão ([`src/analysis/analyze.ts`](src/analysis/analyze.ts)).
- **Conteúdo testado como código.** Cada posição das lições, cada puzzle e cada final é conferido nos testes: lances legais, mates verdadeiros e, quando marcado, o melhor lance do Stockfish.
- **Entrega contínua.** O app recebe atualizações over-the-air pelo **EAS Update**, publicadas automaticamente por um workflow a cada push ([`.eas/workflows/`](.eas/workflows)).
- **Identidade visual própria.** Peças, ícones, logo e splash gerados por scripts em [`design/brand/`](design/brand), sem emojis na interface.

## Arquitetura

```mermaid
flowchart LR
  subgraph Celular
    UI[Telas<br/>Expo Router] --> Game[Regras<br/>chess.js]
    UI --> Engine[Stockfish WASM<br/>WebView + UCI]
    UI --> Store[(AsyncStorage<br/>progresso, partidas)]
    Engine -- fatos verificados --> Coach[Cliente do coach]
  end
  Coach -- padrão --> Site[Site Next.js na Vercel<br/>login + /api/coach]
  Coach -- chave própria --> Gemini[Gemini API]
  Site --> Gemini
  Site --> Neon[(Neon Postgres<br/>usuários e sincronização)]
```

```
apps/mobile/src/
├── app/          rotas (Expo Router): cada arquivo é uma tela
├── screens/      telas: jogo, puzzles, curso, análise, ajustes
├── engine/       Stockfish, UCI, níveis e bot adaptativo
├── coach/        fatos para a IA, cliente e hook do coach
├── analysis/     análise de partidas, PGN, Chess.com, padrões de erro
├── lessons/      curso (6 módulos) e quizzes
├── puzzles/      puzzles gerados e verificados pelo motor
├── openings/     treino de repertório
├── progress/     meta diária, sequência e repetição espaçada
└── components/   tabuleiro, peças, barra de avaliação, cartão do coach
apps/mobile/scripts/  geração do motor e dos puzzles
apps/web/         site em Next.js: landing, jogo em /jogar e a API (login em /api/auth, coach em /api/coach)
db/migrations/    esquema do banco (Neon Postgres)
```

## Stack

**App:** Expo SDK 58 · React Native 0.88 · React 19 · TypeScript · Expo Router · chess.js · Stockfish (WASM) · AsyncStorage
**Back-end:** Neon Postgres (Data API + RLS) · Better Auth em Vercel Functions · Gemini API
**Qualidade:** Jest (395 testes) · ESLint · `tsc --noEmit`
**Entrega:** EAS Build (APK) · EAS Update (OTA) · EAS Workflows

## Rodando localmente

```bash
npm ci                      # na raiz do monorepo; também gera o motor (postinstall)
npm run mobile              # abra no Expo Go ou num emulador Android
```

Coach de IA (opcional): crie um `apps/mobile/.env.local` com a sua chave do [Google AI Studio](https://aistudio.google.com):

```bash
EXPO_PUBLIC_GEMINI_KEY=sua-chave
```

Verificações:

```bash
npm test             # 395 testes
npx tsc --noEmit     # tipos
npm run lint         # lint
```

## Próximos passos

- Puzzles criados a partir dos erros das suas próprias partidas
- Gráfico de evolução semanal
- Dicas offline do motor quando não houver internet

## Autor

Feito por **Eduardo Braga**: produto, design, código e testes.
Se quiser conversar sobre o projeto, abra uma issue ou me chame pelo GitHub [@EduBraga7](https://github.com/EduBraga7).

## Licença

Código sob a licença MIT (veja [LICENSE](LICENSE)). O motor [Stockfish](https://stockfishchess.org) é distribuído sob a GPLv3.
