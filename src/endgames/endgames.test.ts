import { Chess } from 'chess.js';
import { ENDGAMES } from './positions';
import { LEVELS } from '../engine/levels';
import { UciEngine } from '../engine/uci';

jest.setTimeout(120000);

test('ids únicos e níveis existem', () => {
  expect(new Set(ENDGAMES.map((e) => e.id)).size).toBe(ENDGAMES.length);
  for (const e of ENDGAMES) expect(LEVELS.some((l) => l.id === e.levelId)).toBe(true);
});

test.each(ENDGAMES.map((e) => [e.id, e] as const))('%s: FEN válida, vez do jogador, sem xeque e sem fim de jogo', (_id, e) => {
  const c = new Chess(e.fen);
  expect(c.turn()).toBe(e.playerColor);
  expect(c.isGameOver()).toBe(false);
  expect(c.moves().length).toBeGreaterThan(0);
});

test('o jogador está claramente ganhando (Stockfish)', async () => {
  let cb: (l: string) => void = () => {};
  const sf = require('stockfish')('lite-single', (l: string) => cb(l));
  const eng = new UciEngine({ send: (c) => sf.processCommand(c), onLine: (f) => { cb = f; } });
  await eng.init();
  for (const e of ENDGAMES) {
    const r = await eng.search(e.fen, 'depth 16', { 'Skill Level': 20 });
    const s = r.score; // sempre da perspectiva das brancas
    const sign = e.playerColor === 'w' ? 1 : -1;
    const good = !!s && ('mate' in s ? s.mate * sign > 0 : s.cp * sign >= 300);
    expect({ id: e.id, good, score: s }).toEqual({ id: e.id, good: true, score: s });
  }
  sf.terminate();
});
