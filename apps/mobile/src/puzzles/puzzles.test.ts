import { Chess } from 'chess.js';
import { PUZZLES } from './index';

test('há puzzles suficientes de cada tipo', () => {
  expect(PUZZLES.length).toBeGreaterThan(100);
  expect(PUZZLES.filter((p) => p.theme.startsWith('Mate')).length).toBeGreaterThan(30);
  expect(PUZZLES.filter((p) => !p.theme.startsWith('Mate')).length).toBeGreaterThan(30);
});

test('ids únicos', () => {
  expect(new Set(PUZZLES.map((p) => p.id)).size).toBe(PUZZLES.length);
});

test.each(PUZZLES.map((p) => [p.id, p] as const))('%s: FEN, vez e solução legais', (_id, p) => {
  const c = new Chess(p.fen);
  expect(c.turn()).toBe(p.turn);
  for (const u of p.solution) {
    const m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    expect(m).toBeTruthy();
  }
  if (p.theme.startsWith('Mate')) {
    expect(c.isCheckmate()).toBe(true);
    // número de lances do jogador confere com o tema
    expect((p.solution.length + 1) / 2).toBe(Number(p.theme.slice(-1)));
  }
  (p.accept ?? []).forEach((u) => {
    const x = new Chess(p.fen);
    x.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    expect(x.isCheckmate()).toBe(true);
  });
});
