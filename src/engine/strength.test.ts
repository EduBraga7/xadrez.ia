import { Chess } from 'chess.js';
import { UciEngine } from './uci';
import { LEVELS, levelSearch } from './levels';

jest.setTimeout(240000);

// Garante que níveis mais altos vencem níveis mais baixos (sanidade da escala).
test('nível 6 vence nível 1', async () => {
  let cb: (l: string) => void = () => {};
  const sf = require('stockfish')('lite-single', (l: string) => cb(l));
  const eng = new UciEngine({ send: (c) => sf.processCommand(c), onLine: (f) => { cb = f; } });
  await eng.init();
  const low = LEVELS[0], high = LEVELS[5];
  const chess = new Chess();
  let ply = 0;
  while (!chess.isGameOver() && ply < 160) {
    const lvl = chess.turn() === 'w' ? high : low;
    const { go, opts } = levelSearch(lvl);
    const r = await eng.search(chess.fen(), go, opts);
    if (!r.bestMove) break;
    chess.move({ from: r.bestMove.slice(0, 2), to: r.bestMove.slice(2, 4), promotion: r.bestMove[4] });
    ply++;
  }
  sf.terminate();
  expect(chess.isCheckmate() && chess.turn() === 'b').toBe(true);
});
