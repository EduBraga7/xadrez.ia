import { CoachError, askCoach, endpoint, pingCoach } from './client';
import { moveFacts, pawns, positionFacts, uciToSan } from './facts';
import type { MoveReview } from '../analysis/analyze';

const cfg = { url: 'https://meu.vercel.app', token: 'tok' };
const reply = (status: number, body: any) => async () => ({ ok: status >= 200 && status < 300, status, json: async () => body });

const MOVE: MoveReview = {
  ply: 6, color: 'b', san: 'Nf6', uci: 'g8f6',
  fenBefore: 'rnbqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 5 4'.replace('2n2n2', '2n5'),
  fenAfter: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 6 5',
  bestUci: 'd8e7', replyUci: 'h5f7', cpBefore: 30, cpAfter: -2000, loss: 80.123, cls: 'blunder', tag: 'Mate sofrido',
};

test('endpoint aceita host, URL e URL já completa', () => {
  expect(endpoint('https://a.vercel.app/')).toBe('https://a.vercel.app/api/coach');
  expect(endpoint('https://a.vercel.app/api/coach')).toBe('https://a.vercel.app/api/coach');
});

describe('facts', () => {
  test('uciToSan converte e para no lance ilegal', () => {
    expect(uciToSan('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', ['e2e4', 'e7e5', 'g1f3'])).toEqual(['e4', 'e5', 'Nf3']);
    expect(uciToSan('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', ['e2e4', 'a1a8'])).toEqual(['e4']);
  });
  test('pawns limita e converte mate', () => {
    expect(pawns({ cp: 150 })).toBe(1.5);
    expect(pawns({ cp: 99999 })).toBe(20);
    expect(pawns({ mate: -2 })).toBe(-20);
    expect(pawns(null)).toBe(0);
  });
  test('moveFacts monta os fatos do servidor', () => {
    const f = moveFacts(MOVE);
    expect(f).toMatchObject({ task: 'move_review', playedSan: 'Nf6', playedBy: 'b', cls: 'blunder', tag: 'Mate sofrido', bestSan: 'Qe7', evalBefore: 0.3, evalAfter: -20 });
    expect(f.lossPct).toBe(80.1);
  });
  test('positionFacts', () => {
    const start = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
    expect(positionFacts(start, 'w', 'best', ['e2e4', 'e7e5'], { cp: 30 })).toEqual({
      task: 'position', fen: start, asking: 'w', question: 'best', bestSan: 'e4', lineSan: ['e4', 'e5'], evalPawns: 0.3,
    });
  });
});

describe('askCoach', () => {
  const facts = moveFacts(MOVE);
  test('devolve o texto e envia o token', async () => {
    let seen: any;
    const f = async (url: string, init: any) => { seen = { url, init }; return { ok: true, status: 200, json: async () => ({ text: 'Dica!' }) }; };
    expect(await askCoach(facts, cfg, f)).toBe('Dica!');
    expect(seen.url).toBe('https://meu.vercel.app/api/coach');
    expect(seen.init.headers['x-coach-token']).toBe('tok');
    expect(JSON.parse(seen.init.body).playedSan).toBe('Nf6');
  });
  test('sem configuração: erro claro, sem chamar a rede', async () => {
    const f = jest.fn();
    await expect(askCoach(facts, { url: '', token: '' }, f)).rejects.toThrow('não está configurado');
    expect(f).not.toHaveBeenCalled();
  });
  test.each([
    [401, {}, 'Token do coach incorreto'],
    [429, {}, 'Muitas perguntas'],
    [502, { error: 'Falha ao falar com o Claude.' }, 'Falha ao falar'],
    [500, {}, 'erro 500'],
  ])('status %s', async (status, body, msg) => {
    await expect(askCoach(facts, cfg, reply(status, body))).rejects.toThrow(msg);
  });
  test('recusa do modelo e falha de rede', async () => {
    await expect(askCoach(facts, cfg, reply(200, { text: null, refused: true }))).rejects.toThrow(CoachError);
    await expect(askCoach(facts, cfg, async () => { throw new Error('Network'); })).rejects.toThrow('Sem conexão');
  });
  test('pingCoach usa GET', async () => {
    let method = '';
    await pingCoach(cfg, async (_u, init) => { method = init.method; return { ok: true, status: 200, json: async () => ({ ok: true }) }; });
    expect(method).toBe('GET');
  });
});

describe('nullMoveFen', () => {
  const { nullMoveFen } = require('./facts');
  test('inverte a vez e limpa en passant', () => {
    expect(nullMoveFen('rnbqkbnr/ppp1pppp/8/3pP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 3')).toBe('rnbqkbnr/ppp1pppp/8/3pP3/8/8/PPPP1PPP/RNBQKBNR b KQkq - 0 3');
  });
  test('em xeque: null', () => {
    expect(nullMoveFen('4k3/8/8/8/8/8/4r3/4K3 w - - 0 1')).toBeNull();
  });
});
