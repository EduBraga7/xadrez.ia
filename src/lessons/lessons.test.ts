import { Chess } from 'chess.js';
import { LESSONS } from './lessons';
import { UciEngine } from '../engine/uci';

jest.setTimeout(240000);

const tasks = LESSONS.flatMap((l) =>
  l.steps.flatMap((s, i) => (s.task ? [{ id: `${l.id}#${i}`, fen: s.fen ?? new Chess().fen(), task: s.task }] : [])),
);

test('ids únicos e todo passo tem FEN válido', () => {
  expect(new Set(LESSONS.map((l) => l.id)).size).toBe(LESSONS.length);
  for (const l of LESSONS) for (const s of l.steps) expect(() => new Chess(s.fen)).not.toThrow();
});

test.each(tasks.map((t) => [t.id, t] as const))('%s: lances aceitos são legais', (_id, t) => {
  const c = new Chess(t.fen);
  const legal = c.moves({ verbose: true }).map((m) => m.lan);
  for (const a of t.task.accept) expect(legal).toContain(a);
});

test.each(tasks.filter((t) => t.task.expectMate).map((t) => [t.id, t] as const))('%s: aceitos são mate e todos os mates estão aceitos', (_id, t) => {
  const c = new Chess(t.fen);
  const mates = c.moves({ verbose: true }).filter((m) => { const x = new Chess(t.fen); x.move(m); return x.isCheckmate(); }).map((m) => m.lan);
  expect(mates.sort()).toEqual([...t.task.accept].sort());
});

test('o melhor lance do Stockfish está nos aceitos (tasks engineBest)', async () => {
  let cb: (l: string) => void = () => {};
  const sf = require('stockfish')('lite-single', (l: string) => cb(l));
  const eng = new UciEngine({ send: (c) => sf.processCommand(c), onLine: (f) => { cb = f; } });
  await eng.init();
  for (const t of tasks.filter((x) => x.task.engineBest)) {
    const r = await eng.search(t.fen, 'depth 14', { 'Skill Level': 20 });
    expect({ id: t.id, best: t.task.accept.includes(r.bestMove!) }).toEqual({ id: t.id, best: true });
  }
  sf.terminate();
});
