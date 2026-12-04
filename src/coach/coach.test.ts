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

describe('modo Gemini (chave no aparelho)', () => {
  const g = { mode: 'gemini' as const, url: '', token: '', geminiKey: 'CHAVE-DE-TESTE-1234567890' };
  const facts = positionFacts('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', 'w', 'best', ['e2e4', 'e7e5'], { cp: 30 });
  const gem = (text: string) => ({ candidates: [{ content: { parts: [{ text }] } }] });

  test('pergunta direto ao Google, com a chave no cabeçalho e não na URL', async () => {
    const calls: any[] = [];
    const f = async (url: string, init: any) => { calls.push({ url, init }); return { ok: true, status: 200, json: async () => gem('Jogue e4 para ocupar o centro.') }; };
    expect(await askCoach(facts, g, f as any)).toBe('Jogue e4 para ocupar o centro.');
    expect(calls[0].url).toContain('generativelanguage.googleapis.com');
    expect(calls[0].url).not.toContain('CHAVE');
    expect(calls[0].init.headers['x-goog-api-key']).toBe(g.geminiKey);
    expect(JSON.parse(calls[0].init.body).contents[0].parts[0].text).toContain('e4');
  });
  test('sem chave: erro claro, sem rede', async () => {
    let called = false;
    await expect(askCoach(facts, { ...g, geminiKey: '' }, (async () => { called = true; return {} as any; }) as any)).rejects.toThrow('chave do Gemini');
    expect(called).toBe(false);
  });
  test.each([[403, 'inválida'], [400, 'inválida'], [429, 'Limite'], [500, 'erro 500']])('status %i vira mensagem amigável', async (status, trecho) => {
    await expect(askCoach(facts, g, reply(status, {}) as any)).rejects.toThrow(trecho);
  });
  test('falha de rede e bloqueio de segurança', async () => {
    await expect(askCoach(facts, g, (async () => { throw new Error('Network request failed'); }) as any)).rejects.toThrow('Sem conexão');
    await expect(askCoach(facts, g, reply(200, { promptFeedback: { blockReason: 'SAFETY' } }) as any)).rejects.toThrow('não pôde responder');
  });
  test('ping lista modelos (sem gastar geração) e valida a chave', async () => {
    const calls: any[] = [];
    await pingCoach(g, (async (u: string, i: any) => { calls.push({ u, i }); return { ok: true, status: 200, json: async () => ({}) }; }) as any);
    expect(calls[0].i.method).toBe('GET');
    expect(calls[0].u).toContain('/models');
    await expect(pingCoach(g, reply(403, {}) as any)).rejects.toThrow('inválida');
  });
  test('o modo servidor continua igual', async () => {
    const f = async (url: string) => ({ ok: true, status: 200, json: async () => ({ text: url }) });
    expect(await askCoach(facts, { ...cfg, mode: 'server' }, f as any)).toBe('https://meu.vercel.app/api/coach');
  });
});
