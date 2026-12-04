import { BACKUP_KEYS, buildBackup, describeBackup, parseBackup } from './backup';

const progress = JSON.stringify({ lessonsDone: ['a', 'b'], puzzles: { p1: {} } });
const games = JSON.stringify([{ id: 'x' }, { id: 'y' }, { id: 'z' }]);

test('ida e volta preserva os dados e ignora chaves de fora (como a chave do coach)', () => {
  const text = buildBackup({ 'xadrez.progress.v1': progress, 'xadrez.games.v1': games, 'xadrez.coach.v1': 'SEGREDO', 'xadrez.review.v1.x': '{}' }, new Date('2026-12-04T10:00:00Z'));
  expect(text).not.toContain('SEGREDO');
  expect(text).not.toContain('review');
  const r = parseBackup(text);
  expect(r).toEqual({ ok: true, createdAt: '2026-12-04T10:00:00.000Z', data: { 'xadrez.progress.v1': progress, 'xadrez.games.v1': games } });
  if (r.ok) expect(describeBackup(r.data)).toBe('2 lição(ões) concluída(s), 1 puzzle(s) treinado(s), 3 partida(s)');
});

test('o usuário do chess.com é texto puro e entra no backup', () => {
  const r = parseBackup(buildBackup({ 'xadrez.chesscom.user': 'fulano' }));
  expect(r).toMatchObject({ ok: true, data: { 'xadrez.chesscom.user': 'fulano' } });
});

test('rejeita texto inválido, de outro app, de versão futura, vazio ou corrompido', () => {
  expect(parseBackup('não é json')).toMatchObject({ ok: false });
  expect(parseBackup('{"app":"outro","version":1,"data":{}}')).toMatchObject({ ok: false, error: expect.stringContaining('não é um backup do Xadrez IA') });
  expect(parseBackup('{"app":"xadrez-ia","version":99,"data":{"xadrez.games.v1":"[]"}}')).toMatchObject({ ok: false, error: expect.stringContaining('mais nova') });
  expect(parseBackup('{"app":"xadrez-ia","version":1,"data":{}}')).toMatchObject({ ok: false, error: expect.stringContaining('nenhum dado') });
  expect(parseBackup('{"app":"xadrez-ia","version":1,"data":{"xadrez.games.v1":"[quebrado"}}')).toMatchObject({ ok: false, error: expect.stringContaining('xadrez.games.v1') });
  expect(parseBackup('{"app":"xadrez-ia","version":1,"data":{"xadrez.games.v1":5}}')).toMatchObject({ ok: false });
});

test('chaves desconhecidas no backup são descartadas (não grava lixo no aparelho)', () => {
  const r = parseBackup(JSON.stringify({ app: 'xadrez-ia', version: 1, createdAt: '', data: { 'xadrez.games.v1': '[]', 'outra.coisa': 'x', 'xadrez.coach.v1': '{"geminiKey":"k"}' } }));
  expect(r).toMatchObject({ ok: true, data: { 'xadrez.games.v1': '[]' } });
  if (r.ok) expect(Object.keys(r.data)).toEqual(['xadrez.games.v1']);
});

test('as chaves do backup são as mesmas usadas pelo app', () => {
  expect([...BACKUP_KEYS]).toEqual(expect.arrayContaining(['xadrez.progress.v1', 'xadrez.games.v1', 'xadrez.settings.v1']));
});
