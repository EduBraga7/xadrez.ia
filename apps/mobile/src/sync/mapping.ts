import type { GameInfo } from '../analysis/pgn';
import type { AdaptiveState } from '../engine/adaptive';
import type { OpeningStats } from '../openings/trainer';
import type { Progress, PuzzleRecord } from '../progress/progress';
import type { Settings } from '../settings/settings';

/**
 * Conversão entre os dados locais (AsyncStorage) e as linhas das tabelas no Neon,
 * e a junção dos dois lados. Funções puras, sem rede.
 *
 * Regra de junção: nada se perde. Listas viram união, e contadores ficam com o maior valor.
 * Nos ajustes, vale o que está neste aparelho.
 */

export type LocalData = {
  progress: Progress;
  games: GameInfo[];
  openings: OpeningStats;
  settings: Settings;
  adaptive: AdaptiveState;
  chesscomUser: string | null;
};

export type Rows = {
  profiles: { chesscom_user: string | null }[];
  user_settings: { theme: string; coordinates: boolean; vibration: boolean }[];
  user_stats: {
    streak_count: number; streak_last_day: string | null; best_streak: number;
    bot_rating: number; bot_games: number; bot_wins: number; bot_draws: number; bot_losses: number;
  }[];
  daily_activity: { day: string; lessons: number; puzzles: number; games: number }[];
  lesson_progress: { lesson_id: string }[];
  puzzle_progress: { puzzle_id: string; box: number; due: string; attempts: number; solved: number }[];
  opening_progress: { line_id: string; runs: number; clean: number }[];
  games: {
    id: string; white: string; black: string; result: string; played_on: string | null; plies: number; pgn: string;
    source: 'played' | 'imported'; my_color: 'w' | 'b' | null; saved_at: string;
  }[];
};

export const TABLES = ['profiles', 'user_settings', 'user_stats', 'daily_activity', 'lesson_progress', 'puzzle_progress', 'opening_progress', 'games'] as const;
export type Table = (typeof TABLES)[number];

/** Chave de conflito de cada tabela (o `user_id` vem do JWT, pelo padrão da coluna). */
export const CONFLICT: Record<Table, string> = {
  profiles: 'user_id', user_settings: 'user_id', user_stats: 'user_id', daily_activity: 'user_id,day',
  lesson_progress: 'user_id,lesson_id', puzzle_progress: 'user_id,puzzle_id', opening_progress: 'user_id,line_id', games: 'user_id,id',
};

/** Datas locais "AAAA-MM-DD" ficam como estão. O `due` do puzzle pode vir como ISO completo. */
const day = (s: string) => s.slice(0, 10);

export function toRows(d: LocalData): Rows {
  const p = d.progress;
  return {
    profiles: [{ chesscom_user: d.chesscomUser }],
    user_settings: [{ theme: d.settings.theme, coordinates: d.settings.coordinates, vibration: d.settings.vibration }],
    user_stats: [{
      streak_count: p.streak.count, streak_last_day: p.streak.lastDay ? day(p.streak.lastDay) : null, best_streak: p.bestStreak,
      bot_rating: d.adaptive.rating, bot_games: d.adaptive.games, bot_wins: d.adaptive.wins, bot_draws: d.adaptive.draws, bot_losses: d.adaptive.losses,
    }],
    daily_activity: p.daily.day ? [{ day: day(p.daily.day), lessons: p.daily.lessons, puzzles: p.daily.puzzles, games: p.daily.games }] : [],
    lesson_progress: p.lessonsDone.map((lesson_id) => ({ lesson_id })),
    puzzle_progress: Object.entries(p.puzzles).map(([puzzle_id, r]) => ({ puzzle_id, box: r.box, due: day(r.due), attempts: r.attempts, solved: r.solved })),
    opening_progress: Object.entries(d.openings).map(([line_id, r]) => ({ line_id, runs: r.runs, clean: r.clean })),
    games: d.games.map((g) => ({
      id: g.id, white: g.white, black: g.black,
      result: ['1-0', '0-1', '1/2-1/2'].includes(g.result) ? g.result : '*',
      played_on: g.date || null, plies: g.plies, pgn: g.pgn,
      source: g.source ?? 'imported', my_color: g.mine ?? null,
      saved_at: new Date(g.savedAt ?? 0).toISOString(),
    })),
  };
}

const betterPuzzle = (a: PuzzleRecord, b: PuzzleRecord) => (b.attempts > a.attempts || (b.attempts === a.attempts && b.due > a.due) ? b : a);

/** Junta o que veio da nuvem com o local e devolve o novo estado local. */
export function merge(local: LocalData, remote: Partial<Rows>, maxGames = 200): LocalData {
  const p = local.progress;

  const lessons = [...new Set([...p.lessonsDone, ...(remote.lesson_progress ?? []).map((r) => r.lesson_id)])];

  const puzzles: Record<string, PuzzleRecord> = { ...p.puzzles };
  for (const r of remote.puzzle_progress ?? []) {
    const rec: PuzzleRecord = { box: r.box, due: r.due, attempts: r.attempts, solved: r.solved };
    puzzles[r.puzzle_id] = puzzles[r.puzzle_id] ? betterPuzzle(puzzles[r.puzzle_id], rec) : rec;
  }

  const openings: OpeningStats = { ...local.openings };
  for (const r of remote.opening_progress ?? []) {
    const cur = openings[r.line_id];
    openings[r.line_id] = cur ? { runs: Math.max(cur.runs, r.runs), clean: Math.max(cur.clean, r.clean) } : { runs: r.runs, clean: r.clean };
  }

  const st = remote.user_stats?.[0];
  const remoteLast = st?.streak_last_day ?? null;
  const localLast = p.streak.lastDay ? day(p.streak.lastDay) : null;
  // A sequência que vale é a do dia mais recente. No empate, a maior.
  const streak = st && remoteLast && (!localLast || remoteLast > localLast || (remoteLast === localLast && st.streak_count > p.streak.count))
    ? { count: st.streak_count, lastDay: remoteLast }
    : p.streak;

  const today = remote.daily_activity?.find((r) => p.daily.day && r.day === day(p.daily.day));
  const daily = today
    ? { ...p.daily, lessons: Math.max(p.daily.lessons, today.lessons), puzzles: Math.max(p.daily.puzzles, today.puzzles), games: Math.max(p.daily.games, today.games) }
    : p.daily;

  const adaptive = st && st.bot_games > local.adaptive.games
    ? { rating: st.bot_rating, games: st.bot_games, wins: st.bot_wins, draws: st.bot_draws, losses: st.bot_losses }
    : local.adaptive;

  const byId = new Map(local.games.map((g) => [g.id, g]));
  for (const r of remote.games ?? []) {
    const savedAt = Date.parse(r.saved_at) || 0;
    const cur = byId.get(r.id);
    if (cur && (cur.savedAt ?? 0) >= savedAt) continue;
    byId.set(r.id, {
      id: r.id, white: r.white, black: r.black, result: r.result, date: r.played_on ?? '', plies: r.plies, pgn: r.pgn,
      source: r.source, mine: r.my_color, savedAt,
    });
  }
  const games = [...byId.values()].sort((a, b) => (b.savedAt ?? 0) - (a.savedAt ?? 0)).slice(0, maxGames);

  return {
    ...local,
    progress: { ...p, lessonsDone: lessons, puzzles, streak, bestStreak: Math.max(p.bestStreak, st?.best_streak ?? 0, streak.count), daily },
    openings,
    adaptive,
    games,
    chesscomUser: local.chesscomUser ?? remote.profiles?.[0]?.chesscom_user ?? null,
  };
}
