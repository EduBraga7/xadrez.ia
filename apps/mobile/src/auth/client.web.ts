import { createAuthClient } from 'better-auth/react';
import { jwtClient } from 'better-auth/client/plugins';

/**
 * Na web o login passa pelo mesmo domínio do site: o Next.js (apps/web) repassa /api/auth/*
 * para a API de login. Assim o cookie de sessão é do próprio site e funciona em qualquer navegador.
 */
export const API_URL = typeof location !== 'undefined' ? location.origin : '';

export const authClient = createAuthClient({
  baseURL: `${API_URL}/api/auth`,
  fetchOptions: { credentials: 'include' },
  plugins: [jwtClient()],
});

/** JWT curto (1 h) para a Data API do Neon. `null` se não houver sessão. */
export async function dataApiToken(): Promise<string | null> {
  const { data } = await authClient.token();
  return data?.token ?? null;
}
