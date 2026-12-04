import { ADAPTIVE_MAX, ADAPTIVE_MIN, applyResult, levelForRating, nextRating } from './adaptive';
import { LEVELS } from './levels';

jest.mock('@react-native-async-storage/async-storage', () => ({ getItem: jest.fn(), setItem: jest.fn() }));

describe('bot adaptativo', () => {
  test('nos pontos dos níveis fixos usa os mesmos parâmetros', () => {
    for (const l of LEVELS) {
      const a = levelForRating(l.approxElo);
      expect([a.skill, a.depth, a.movetime]).toEqual([l.skill, l.depth, l.movetime]);
    }
  });
  test('entre dois níveis fica no meio', () => {
    const a = levelForRating(700);
    expect(a.skill).toBeGreaterThanOrEqual(1);
    expect(a.skill).toBeLessThanOrEqual(3);
    expect(a.approxElo).toBe(700);
  });
  test('rating fora da faixa é limitado', () => {
    expect(levelForRating(0).approxElo).toBe(ADAPTIVE_MIN);
    expect(levelForRating(9999).approxElo).toBe(ADAPTIVE_MAX);
  });
  test('vitória sobe, derrota desce, empate mantém', () => {
    expect(nextRating(1000, 1, 20)).toBeGreaterThan(1000);
    expect(nextRating(1000, 0, 20)).toBeLessThan(1000);
    expect(nextRating(1000, 0.5, 20)).toBe(1000);
  });
  test('passo maior nas primeiras partidas', () => {
    expect(nextRating(1000, 1, 0) - 1000).toBeGreaterThan(nextRating(1000, 1, 30) - 1000);
  });
  test('applyResult conta o placar', () => {
    const s = applyResult(applyResult({ rating: 600, games: 0, wins: 0, draws: 0, losses: 0 }, 1), 0);
    expect(s).toMatchObject({ games: 2, wins: 1, losses: 1, draws: 0 });
  });
});
