# Servidor do coach (Vercel)

Uma função serverless que recebe fatos de xadrez do app (posição, lance, avaliação do Stockfish),
pede ao Claude uma explicação em português e devolve o texto. **A chave da API fica só aqui**, nunca no app.

## Como funciona

- `POST /api/coach` com o cabeçalho `x-coach-token` e um JSON com os fatos (`src/validate.ts` define o formato).
- `GET /api/coach` só confere URL + token (não gasta a API); é o que o botão "Testar conexão" do app usa.
- O Stockfish (no celular) decide o que é bom ou ruim; o Claude só **explica** a partir desses fatos.
- Proteções: token compartilhado, validação estrita da entrada, limite de 20 perguntas/minuto por IP
  (por instância), `max_tokens` fixo e mensagens de erro sem detalhes internos.

## Publicar

1. Crie um projeto na Vercel apontando para esta pasta (`Root Directory` = `server`).
2. Defina as variáveis de ambiente do projeto:
   - **Gemini (Google, tem plano gratuito):** `GEMINI_API_KEY` — chave do aistudio.google.com. Modelo padrão `gemini-2.5-flash` (mude com `COACH_MODEL`).
   - **ou Claude:** `ANTHROPIC_API_KEY` — chave do console.anthropic.com (pago por uso).
   - `COACH_PROVIDER` — opcional (`gemini` ou `anthropic`). Sem ele, usa Gemini se só `GEMINI_API_KEY` existir.
   - `COACH_TOKEN` — uma senha longa e aleatória (ex.: `openssl rand -hex 24`). O app envia o mesmo valor.
   - `COACH_MODEL` — opcional. Padrão `claude-opus-5-5`. Para gastar menos, use `claude-sonnet-5-5` ou `claude-haiku-5-5`.
3. Faça o deploy e, no app, abra **Configurar coach**: informe `https://SEU-PROJETO.vercel.app` e o token.

Por linha de comando: `cd server && npx vercel --prod`.

## Custos

Cada pergunta envia ~500 tokens e recebe ~150 de resposta, mais o raciocínio do modelo (esforço `low`).
Defina um limite de gasto no console da Anthropic.

## Desenvolvimento

```bash
cd server && npm install && npm run typecheck
cd .. && npx jest server      # testes do servidor, com o Claude simulado
```
