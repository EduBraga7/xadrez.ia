import { UciEngine } from '../engine/uci';
import { accuracyFromLosses, analyzeGame, classify, scoreToCp, winPercent } from './analyze';
import { fetchRecentGames, parseArchives, parseMonthGames, validUsername } from './chesscom';
import { parseGame, parseGames, replay, splitPgns } from './pgn';
import { capturesUndefended, isFork } from './themes';

jest.setTimeout(240000);

const SCHOLAR = '[Event "Teste"]\n[White "Ana"]\n[Black "Beto"]\n[Result "1-0"]\n[UTCDate "2026.12.01"]\n\n1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0';
const FOOLS = '[Event "Teste2"]\n[White "Ana"]\n[Black "Beto"]\n[Result "0-1"]\n\n1. f3 e5 2. g4 Qh4# 0-1';
const CHESSCOM = '[Event "Live Chess"]\n[White "eduardo"]\n[Black "rival"]\n[Result "1-0"]\n\n1. e4 {[%clk 0:03:00]} 1... e5 {[%clk 0:03:00]} 2. Nf3 {[%clk 0:02:59.9]} 2... Nc6 1-0';

describe('pgn', () => {
  test('parseGame lê cabeçalhos e lances', () => {
    expect(parseGame(SCHOLAR)).toMatchObject({ white: 'Ana', black: 'Beto', result: '1-0', date: '2026-12-01', plies: 7 });
  });
  test('PGN inválido ou vazio vira null', () => {
    expect(parseGame('lixo qualquer')).toBeNull();
    expect(parseGame('')).toBeNull();
  });
  test('várias partidas coladas juntas', () => {
    expect(splitPgns(`${SCHOLAR}\n\n${FOOLS}`)).toHaveLength(2);
    expect(parseGames(`lixo\n\n${SCHOLAR}\n\n${FOOLS}`)).toHaveLength(2);
  });
  test('comentários de relógio do chess.com são ignorados', () => {
    expect(parseGame(CHESSCOM)?.plies).toBe(4);
  });
  test('replay devolve n+1 posições', () => {
    const r = replay(SCHOLAR);
    expect(r.fens).toHaveLength(8);
    expect(r.ucis[r.ucis.length - 1]).toBe('h5f7');
  });
});

describe('chess.com', () => {
  test('parse de arquivos e partidas', () => {
    expect(parseArchives({ archives: ['a', 'b'] })).toEqual(['a', 'b']);
    expect(parseArchives({})).toEqual([]);
    expect(parseMonthGames({ games: [{ pgn: 'x' }, { nada: 1 }, { pgn: 'y' }] })).toEqual(['x', 'y']);
  });
  test('validUsername', () => {
    expect(validUsername('edu_braga')).toBe(true);
    expect(validUsername('a b')).toBe(false);
    expect(validUsername('')).toBe(false);
  });
  test('fetchRecentGames pega as mais novas primeiro e trata 404', async () => {
    const urls: string[] = [];
    const fake = async (url: string) => {
      urls.push(url);
      if (url.endsWith('/games/archives')) return { ok: true, status: 200, json: async () => ({ archives: ['https://x/2026/10', 'https://x/2026/11'] }) };
      const n = url.endsWith('11') ? ['n1', 'n2'] : ['o1'];
      return { ok: true, status: 200, json: async () => ({ games: n.map((pgn) => ({ pgn })) }) };
    };
    expect(await fetchRecentGames('Eduardo', fake, 3)).toEqual(['n2', 'n1', 'o1']);
    expect(urls[0]).toContain('/eduardo/games/archives');
    const nf = async () => ({ ok: false, status: 404, json: async () => ({}) });
    await expect(fetchRecentGames('ninguem', nf)).rejects.toThrow('não encontrado');
    await expect(fetchRecentGames('a b', fake)).rejects.toThrow('inválido');
  });
});

describe('análise (lógica pura)', () => {
  test('winPercent e scoreToCp', () => {
    expect(winPercent(0)).toBeCloseTo(50);
    expect(winPercent(300)).toBeGreaterThan(70);
    expect(scoreToCp({ mate: -3 })).toBe(-2000);
    expect(scoreToCp({ cp: 5000 })).toBe(2000);
  });
  test('classify por perda', () => {
    expect(classify(0, true)).toBe('best');
    expect(classify(1, false)).toBe('good');
    expect(classify(7, false)).toBe('inaccuracy');
    expect(classify(15, false)).toBe('mistake');
    expect(classify(40, false)).toBe('blunder');
  });
  test('precisão cai com perdas maiores', () => {
    expect(accuracyFromLosses([0, 0])).toBeGreaterThan(95);
    expect(accuracyFromLosses([30, 30])).toBeLessThan(40);
  });
  test('taticas: garfo e peça solta', () => {
    expect(isFork('q3k3/8/8/3N4/8/8/8/4K3 w - - 0 1', 'd5c7')).toBe(true);
    expect(capturesUndefended('4k3/8/8/4n3/8/8/8/4RK2 w - - 0 1', 'e1e5')).toBe(true);
  });
});

describe('análise com Stockfish real', () => {
  let eng: UciEngine; let sf: any;
  beforeAll(async () => {
    let cb: (l: string) => void = () => {};
    sf = require('stockfish')('lite-single', (l: string) => cb(l));
    eng = new UciEngine({ send: (c) => sf.processCommand(c), onLine: (f) => { cb = f; } });
    await eng.init();
  });
  afterAll(() => sf.terminate());
  const search = async (fen: string) => {
    const r = await eng.search(fen, 'depth 10', { 'Skill Level': 20 });
    return { score: r.score, bestMove: r.bestMove };
  };

  test('mate do pastor: 3...Nf6 é erro grave e leva "Mate sofrido"', async () => {
    const progress: number[] = [];
    const rev = (await analyzeGame(SCHOLAR, search, (d) => progress.push(d)))!;
    expect(progress[progress.length - 1]).toBe(8);
    const nf6 = rev.moves[5];
    expect(nf6.san).toBe('Nf6');
    expect(nf6.cls).toBe('blunder');
    expect(nf6.tag).toBe('Mate sofrido');
    expect(rev.moves[6].cls).toBe('best'); // Qxf7#
    expect(rev.accuracy.b).toBeLessThan(rev.accuracy.w);
    expect(rev.counts.b.blunder).toBeGreaterThanOrEqual(1);
    expect(rev.tags.b['Mate sofrido']).toBe(1);
  });

  test('mate do louco: 2.g4 é erro grave das brancas', async () => {
    const rev = (await analyzeGame(FOOLS, search))!;
    const g4 = rev.moves.find((m) => m.san === 'g4')!;
    expect(g4.cls).toBe('blunder');
    expect(rev.moves.find((m) => m.san === 'Qh4#')!.cls).toBe('best');
  });

  test('pode ser interrompida', async () => {
    let n = 0;
    expect(await analyzeGame(SCHOLAR, search, undefined, () => ++n > 2)).toBeNull();
  });
});

describe('partidas salvas', () => {
  const { playedGameInfo, outcome, upsert } = require('./saved');
  const { Game } = require('../chess/game');

  test('PGN de uma partida jogada no app volta como GameInfo', () => {
    const g = new Game();
    g.move('e2', 'e4'); g.move('e7', 'e5'); g.move('d1', 'h5'); g.move('b8', 'c6');
    g.move('f1', 'c4'); g.move('g8', 'f6'); g.move('h5', 'f7');
    expect(g.result).toBe('1-0');
    const pgn = g.pgn({ White: 'Você', Black: 'Aprendiz', Result: g.result, Date: '2026.12.04' });
    const info = playedGameInfo(pgn, 'p1', 'w', 123);
    expect(info).toMatchObject({ id: 'p1', white: 'Você', black: 'Aprendiz', result: '1-0', plies: 7, source: 'played', mine: 'w', savedAt: 123 });
    expect(outcome(info)).toBe('win');
    expect(replay(info.pgn).sans).toHaveLength(7);
  });
  test('sem lances não há o que salvar', () => {
    expect(playedGameInfo(new Game().pgn({ White: 'a', Black: 'b' }), 'p2', 'w')).toBeNull();
  });
  test('resultado do ponto de vista do usuário', () => {
    const base = { id: 'x', white: 'a', black: 'b', date: '', plies: 2, pgn: '' };
    expect(outcome({ ...base, result: '0-1', mine: 'w' })).toBe('loss');
    expect(outcome({ ...base, result: '0-1', mine: 'b' })).toBe('win');
    expect(outcome({ ...base, result: '1/2-1/2', mine: 'b' })).toBe('draw');
    expect(outcome({ ...base, result: '*', mine: 'b' })).toBe('open');
    expect(outcome({ ...base, result: '1-0' })).toBe('unknown');
  });
  test('upsert substitui pelo id e respeita o limite', () => {
    const mk = (id: string) => ({ id, white: '', black: '', result: '*', date: '', plies: 1, pgn: id });
    expect(upsert([mk('a'), mk('b')], mk('b'), 10).map((g: any) => g.id)).toEqual(['b', 'a']);
    expect(upsert([mk('a'), mk('b')], mk('c'), 2).map((g: any) => g.id)).toEqual(['c', 'a']);
  });
});
