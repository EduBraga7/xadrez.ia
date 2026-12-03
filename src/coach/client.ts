import AsyncStorage from '@react-native-async-storage/async-storage';
import type { MoveFacts, PositionFacts } from './facts';

export type CoachConfig = { url: string; token: string };

const KEY = 'xadrez.coach.config.v1';

/** Valores de build (EXPO_PUBLIC_*) servem de padrão; a tela de configuração sobrescreve. */
export async function loadConfig(): Promise<CoachConfig> {
  const base = { url: process.env.EXPO_PUBLIC_COACH_URL ?? '', token: process.env.EXPO_PUBLIC_COACH_TOKEN ?? '' };
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? { ...base, ...JSON.parse(raw) } : base;
  } catch { return base; }
}

export const saveConfig = (c: CoachConfig) => AsyncStorage.setItem(KEY, JSON.stringify(c)).catch(() => {});

export class CoachError extends Error {}

export type FetchLike = (url: string, init: { method: string; headers: Record<string, string>; body?: string }) => Promise<{ ok: boolean; status: number; json(): Promise<any> }>;

export const configured = (c: CoachConfig) => /^https?:\/\//.test(c.url) && c.token.length > 0;

/** Normaliza "meu-app.vercel.app" ou "https://meu-app.vercel.app/" para a URL completa da função. */
export function endpoint(url: string): string {
  const u = url.trim().replace(/\/+$/, '');
  return /\/api\/coach$/.test(u) ? u : `${u}/api/coach`;
}

async function call(cfg: CoachConfig, method: 'GET' | 'POST', body: unknown, fetchFn: FetchLike) {
  if (!configured(cfg)) throw new CoachError('O coach ainda não está configurado. Abra Configurar coach no menu.');
  let r;
  try {
    r = await fetchFn(endpoint(cfg.url), {
      method,
      headers: { 'content-type': 'application/json', 'x-coach-token': cfg.token },
      body: method === 'POST' ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new CoachError('Sem conexão com o coach. Verifique a internet.');
  }
  const data = await r.json().catch(() => ({}));
  if (r.status === 401) throw new CoachError('Token do coach incorreto. Confira em Configurar coach.');
  if (r.status === 429) throw new CoachError('Muitas perguntas seguidas. Espere um minuto.');
  if (!r.ok) throw new CoachError(data?.error ?? `O coach respondeu com erro ${r.status}.`);
  return data;
}

/** Testa URL + token sem gastar a API do Claude. */
export async function pingCoach(cfg: CoachConfig, fetchFn: FetchLike = fetch as unknown as FetchLike): Promise<void> {
  await call(cfg, 'GET', undefined, fetchFn);
}

export async function askCoach(facts: MoveFacts | PositionFacts, cfg: CoachConfig, fetchFn: FetchLike = fetch as unknown as FetchLike): Promise<string> {
  const data = await call(cfg, 'POST', facts, fetchFn);
  if (data.refused || !data.text) throw new CoachError('O coach não pôde responder a essa posição.');
  return String(data.text);
}
