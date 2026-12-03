import { Chess, PieceSymbol } from 'chess.js';

const VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };

/** Detecta se o lance UCI `uci` (jogável em `fen`) é um garfo: a peça movida ataca 2+ peças valiosas/soltas. */
export function isFork(fen: string, uci: string): boolean {
  const c = new Chess(fen);
  let mv;
  try { mv = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }); } catch { return false; }
  if (!mv || mv.piece === 'k') return false;
  const opp = mv.color === 'w' ? 'b' : 'w';
  let n = 0;
  for (const row of c.board()) {
    for (const p of row) {
      if (!p || p.color !== opp) continue;
      if (!c.attackers(p.square, mv.color).includes(mv.to)) continue;
      if (p.type === 'k') n++;
      else if (VALUE[p.type] > VALUE[mv.piece] || c.attackers(p.square, opp).length === 0) n++;
    }
  }
  return n >= 2;
}

/** Verdadeiro se `uci` captura (em `fen`) uma peça sem nenhuma defesa. */
export function capturesUndefended(fen: string, uci: string): boolean {
  const c = new Chess(fen);
  const to = uci.slice(2, 4) as any;
  const target = c.get(to);
  if (!target) return false;
  return c.attackers(to, target.color).length === 0;
}

/** Verdadeiro se `uci` é uma captura (inclui en passant). */
export function isCapture(fen: string, uci: string): boolean {
  const c = new Chess(fen);
  try {
    const m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    return !!m?.captured;
  } catch { return false; }
}
