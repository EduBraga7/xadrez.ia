import { expoClient } from '@better-auth/expo/client';
import { createAuthClient } from 'better-auth/react';
import { jwtClient } from 'better-auth/client/plugins';
import * as SecureStore from 'expo-secure-store';

/** Servidor de login (apps/server na Vercel). A sessão fica no SecureStore do aparelho. */
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://xadrez-ia-web.vercel.app';

export const authClient = createAuthClient({
  baseURL: `${API_URL}/api/auth`,
  plugins: [
    expoClient({ scheme: 'xadrez', storagePrefix: 'xadrez', storage: SecureStore }),
    jwtClient(),
  ],
});

/** JWT curto (1 h) para a Data API do Neon. `null` se não houver sessão. */
export async function dataApiToken(): Promise<string | null> {
  const { data } = await authClient.token();
  return data?.token ?? null;
}
