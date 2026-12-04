import { expo } from '@better-auth/expo';
import { betterAuth } from 'better-auth';
import { bearer, jwt } from 'better-auth/plugins';
import { PostgresDialect } from 'kysely';
import { Pool } from 'pg';

/**
 * Login (Better Auth). Usuários e sessões ficam no Neon, no esquema `better_auth`,
 * fora do `public` que a Data API expõe.
 *
 * O app pega um JWT em /api/auth/token. A Data API do Neon valida esse JWT pelo
 * /api/auth/jwks, e o RLS usa o `sub` (id do usuário) via auth.user_id().
 */
const baseURL = process.env.BETTER_AUTH_URL ?? 'https://xadrez-ia-web.vercel.app';

export const auth = betterAuth({
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: {
    dialect: new PostgresDialect({ pool: new Pool({ connectionString: process.env.DATABASE_URL, max: 3 }) }),
    type: 'postgres',
    schemaName: 'better_auth',
  },
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  // Entrar com Google: só liga quando as credenciais do Google Cloud estão na Vercel.
  socialProviders: process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? { google: { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET, prompt: 'select_account' } }
    : {},
  // Mesmo e-mail com senha e com Google vira uma conta só (o Google confirma o e-mail).
  account: { accountLinking: { enabled: true, trustedProviders: ['google'] } },
  trustedOrigins: [
    'xadrez://',
    ...(process.env.NODE_ENV === 'development' ? ['exp://', 'exp://**', 'http://localhost:8081'] : []),
    ...(process.env.WEB_ORIGINS ?? '').split(',').filter(Boolean),
  ],
  plugins: [
    expo(),
    bearer(),
    jwt({
      jwks: { keyPairConfig: { alg: 'ES256' } },
      jwt: { issuer: baseURL, audience: 'xadrez-ia', expirationTime: '1h', definePayload: ({ user }) => ({ email: user.email, role: 'authenticated' }) },
    }),
  ],
});
