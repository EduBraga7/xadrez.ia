import AsyncStorage from '@react-native-async-storage/async-storage';
import type { GameReview } from './analyze';
import type { GameInfo } from './pgn';

const GAMES = 'xadrez.games.v1';
const USER = 'xadrez.chesscom.user';
const reviewKey = (id: string) => `xadrez.review.v1.${id}`;
export const MAX_GAMES = 50;

export async function loadGames(): Promise<GameInfo[]> {
  try {
    const raw = await AsyncStorage.getItem(GAMES);
    return raw ? (JSON.parse(raw) as GameInfo[]) : [];
  } catch { return []; }
}

/** Adiciona partidas novas no topo (sem duplicar) e devolve a lista atualizada. */
export async function addGames(list: GameInfo[]): Promise<GameInfo[]> {
  const cur = await loadGames();
  const ids = new Set(cur.map((g) => g.id));
  const merged = [...list.filter((g, i) => !ids.has(g.id) && list.findIndex((x) => x.id === g.id) === i), ...cur].slice(0, MAX_GAMES);
  await AsyncStorage.setItem(GAMES, JSON.stringify(merged)).catch(() => {});
  return merged;
}

export async function removeGame(id: string): Promise<GameInfo[]> {
  const next = (await loadGames()).filter((g) => g.id !== id);
  await AsyncStorage.setItem(GAMES, JSON.stringify(next)).catch(() => {});
  await AsyncStorage.removeItem(reviewKey(id)).catch(() => {});
  return next;
}

export async function loadReview(id: string): Promise<GameReview | null> {
  try {
    const raw = await AsyncStorage.getItem(reviewKey(id));
    return raw ? (JSON.parse(raw) as GameReview) : null;
  } catch { return null; }
}

export const saveReview = (id: string, r: GameReview) => AsyncStorage.setItem(reviewKey(id), JSON.stringify(r)).catch(() => {});

export const loadUser = () => AsyncStorage.getItem(USER).catch(() => null);
export const saveUser = (u: string) => AsyncStorage.setItem(USER, u).catch(() => {});
