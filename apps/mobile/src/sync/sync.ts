import AsyncStorage from '@react-native-async-storage/async-storage';
import { dataApiToken } from '../auth/client';
import { DEFAULT_SETTINGS, sanitizeSettings } from '../settings/settings';
import { emptyProgress } from '../progress/progress';
import { ADAPTIVE_START } from '../engine/adaptive';
import { CONFLICT, LocalData, Rows, TABLES, Table, merge, toRows } from './mapping';

/** Data API (REST) do Neon. O RLS garante que cada usuário só vê as próprias linhas. */
export const DATA_API_URL = process.env.EXPO_PUBLIC_DATA_API_URL
  ?? 'https://ep-solitary-paper-b6r7n2tw.apirest.c-2.sa-east-1.aws.neon.tech/neondb/rest/v1';

const K = {
  progress: 'xadrez.progress.v1', games: 'xadrez.games.v1', openings: 'xadrez.openings.v1',
  settings: 'xadrez.settings.v1', adaptive: 'xadrez.adaptive.v1', chesscom: 'xadrez.chesscom.user',
} as const;

const parse = <T,>(raw: string | null | undefined, fallback: T): T => {
  try { return raw ? { ...fallback, ...JSON.parse(raw) } : fallback; } catch { return fallback; }
};

async function readLocal(): Promise<LocalData> {
  const m = Object.fromEntries(await AsyncStorage.multiGet(Object.values(K)));
  let games: LocalData['games'] = [];
  try { games = JSON.parse(m[K.games] ?? '[]') ?? []; } catch { games = []; }
  return {
    progress: parse(m[K.progress], emptyProgress()),
    games,
    openings: parse(m[K.openings], {}),
    settings: m[K.settings] ? sanitizeSettings(parse(m[K.settings], {})) : DEFAULT_SETTINGS,
    adaptive: parse(m[K.adaptive], { rating: ADAPTIVE_START, games: 0, wins: 0, draws: 0, losses: 0 }),
    chesscomUser: m[K.chesscom] || null,
  };
}

async function writeLocal(d: LocalData) {
  const pairs: [string, string][] = [
    [K.progress, JSON.stringify(d.progress)], [K.games, JSON.stringify(d.games)], [K.openings, JSON.stringify(d.openings)],
    [K.settings, JSON.stringify(d.settings)], [K.adaptive, JSON.stringify(d.adaptive)],
  ];
  if (d.chesscomUser) pairs.push([K.chesscom, d.chesscomUser]);
  await AsyncStorage.multiSet(pairs);
}

export class SyncError extends Error {}

async function call(token: string, path: string, init?: RequestInit) {
  const res = await fetch(`${DATA_API_URL}/${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
  });
  if (!res.ok) throw new SyncError(`Falha ao sincronizar (${res.status}).`);
  return res.status === 204 ? null : res.json().catch(() => null);
}

/**
 * Baixa tudo da conta, junta com o que há neste aparelho, grava aqui e envia de volta.
 * Devolve quantas partidas a conta tem depois da sincronização.
 */
export async function syncNow(): Promise<{ games: number }> {
  const token = await dataApiToken();
  if (!token) throw new SyncError('Entre na sua conta para sincronizar.');

  const remote: Partial<Rows> = {};
  for (const t of TABLES) {
    const cols = t === 'games' ? 'id,white,black,result,played_on,plies,pgn,source,my_color,saved_at' : '*';
    const filter = t === 'games' ? '&deleted_at=is.null' : '';
    (remote as Record<Table, unknown>)[t] = await call(token, `${t}?select=${cols}${filter}`);
  }

  const merged = merge(await readLocal(), remote);
  await writeLocal(merged);

  const rows = toRows(merged);
  // `profiles` primeiro: as outras tabelas apontam para ela.
  for (const t of TABLES) {
    const body = rows[t];
    if (!body.length) continue;
    await call(token, `${t}?on_conflict=${CONFLICT[t]}`, {
      method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(body),
    });
  }
  return { games: merged.games.length };
}
