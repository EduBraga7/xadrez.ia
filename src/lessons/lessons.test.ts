import { Chess } from 'chess.js';
import { LESSONS, MODULES } from './lessons';
import { stepFen } from './stepFen';
import { shuffleQuiz } from './quiz';
import { UciEngine } from '../engine/uci';

jest.setTimeout(240000);

const tasks = LESSONS.flatMap((l) =>
  l.steps.flatMap((s, i) => (s.task ? [{ id: `${l.id}#${i}`, fen: stepFen(s), task: s.task }] : [])),
);

const SQ = /^[a-h][1-8]$/;
const steps = LESSONS.flatMap((l) => l.steps.map((s, i) => ({ id: `${l.id}#${i}`, s })));

test('ids únicos, módulos sem lição repetida e todo passo tem posição válida', () => {
  expect(new Set(LESSONS.map((l) => l.id)).size).toBe(LESSONS.length);
  expect(MODULES.flatMap((m) => m.lessons).length).toBe(LESSONS.length);
  for (const l of LESSONS) {
    expect(l.steps.length).toBeGreaterThan(0);
    for (const s of l.steps) {
      expect(s.text.length).toBeGreaterThan(0);
      expect(() => new Chess(stepFen(s))).not.toThrow();
    }
  }
});

test('casas destacadas e setas existem', () => {
  for (const { id, s } of steps) {
    for (const q of s.highlight ?? []) expect({ id, q, ok: SQ.test(q) }).toEqual({ id, q, ok: true });
    for (const [a, b] of s.arrows ?? []) expect({ id, a, b, ok: SQ.test(a) && SQ.test(b) }).toEqual({ id, a, b, ok: true });
  }
});

test('quizzes: resposta dentro das opções e explicação', () => {
  for (const { id, s } of steps) {
    if (!s.quiz) continue;
    expect({ id, n: s.quiz.options.length >= 2 }).toEqual({ id, n: true });
    expect({ id, ok: s.quiz.answer >= 0 && s.quiz.answer < s.quiz.options.length }).toEqual({ id, ok: true });
    expect(s.quiz.explain.length).toBeGreaterThan(0);
  }
});

test('demonstrações: todos os lances são legais, legendas casam e mates conferem', () => {
  for (const { id, s } of steps) {
    if (!s.demo) continue;
    const c = new Chess(stepFen(s));
    for (const u of s.demo.moves) {
      const m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
      expect({ id, u, legal: !!m }).toEqual({ id, u, legal: true });
    }
    if (s.demo.notes) expect({ id, n: s.demo.notes.length <= s.demo.moves.length }).toEqual({ id, n: true });
    if (s.demo.endsInMate) expect({ id, mate: c.isCheckmate() }).toEqual({ id, mate: true });
  }
});

test('embaralhar o quiz preserva a resposta certa e espalha o gabarito', () => {
  const answers: number[] = [];
  for (const { id, s } of steps) {
    if (!s.quiz) continue;
    const r = shuffleQuiz(s.quiz, id);
    expect([...r.options].sort()).toEqual([...s.quiz.options].sort());
    expect(r.options[r.answer]).toBe(s.quiz.options[s.quiz.answer]);
    answers.push(r.answer);
  }
  expect(new Set(answers).size).toBeGreaterThan(2);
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

test.each(tasks.filter((t) => t.task.avoidMate).map((t) => [t.id, t] as const))('%s: avoidMate — aceitos evitam o mate em 1 e existe lance que o permite', (_id, t) => {
  const allowsMate = (uci: string) => {
    const c = new Chess(t.fen);
    c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    return c.moves({ verbose: true }).some((m) => { const x = new Chess(c.fen()); x.move(m); return x.isCheckmate(); });
  };
  for (const a of t.task.accept) expect({ a, allows: allowsMate(a) }).toEqual({ a, allows: false });
  const all = new Chess(t.fen).moves({ verbose: true }).map((m) => m.lan);
  expect(all.some(allowsMate)).toBe(true);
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
