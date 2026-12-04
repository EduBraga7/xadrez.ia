import AsyncStorage from '@react-native-async-storage/async-storage';
import { LEVELS, type Level } from './levels';

/**
 * Bot adaptativo: um "rating" contínuo que sobe quando você vence e desce quando perde.
 * A força do motor é interpolada entre os níveis fixos (LEVELS).
 */
export const ADAPTIVE_MIN = 400;
export const ADAPTIVE_MAX = 2600;
export const ADAPTIVE_START = 600;

const clamp = (n: number) => Math.max(ADAPTIVE_MIN, Math.min(ADAPTIVE_MAX, Math.round(n)));

/** Nível do motor para um rating (interpolação linear entre os níveis vizinhos). */
export function levelForRating(rating: number): Level {
  const r = clamp(rating);
  let i = LEVELS.findIndex((l) => l.approxElo >= r);
  if (i <= 0) i = i === 0 ? 1 : LEVELS.length - 1;
  const a = LEVELS[i - 1], b = LEVELS[i];
  const t = Math.max(0, Math.min(1, (r - a.approxElo) / (b.approxElo - a.approxElo)));
  const lerp = (x: number, y: number) => Math.round(x + (y - x) * t);
  return {
    id: 0,
    name: 'Bot adaptativo',
    approxElo: r,
    skill: lerp(a.skill, b.skill),
    depth: Math.max(1, lerp(a.depth, b.depth)),
    movetime: lerp(a.movetime, b.movetime),
  };
}

/**
 * Novo rating depois de uma partida. `score`: 1 vitória, 0.5 empate, 0 derrota.
 * Passo grande nas primeiras partidas para achar o seu nível rápido, depois fica estável.
 */
export function nextRating(rating: number, score: 0 | 0.5 | 1, gamesPlayed: number): number {
  const k = gamesPlayed < 5 ? 160 : gamesPlayed < 15 ? 100 : 60;
  return clamp(rating + k * (score - 0.5));
}

export type AdaptiveState = { rating: number; games: number; wins: number; draws: number; losses: number };

const KEY = 'xadrez.adaptive.v1';
const EMPTY: AdaptiveState = { rating: ADAPTIVE_START, games: 0, wins: 0, draws: 0, losses: 0 };

export function applyResult(s: AdaptiveState, score: 0 | 0.5 | 1): AdaptiveState {
  return {
    rating: nextRating(s.rating, score, s.games),
    games: s.games + 1,
    wins: s.wins + (score === 1 ? 1 : 0),
    draws: s.draws + (score === 0.5 ? 1 : 0),
    losses: s.losses + (score === 0 ? 1 : 0),
  };
}

export async function loadAdaptive(): Promise<AdaptiveState> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch { return EMPTY; }
}

export const saveAdaptive = (s: AdaptiveState) => AsyncStorage.setItem(KEY, JSON.stringify(s)).catch(() => {});
