import { Chess, Move, PieceSymbol, Color, Square } from 'chess.js';

export type { Square, PieceSymbol, Color };

export type GameStatus =
  | { kind: 'playing'; check: boolean }
  | { kind: 'checkmate'; winner: Color }
  | { kind: 'draw'; reason: 'stalemate' | 'insufficient' | 'repetition' | 'fifty-moves' };

const VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };

export type PromotionPiece = 'q' | 'r' | 'b' | 'n';

/** Wrapper em volta do chess.js com a API que a UI precisa. */
export class Game {
  private chess: Chess;

  constructor(fen?: string) {
    this.chess = fen ? new Chess(fen) : new Chess();
  }

  get turn(): Color {
    return this.chess.turn();
  }

  get fen(): string {
    return this.chess.fen();
  }

  /** Matriz 8x8, linha 0 = fileira 8. */
  get board() {
    return this.chess.board();
  }

  get history(): Move[] {
    return this.chess.history({ verbose: true });
  }

  get lastMove(): Move | undefined {
    const h = this.history;
    return h[h.length - 1];
  }

  /** Casas de destino legais para a peça em `from`. */
  legalTargets(from: Square): Square[] {
    return this.chess.moves({ square: from, verbose: true }).map((m) => m.to);
  }

  /** Verdadeiro se mover from->to é uma promoção de peão. */
  isPromotion(from: Square, to: Square): boolean {
    return this.chess
      .moves({ square: from, verbose: true })
      .some((m) => m.to === to && m.promotion !== undefined);
  }

  /** Executa o lance; retorna o Move ou null se ilegal. */
  move(from: Square, to: Square, promotion: PromotionPiece = 'q'): Move | null {
    try {
      return this.chess.move({ from, to, promotion });
    } catch {
      return null;
    }
  }

  /** PGN da partida (com cabeçalhos) para guardar e analisar depois. */
  pgn(headers: Record<string, string>): string {
    for (const [k, v] of Object.entries(headers)) this.chess.setHeader(k, v);
    return this.chess.pgn();
  }

  /** Resultado PGN: "1-0", "0-1", "1/2-1/2" ou "*" (em andamento/abandonada). */
  get result(): string {
    const s = this.status;
    if (s.kind === 'checkmate') return s.winner === 'w' ? '1-0' : '0-1';
    return s.kind === 'draw' ? '1/2-1/2' : '*';
  }

  undo(): Move | null {
    return this.chess.undo();
  }

  /** Casa do rei em xeque, se houver. */
  checkedKingSquare(): Square | null {
    if (!this.chess.inCheck()) return null;
    const color = this.chess.turn();
    for (const row of this.chess.board()) {
      for (const p of row) {
        if (p && p.type === 'k' && p.color === color) return p.square;
      }
    }
    return null;
  }

  /**
   * Peças de `color` (exceto o rei) que estão em perigo: atacadas e sem defesa,
   * ou atacadas por uma peça de menor valor que elas.
   */
  threatenedPieces(color: Color): Square[] {
    const opp: Color = color === 'w' ? 'b' : 'w';
    const out: Square[] = [];
    for (const row of this.chess.board()) {
      for (const p of row) {
        if (!p || p.color !== color || p.type === 'k') continue;
        const attackers = this.chess.attackers(p.square, opp);
        if (attackers.length === 0) continue;
        const defended = this.chess.attackers(p.square, color).length > 0;
        const cheapest = Math.min(...attackers.map((a) => VALUE[this.chess.get(a)!.type]));
        if (!defended || cheapest < VALUE[p.type]) out.push(p.square);
      }
    }
    return out;
  }

  get status(): GameStatus {
    const c = this.chess;
    if (c.isCheckmate()) return { kind: 'checkmate', winner: c.turn() === 'w' ? 'b' : 'w' };
    if (c.isStalemate()) return { kind: 'draw', reason: 'stalemate' };
    if (c.isInsufficientMaterial()) return { kind: 'draw', reason: 'insufficient' };
    if (c.isThreefoldRepetition()) return { kind: 'draw', reason: 'repetition' };
    if (c.isDrawByFiftyMoves()) return { kind: 'draw', reason: 'fifty-moves' };
    return { kind: 'playing', check: c.inCheck() };
  }
}
