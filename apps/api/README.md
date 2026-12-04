# API de login (Vercel)

Better Auth para o app e o site. Usuários e sessões ficam no Neon (projeto `xadrez-ia`, esquema `better_auth`).

- Rotas: `/api/auth/*` (`sign-up/email`, `sign-in/email`, `token`, `jwks`, ...), em `api/auth.ts` (o `vercel.json` manda `/api/auth/*` para ela).
- O app guarda a sessão no SecureStore e pega um JWT em `/api/auth/token` para chamar a Data API do Neon.
- A Data API valida esse JWT pelo `/api/auth/jwks`, e o RLS usa o `sub` (id do usuário).

## Variáveis na Vercel (projeto com Root Directory = `apps/api`)
- `DATABASE_URL`: conexão do Neon.
- `BETTER_AUTH_SECRET`: segredo aleatório longo.
- `BETTER_AUTH_URL`: a URL pública deste projeto.
- `WEB_ORIGINS` (opcional): origens do site separadas por vírgula.

## Tabelas do login
`npm run migrate -w xadrez-ia-api` (lê `DATABASE_URL` do ambiente).
