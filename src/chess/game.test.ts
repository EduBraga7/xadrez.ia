import { Game } from './game';

const play = (g: Game, moves: [string, string][]) =>
  moves.forEach(([f, t]) => expect(g.move(f as any, t as any)).not.toBeNull());

test('posição inicial: brancas jogam, peão tem 2 destinos', () => {
  const g = new Game();
  expect(g.turn).toBe('w');
  expect(g.legalTargets('e2').sort()).toEqual(['e3', 'e4']);
  expect(g.status).toEqual({ kind: 'playing', check: false });
});

test('lance ilegal é rejeitado', () => {
  const g = new Game();
  expect(g.move('e2', 'e5')).toBeNull();
  expect(g.move('e7', 'e5')).toBeNull(); // vez das brancas
});

test('mate do pastor', () => {
  const g = new Game();
  play(g, [['e2', 'e4'], ['e7', 'e5'], ['f1', 'c4'], ['b8', 'c6'], ['d1', 'h5'], ['g8', 'f6'], ['h5', 'f7']]);
  expect(g.status).toEqual({ kind: 'checkmate', winner: 'w' });
});

test('roque curto das brancas', () => {
  const g = new Game('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1');
  expect(g.legalTargets('e1')).toEqual(expect.arrayContaining(['g1', 'c1']));
  const m = g.move('e1', 'g1');
  expect(m?.san).toBe('O-O');
});

test('en passant', () => {
  const g = new Game();
  play(g, [['e2', 'e4'], ['a7', 'a6'], ['e4', 'e5'], ['d7', 'd5']]);
  expect(g.legalTargets('e5')).toContain('d6');
  const m = g.move('e5', 'd6');
  expect(m?.flags).toContain('e');
});

test('promoção com escolha da peça', () => {
  const g = new Game('8/P6k/8/8/8/8/8/K7 w - - 0 1');
  expect(g.isPromotion('a7', 'a8')).toBe(true);
  const m = g.move('a7', 'a8', 'n');
  expect(m?.promotion).toBe('n');
});

test('afogamento é empate', () => {
  const g = new Game('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');
  expect(g.status).toEqual({ kind: 'draw', reason: 'stalemate' });
});

test('material insuficiente', () => {
  const g = new Game('8/8/4k3/8/8/4K3/8/8 w - - 0 1');
  expect(g.status).toEqual({ kind: 'draw', reason: 'insufficient' });
});

test('desfazer lance', () => {
  const g = new Game();
  g.move('e2', 'e4');
  g.undo();
  expect(g.turn).toBe('w');
  expect(g.history).toHaveLength(0);
});

test('rei em xeque é localizado', () => {
  const g = new Game('4k3/8/8/8/8/8/4R3/4K3 b - - 0 1');
  expect(g.checkedKingSquare()).toBe('e8');
});
