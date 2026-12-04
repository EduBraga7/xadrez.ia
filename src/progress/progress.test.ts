import {
  addDays, bumpDaily, completeLesson, dailyCounts, dailyGoalStatus, currentStreak, dueCount, emptyProgress, nextPuzzle, recordPuzzle, stats, touchStreak,
} from './progress';
import type { Puzzle } from '../puzzles/types';

const mk = (id: string, difficulty: 1 | 2 | 3 = 1): Puzzle => ({ id, fen: '', turn: 'w', theme: 't', difficulty, solution: ['e2e4'] });
const P = [mk('a', 2), mk('b', 1), mk('c', 1), mk('d', 3)];

test('addDays cruza mês e ano', () => {
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
});

test('lições concluídas sem duplicar', () => {
  let p = completeLesson(emptyProgress(), 'x');
  p = completeLesson(p, 'x');
  expect(p.lessonsDone).toEqual(['x']);
});

test('streak: mesmo dia mantém, dia seguinte soma, buraco zera', () => {
  let p = touchStreak(emptyProgress(), '2026-12-01');
  p = touchStreak(p, '2026-12-01');
  expect(p.streak.count).toBe(1);
  p = touchStreak(p, '2026-12-02');
  expect(p.streak.count).toBe(2);
  expect(currentStreak(p, '2026-12-03')).toBe(2);
  expect(currentStreak(p, '2026-12-05')).toBe(0);
  p = touchStreak(p, '2026-12-05');
  expect(p.streak.count).toBe(1);
  expect(p.bestStreak).toBe(2);
});

test('primeiro puzzle novo é o mais fácil, em ordem estável', () => {
  expect(nextPuzzle(emptyProgress(), P, '2026-12-01')!.id).toBe('b');
});

test('acerto sobe a caixa e agenda revisão; erro volta para a caixa 0 e vence hoje', () => {
  let p = recordPuzzle(emptyProgress(), 'b', true, '2026-12-01');
  expect(p.puzzles.b).toMatchObject({ box: 1, due: '2026-12-02', solved: 1 });
  p = recordPuzzle(p, 'b', true, '2026-12-02');
  expect(p.puzzles.b).toMatchObject({ box: 2, due: '2026-12-05' });
  p = recordPuzzle(p, 'b', false, '2026-12-03');
  expect(p.puzzles.b).toMatchObject({ box: 0, due: '2026-12-03', attempts: 3, solved: 2 });
});

test('revisões vencidas vêm antes dos novos', () => {
  let p = recordPuzzle(emptyProgress(), 'd', false, '2026-12-01'); // erro: vence já
  expect(nextPuzzle(p, P, '2026-12-01')!.id).toBe('d');
  expect(dueCount(p, P, '2026-12-01')).toBe(1);
  p = recordPuzzle(p, 'd', true, '2026-12-01'); // acerto: vence amanhã
  expect(nextPuzzle(p, P, '2026-12-01')!.id).toBe('b');
});

test('skipId evita repetir o mesmo puzzle em seguida', () => {
  const p = recordPuzzle(emptyProgress(), 'b', false, '2026-12-01');
  expect(nextPuzzle(p, P, '2026-12-01', () => true, 'b')!.id).not.toBe('b');
});

test('filtro por tema e stats', () => {
  const p = recordPuzzle(recordPuzzle(emptyProgress(), 'a', true, '2026-12-01'), 'b', false, '2026-12-01');
  expect(stats(p)).toEqual({ attempts: 2, solved: 1, unique: 2, accuracy: 0.5 });
  expect(nextPuzzle(emptyProgress(), P, '2026-12-01', (x) => x.difficulty === 3)!.id).toBe('d');
});

test('meta diária: conta lição, puzzles certos e partida; zera no dia seguinte', () => {
  let p = recordPuzzle(emptyProgress(), 'a', true, '2026-12-01');
  p = recordPuzzle(p, 'b', false, '2026-12-01');
  p = bumpDaily(p, 'games', '2026-12-01');
  expect(dailyCounts(p, '2026-12-01')).toEqual({ day: '2026-12-01', lessons: 0, puzzles: 1, games: 1 });
  const s = dailyGoalStatus(p, '2026-12-01');
  expect(s.doneCount).toBe(1);
  expect(s.items.find((i) => i.key === 'puzzles')).toMatchObject({ have: 1, need: 5, done: false });
  expect(dailyCounts(p, '2026-12-02')).toEqual({ day: '2026-12-02', lessons: 0, puzzles: 0, games: 0 });
  expect(dailyGoalStatus(p, '2026-12-02').doneCount).toBe(0);
});
