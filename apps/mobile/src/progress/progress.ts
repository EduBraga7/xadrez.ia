import type { Puzzle } from '../puzzles/types';

/** Intervalos (em dias) da repetição espaçada, por "caixa". Errar volta para a caixa 0. */
export const BOX_DAYS = [0, 1, 3, 7, 14];

export type PuzzleRecord = { box: number; due: string; attempts: number; solved: number };

export type Progress = {
  lessonsDone: string[];
  puzzles: Record<string, PuzzleRecord>;
  streak: { count: number; lastDay: string | null };
  /** Menor sequência de dias; guardamos a melhor também. */
  bestStreak: number;
  /** Atividade do dia (zera sozinha quando o dia muda). */
  daily: DailyCounts;
};

export type DailyCounts = { day: string | null; lessons: number; puzzles: number; games: number };

/** Meta diária: o suficiente para evoluir sem virar obrigação. */
export const DAILY_GOAL = { lessons: 1, puzzles: 5, games: 1 };

export const emptyProgress = (): Progress => ({
  lessonsDone: [],
  puzzles: {},
  streak: { count: 0, lastDay: null },
  bestStreak: 0,
  daily: { day: null, lessons: 0, puzzles: 0, games: 0 },
});

/** Dia local no formato YYYY-MM-DD. */
export function dayKey(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + n));
}

export function daysBetween(a: string, b: string): number {
  const [y1, m1, d1] = a.split('-').map(Number);
  const [y2, m2, d2] = b.split('-').map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
}

/** Contagem de hoje (zero se o último registro é de outro dia). */
export function dailyCounts(p: Progress, today: string): DailyCounts {
  const d = p.daily;
  return d && d.day === today ? d : { day: today, lessons: 0, puzzles: 0, games: 0 };
}

export function bumpDaily(p: Progress, kind: 'lessons' | 'puzzles' | 'games', today: string): Progress {
  const d = dailyCounts(p, today);
  return { ...p, daily: { ...d, [kind]: d[kind] + 1 } };
}

/** Cada item da meta vale 1 ponto; devolve itens cumpridos e total. */
export function dailyGoalStatus(p: Progress, today: string) {
  const d = dailyCounts(p, today);
  const items = [
    { key: 'lessons' as const, label: 'lição', have: d.lessons, need: DAILY_GOAL.lessons },
    { key: 'puzzles' as const, label: 'puzzles', have: d.puzzles, need: DAILY_GOAL.puzzles },
    { key: 'games' as const, label: 'partida', have: d.games, need: DAILY_GOAL.games },
  ].map((i) => ({ ...i, done: i.have >= i.need }));
  return { items, doneCount: items.filter((i) => i.done).length, total: items.length };
}

/** Marca a lição como concluída (só registra uma vez por lição). */
export function completeLesson(p: Progress, id: string): Progress {
  return p.lessonsDone.includes(id) ? p : { ...p, lessonsDone: [...p.lessonsDone, id] };
}

/** Marca atividade no dia: mantém ou incrementa a sequência. */
export function touchStreak(p: Progress, today: string): Progress {
  const { count, lastDay } = p.streak;
  if (lastDay === today) return p;
  const next = lastDay && daysBetween(lastDay, today) === 1 ? count + 1 : 1;
  return { ...p, streak: { count: next, lastDay: today }, bestStreak: Math.max(p.bestStreak, next) };
}

/** Streak exibido: zera se passou mais de 1 dia sem treinar. */
export function currentStreak(p: Progress, today: string): number {
  const { count, lastDay } = p.streak;
  return lastDay && daysBetween(lastDay, today) <= 1 ? count : 0;
}

export function recordPuzzle(p: Progress, id: string, success: boolean, today: string): Progress {
  const prev = p.puzzles[id] ?? { box: 0, due: today, attempts: 0, solved: 0 };
  const box = success ? Math.min(prev.box + 1, BOX_DAYS.length - 1) : 0;
  const rec: PuzzleRecord = {
    box,
    due: addDays(today, success ? BOX_DAYS[box] : 0),
    attempts: prev.attempts + 1,
    solved: prev.solved + (success ? 1 : 0),
  };
  const next = touchStreak({ ...p, puzzles: { ...p.puzzles, [id]: rec } }, today);
  return success ? bumpDaily(next, 'puzzles', today) : next;
}

export type PuzzleFilter = (p: Puzzle) => boolean;

/**
 * Escolhe o próximo puzzle:
 * 1) revisões vencidas (erros primeiro), 2) novos, do mais fácil para o mais difícil,
 * 3) o de revisão mais próxima.
 */
export function nextPuzzle(p: Progress, all: Puzzle[], today: string, filter: PuzzleFilter = () => true, skipId?: string): Puzzle | null {
  const pool = all.filter((x) => filter(x) && x.id !== skipId);
  const pick = pool.length ? pool : all.filter((x) => filter(x));
  const due = pick
    .filter((x) => p.puzzles[x.id] && p.puzzles[x.id].due <= today)
    .sort((a, b) => p.puzzles[a.id].box - p.puzzles[b.id].box || p.puzzles[a.id].due.localeCompare(p.puzzles[b.id].due));
  if (due.length) return due[0];
  const fresh = pick.filter((x) => !p.puzzles[x.id]).sort((a, b) => a.difficulty - b.difficulty || a.id.localeCompare(b.id));
  if (fresh.length) return fresh[0];
  const rest = [...pick].sort((a, b) => p.puzzles[a.id].due.localeCompare(p.puzzles[b.id].due));
  return rest[0] ?? null;
}

export function dueCount(p: Progress, all: Puzzle[], today: string): number {
  return all.filter((x) => p.puzzles[x.id] && p.puzzles[x.id].due <= today).length;
}

export function stats(p: Progress) {
  const recs = Object.values(p.puzzles);
  const attempts = recs.reduce((s, r) => s + r.attempts, 0);
  const solved = recs.reduce((s, r) => s + r.solved, 0);
  return { attempts, solved, unique: recs.length, accuracy: attempts ? solved / attempts : 0 };
}
