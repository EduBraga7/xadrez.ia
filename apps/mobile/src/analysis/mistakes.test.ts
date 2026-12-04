import { Chess } from 'chess.js';
import type { GameReview, MoveReview } from './analyze';
import { TAG_ADVICE, collectMistakes, summarize, toPuzzle, userColor } from './mistakes';
import type { GameInfo } from './pgn';
import { LESSONS } from '../lessons/lessons';

const START = new Chess().fen();
const move = (p: Partial<MoveReview>): MoveReview => ({
  ply: 1, color: 'w', san: 'a3', uci: 'a2a3', fenBefore: START, fenAfter: START, bestUci: 'e2e4', cpBefore: 0, cpAfter: -300, loss: 25, cls: 'blunder', ...p,
});
const game = (id: string, p: Partial<GameInfo> = {}): GameInfo => ({ id, white: 'Você', black: 'CPU', result: '*', date: '', plies: 2, pgn: '', mine: 'w', ...p });
const review = (moves: MoveReview[]): GameReview => ({
  moves, accuracy: { w: 50, b: 50 }, counts: {} as GameReview['counts'], tags: { w: {}, b: {} },
});

test('só pega erros do usuário, com melhor lance diferente, do mais grave ao mais leve', () => {
  const r = review([
    move({ ply: 1, loss: 12, cls: 'mistake', tag: 'Peça solta' }),
    move({ ply: 2, color: 'b', loss: 40 }), // adversário
    move({ ply: 3, loss: 30, tag: 'Garfo' }),
    move({ ply: 5, loss: 30, cls: 'good' }), // não é erro
    move({ ply: 7, loss: 30, bestUci: 'a2a3' }), // já era o melhor
    move({ ply: 9, loss: 30, bestUci: null }), // sem melhor lance conhecido
  ]);
  const items = collectMistakes([game('g1')], { g1: r });
  expect(items.map((i) => i.ply)).toEqual([3, 1]);
  expect(items[0]).toMatchObject({ id: 'err:g1:3', gameId: 'g1', tag: 'Garfo', turn: 'w', playedSan: 'a3' });
});

test('partidas sem análise ou de cor desconhecida são ignoradas; importadas usam o nome do usuário', () => {
  const r = review([move({ ply: 2, color: 'b' })]);
  expect(collectMistakes([game('x')], {})).toEqual([]);
  expect(collectMistakes([game('y', { mine: null, black: 'Fulano' })], { y: r })).toEqual([]);
  expect(userColor(game('y', { mine: null, black: 'Fulano' }), 'fulano')).toBe('b');
  expect(collectMistakes([game('y', { mine: null, black: 'Fulano' })], { y: r }, 'FULANO')).toHaveLength(1);
});

test('summarize agrupa por tipo e ordena pelo mais frequente; sem rótulo vira "Outros"', () => {
  const items = collectMistakes([game('g')], {
    g: review([
      move({ ply: 1, tag: 'Garfo' }), move({ ply: 3, tag: 'Peça solta' }), move({ ply: 5, tag: 'Peça solta' }), move({ ply: 7 }),
    ]),
  });
  const s = summarize(items);
  expect(s.map((x) => [x.tag, x.count])).toEqual([['Peça solta', 2], ['Garfo', 1], ['Outros', 1]]);
});

test('toPuzzle gera um exercício jogável: lance melhor é legal na posição', () => {
  const [it] = collectMistakes([game('g')], { g: review([move({ tag: 'Garfo' })]) });
  const p = toPuzzle(it);
  expect(p).toMatchObject({ id: 'err:g:1', fen: START, turn: 'w', solution: ['e2e4'], theme: 'Seu erro: Garfo' });
  expect(p.note).toContain('a3');
  const c = new Chess(p.fen);
  expect(c.moves({ verbose: true }).map((m) => m.lan)).toContain(p.solution[0]);
});

test('todo conselho aponta para uma lição que existe', () => {
  for (const [tag, a] of Object.entries(TAG_ADVICE)) {
    if (a.lesson) expect({ tag, ok: LESSONS.some((l) => l.id === a.lesson) }).toEqual({ tag, ok: true });
  }
});
