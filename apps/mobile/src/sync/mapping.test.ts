import { emptyProgress } from '../progress/progress';
import { DEFAULT_SETTINGS } from '../settings/settings';
import { LocalData, merge, toRows } from './mapping';

const base = (): LocalData => ({
  progress: emptyProgress(),
  games: [],
  openings: {},
  settings: DEFAULT_SETTINGS,
  adaptive: { rating: 600, games: 0, wins: 0, draws: 0, losses: 0 },
  chesscomUser: null,
});

const game = (id: string, savedAt: number) => ({ id, white: 'A', black: 'B', result: '1-0', date: '2026.01.01', plies: 10, pgn: '1. e4', savedAt });

test('toRows converte progresso, partidas e ajustes', () => {
  const d = base();
  d.progress.lessonsDone = ['l1'];
  d.progress.puzzles = { p1: { box: 2, due: '2026-12-10', attempts: 3, solved: 2 } };
  d.progress.daily = { day: '2026-12-04', lessons: 1, puzzles: 2, games: 0 };
  d.games = [{ ...game('g1', 1000), result: '?' }];
  const r = toRows(d);
  expect(r.lesson_progress).toEqual([{ lesson_id: 'l1' }]);
  expect(r.puzzle_progress[0]).toMatchObject({ puzzle_id: 'p1', box: 2, attempts: 3 });
  expect(r.daily_activity).toEqual([{ day: '2026-12-04', lessons: 1, puzzles: 2, games: 0 }]);
  expect(r.games[0]).toMatchObject({ id: 'g1', result: '*', source: 'imported', my_color: null });
  expect(r.user_settings[0].theme).toBe('verde');
});

test('merge une lições e partidas sem perder nada', () => {
  const d = base();
  d.progress.lessonsDone = ['l1'];
  d.games = [game('g1', 2000), game('g2', 1000)];
  const out = merge(d, {
    lesson_progress: [{ lesson_id: 'l2' }, { lesson_id: 'l1' }],
    games: [
      { id: 'g2', white: 'X', black: 'Y', result: '0-1', played_on: null, plies: 4, pgn: 'novo', source: 'played', my_color: 'w', saved_at: new Date(5000).toISOString() },
      { id: 'g3', white: 'X', black: 'Y', result: '*', played_on: null, plies: 0, pgn: '', source: 'imported', my_color: null, saved_at: new Date(500).toISOString() },
    ],
  });
  expect(out.progress.lessonsDone.sort()).toEqual(['l1', 'l2']);
  expect(out.games.map((g) => g.id)).toEqual(['g2', 'g1', 'g3']);
  expect(out.games[0].pgn).toBe('novo'); // a versão mais recente vence
});

test('merge fica com o maior contador em puzzles, aberturas e bot', () => {
  const d = base();
  d.progress.puzzles = { p1: { box: 1, due: '2026-12-01', attempts: 1, solved: 0 } };
  d.openings = { a: { runs: 3, clean: 1 } };
  const out = merge(d, {
    puzzle_progress: [{ puzzle_id: 'p1', box: 3, due: '2026-12-20', attempts: 5, solved: 4 }],
    opening_progress: [{ line_id: 'a', runs: 2, clean: 2 }],
    user_stats: [{ streak_count: 4, streak_last_day: '2026-12-03', best_streak: 9, bot_rating: 900, bot_games: 12, bot_wins: 6, bot_draws: 2, bot_losses: 4 }],
  });
  expect(out.progress.puzzles.p1.attempts).toBe(5);
  expect(out.openings.a).toEqual({ runs: 3, clean: 2 });
  expect(out.adaptive.rating).toBe(900);
  expect(out.progress.streak).toEqual({ count: 4, lastDay: '2026-12-03' });
  expect(out.progress.bestStreak).toBe(9);
});

test('merge mantém a sequência local quando ela é mais recente', () => {
  const d = base();
  d.progress.streak = { count: 2, lastDay: '2026-12-04' };
  const out = merge(d, { user_stats: [{ streak_count: 7, streak_last_day: '2026-12-01', best_streak: 7, bot_rating: 600, bot_games: 0, bot_wins: 0, bot_draws: 0, bot_losses: 0 }] });
  expect(out.progress.streak).toEqual({ count: 2, lastDay: '2026-12-04' });
  expect(out.progress.bestStreak).toBe(7);
});
