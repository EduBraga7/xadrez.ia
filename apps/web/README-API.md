# API do site (login e coach)

O site serve a API no mesmo projeto da Vercel, em `app/api`:

- `/api/auth/*`: login (Better Auth). Usuários e sessões no Neon, esquema `better_auth`. Código em `lib/server/auth.ts`.
- `/api/coach`: coach de IA. Só para quem está logado. A chave do Gemini fica na Vercel. O prompt e a validação vêm de `apps/mobile/src/coach/core`.

O app pega um JWT em `/api/auth/token`. A Data API do Neon valida esse JWT pelo `/api/auth/jwks`.

## Variáveis na Vercel (projeto `xadrez-ia-web`)
- `DATABASE_URL`: conexão do Neon.
- `BETTER_AUTH_SECRET`: segredo aleatório longo.
- `BETTER_AUTH_URL`: `https://xadrez-ia-web.vercel.app`.
- `GEMINI_API_KEY`: chave do Google AI Studio.

## Tabelas do login
`npm run migrate -w xadrez-ia-web` (lê `DATABASE_URL` do ambiente).
