import { Chess } from 'chess.js';
import { OPENINGS } from './repertoire';
import { isMastered, lineToUci, nextMoves, pickReply, recordRun } from './trainer';
import { UciEngine } from '../engine/uci';

jest.setTimeout(240000);

test('ids únicos; cada abertura tem 2+ ideias e linhas', () => {
  expect(new Set(OPENINGS.map((o) => o.id)).size).toBe(OPENINGS.length);
  for (const o of OPENINGS) {
    expect(o.ideas.length).toBeGreaterThanOrEqual(2);
    expect(o.lines.length).toBeGreaterThan(0);
  }
  expect(OPENINGS.some((o) => o.side === 'w')).toBe(true);
  expect(OPENINGS.some((o) => o.side === 'b')).toBe(true);
});

test.each(OPENINGS.flatMap((o) => o.lines.map((l) => [`${o.id}: ${l.name}`, o, l] as const)))('%s: todos os lances são legais e a linha tem pelo menos 8 lances', (_n, o, l) => {
  const ucis = lineToUci(l);
  expect(ucis.length).toBe(l.san.length);
  expect(ucis.length).toBeGreaterThanOrEqual(8);
});

test('toda abertura tem um primeiro lance', () => {
  for (const o of OPENINGS) expect(nextMoves(o.lines.map(lineToUci), []).length).toBeGreaterThan(0);
});

test('nextMoves reúne ramos e respeita o prefixo', () => {
  const lines = [['e2e4', 'e7e5', 'g1f3'], ['e2e4', 'e7e5', 'f1c4'], ['d2d4']];
  expect(nextMoves(lines, ['e2e4', 'e7e5']).sort()).toEqual(['f1c4', 'g1f3']);
  expect(nextMoves(lines, ['e2e4'])).toEqual(['e7e5']);
  expect(nextMoves(lines, ['e2e4', 'e7e5', 'g1f3'])).toEqual([]);
  expect(nextMoves(lines, ['a2a3'])).toEqual([]);
  expect(nextMoves(lines, []).sort()).toEqual(['d2d4', 'e2e4']);
});

test('pickReply', () => {
  expect(pickReply([])).toBeNull();
  expect(pickReply(['a', 'b'], () => 0.99)).toBe('b');
  expect(pickReply(['a', 'b'], () => 0)).toBe('a');
});

test('recordRun / isMastered: dominar exige duas execuções sem erro', () => {
  const o = OPENINGS[0];
  let s = recordRun({}, o.id, true);
  expect(isMastered(s, o)).toBe(false);
  s = recordRun(s, o.id, false);
  expect(isMastered(s, o)).toBe(false);
  s = recordRun(s, o.id, true);
  expect(isMastered(s, o)).toBe(true);
  expect(s[o.id]).toEqual({ runs: 3, clean: 2 });
});

test('nenhuma linha termina numa posição ruim para quem a segue (Stockfish, ±1,5 peão)', async () => {
  let cb: (l: string) => void = () => {};
  const sf = require('stockfish')('lite-single', (l: string) => cb(l));
  const eng = new UciEngine({ send: (c) => sf.processCommand(c), onLine: (f) => { cb = f; } });
  await eng.init();
  for (const o of OPENINGS) {
    for (const l of o.lines) {
      const c = new Chess();
      for (const s of l.san) c.move(s);
      const r = await eng.search(c.fen(), 'depth 12', { 'Skill Level': 20 });
      const cp = r.score && 'cp' in r.score ? r.score.cp : 0;
      expect({ line: `${o.id}/${l.name}`, ok: Math.abs(cp) <= 150, cp }).toEqual({ line: `${o.id}/${l.name}`, ok: true, cp });
    }
  }
  sf.terminate();
});
