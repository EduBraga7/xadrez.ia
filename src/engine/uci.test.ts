import { UciEngine, Transport, parseUciMove } from './uci';
import { LEVELS, levelSearch } from './levels';

function nodeTransport(): Transport & { stop(): void } {
  let cb: (l: string) => void = () => {};
  const sf = require('stockfish')('lite-single', (line: string) => cb(line));
  return {
    send: (c) => sf.processCommand(c),
    onLine: (f) => { cb = f; },
    stop: () => { try { sf.terminate(); } catch {} },
  };
}

jest.setTimeout(60000);

let t: ReturnType<typeof nodeTransport>;
let eng: UciEngine;
beforeAll(async () => {
  t = nodeTransport();
  eng = new UciEngine(t);
  await eng.init();
});
afterAll(() => t.stop());

test('parseUciMove', () => {
  expect(parseUciMove('e7e8q')).toEqual({ from: 'e7', to: 'e8', promotion: 'q' });
  expect(parseUciMove('g1f3')).toEqual({ from: 'g1', to: 'f3', promotion: undefined });
});

test('acha mate em 1 (Dama h5xf7#)', async () => {
  const fen = 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4';
  const r = await eng.search(fen, 'depth 8', { 'Skill Level': 20 });
  expect(r.bestMove).toBe('h5f7');
  expect(r.score).toEqual({ mate: 1 });
});

test('pontuação vem da perspectiva das brancas', async () => {
  // Pretas dão mate em 1 com Dh4#: avaliação deve ser negativa (mate das pretas)
  const fen = 'rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2';
  const r = await eng.search(fen, 'depth 6', { 'Skill Level': 20 });
  expect(r.bestMove).toBe('d8h4');
  expect(r.score).toEqual({ mate: -1 });
});

test('posição sem lances retorna bestMove null', async () => {
  const r = await eng.search('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1', 'depth 4');
  expect(r.bestMove).toBeNull();
});

test('todos os níveis devolvem um lance legal', async () => {
  const start = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  for (const lvl of LEVELS) {
    const { go, opts } = levelSearch(lvl);
    const r = await eng.search(start, go, opts);
    expect(r.bestMove).toMatch(/^[a-h][1-8][a-h][1-8]/);
  }
});
