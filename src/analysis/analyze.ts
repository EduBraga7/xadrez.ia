import { Chess } from 'chess.js';
import type { Score } from '../engine/uci';
import { replay } from './pgn';
import { capturesUndefended, isCapture, isFork } from './themes';

export type MoveClass = 'best' | 'good' | 'inaccuracy' | 'mistake' | 'blunder';
export type Tag = 'Peça solta' | 'Garfo' | 'Mate sofrido' | 'Oportunidade perdida' | 'Perdeu vantagem';
export type Side = 'w' | 'b';

export type Evaluation = { score: Score | null; bestMove: string | null };
export type SearchFn = (fen: string) => Promise<Evaluation>;

export type MoveReview = {
  ply: number;
  color: Side;
  san: string;
  uci: string;
  fenBefore: string;
  fenAfter: string;
  /** Melhor lance do motor na posição antes do lance (UCI). */
  bestUci: string | null;
  /** Melhor resposta do adversário depois do lance jogado (UCI). */
  replyUci?: string | null;
  /** Pontuação (perspectiva das brancas) antes e depois, em centipeões (mate = ±2000). */
  cpBefore: number;
  cpAfter: number;
  /** Chance de vitória perdida (pontos percentuais, ≥ 0). */
  loss: number;
  cls: MoveClass;
  tag?: Tag;
};

export type GameReview = {
  moves: MoveReview[];
  accuracy: Record<Side, number>;
  counts: Record<Side, Record<MoveClass, number>>;
  tags: Record<Side, Partial<Record<Tag, number>>>;
};

const MATE_CP = 2000;

export function scoreToCp(s: Score | null): number {
  if (!s) return 0;
  if ('mate' in s) return s.mate > 0 ? MATE_CP : -MATE_CP;
  return Math.max(-MATE_CP, Math.min(MATE_CP, s.cp));
}

/** Chance de vitória das brancas (0–100), curva usada pelo Lichess. */
export function winPercent(cpWhite: number): number {
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cpWhite)) - 1);
}

const forSide = (cpWhite: number, side: Side) => (side === 'w' ? winPercent(cpWhite) : 100 - winPercent(cpWhite));

export function classify(loss: number, playedBest: boolean): MoveClass {
  if (loss < 2) return playedBest ? 'best' : 'good';
  if (loss < 5) return 'good';
  if (loss < 10) return 'inaccuracy';
  if (loss < 20) return 'mistake';
  return 'blunder';
}

/** Precisão estilo Lichess a partir da perda média de chance de vitória. */
export function accuracyFromLosses(losses: number[]): number {
  if (!losses.length) return 100;
  const acc = losses.map((l) => Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * l) - 3.1669)));
  return acc.reduce((a, b) => a + b, 0) / acc.length;
}

function emptyCounts(): Record<MoveClass, number> {
  return { best: 0, good: 0, inaccuracy: 0, mistake: 0, blunder: 0 };
}

/** Explica o erro com um rótulo simples (ou undefined, se não houver padrão claro). */
function tagMistake(m: Omit<MoveReview, 'tag'>, bestReplyUci: string | null, cpAfter: number): Tag | undefined {
  const opp: Side = m.color === 'w' ? 'b' : 'w';
  if (Math.abs(cpAfter) >= MATE_CP && (cpAfter > 0 ? 'w' : 'b') === opp) return 'Mate sofrido';
  if (bestReplyUci) {
    if (isFork(m.fenAfter, bestReplyUci)) return 'Garfo';
    if (isCapture(m.fenAfter, bestReplyUci) && capturesUndefended(m.fenAfter, bestReplyUci)) return 'Peça solta';
  }
  if (m.bestUci && m.bestUci !== m.uci) {
    const winBefore = forSide(m.cpBefore, m.color);
    if (Math.abs(m.cpBefore) >= MATE_CP || isCapture(m.fenBefore, m.bestUci) || winBefore > 65) return winBefore > 65 ? 'Perdeu vantagem' : 'Oportunidade perdida';
  }
  return undefined;
}

/**
 * Analisa uma partida inteira. `search` avalia uma posição (score da perspectiva das brancas);
 * é chamada uma vez por posição, em ordem. `onProgress(done, total)` é chamado a cada posição.
 */
export async function analyzeGame(
  pgn: string,
  search: SearchFn,
  onProgress?: (done: number, total: number) => void,
  shouldStop?: () => boolean,
): Promise<GameReview | null> {
  const { fens, sans, ucis } = replay(pgn);
  const evals: Evaluation[] = [];

  for (let i = 0; i < fens.length; i++) {
    if (shouldStop?.()) return null;
    const c = new Chess(fens[i]);
    if (c.isCheckmate()) {
      evals.push({ score: null, bestMove: null }); // cp() trata o mate
    } else if (c.isGameOver()) {
      evals.push({ score: { cp: 0 }, bestMove: null });
    } else {
      evals.push(await search(fens[i]));
    }
    onProgress?.(i + 1, fens.length);
  }

  const cp = (i: number): number => {
    const c = new Chess(fens[i]);
    if (c.isCheckmate()) return c.turn() === 'w' ? -MATE_CP : MATE_CP; // vez de quem está em mate perde
    return scoreToCp(evals[i].score);
  };

  const moves: MoveReview[] = [];
  const losses: Record<Side, number[]> = { w: [], b: [] };
  const counts: Record<Side, Record<MoveClass, number>> = { w: emptyCounts(), b: emptyCounts() };
  const tags: Record<Side, Partial<Record<Tag, number>>> = { w: {}, b: {} };

  for (let i = 0; i < ucis.length; i++) {
    const color: Side = new Chess(fens[i]).turn();
    const cpBefore = cp(i);
    const cpAfter = cp(i + 1);
    const loss = Math.max(0, forSide(cpBefore, color) - forSide(cpAfter, color));
    const bestUci = evals[i].bestMove;
    const cls = classify(loss, bestUci === ucis[i]);
    const replyUci = evals[i + 1]?.bestMove ?? null;
    const base = { ply: i + 1, color, san: sans[i], uci: ucis[i], fenBefore: fens[i], fenAfter: fens[i + 1], bestUci, replyUci, cpBefore, cpAfter, loss, cls };
    let tag: Tag | undefined;
    if (cls === 'mistake' || cls === 'blunder') {
      tag = tagMistake(base, replyUci, cpAfter);
      if (tag) tags[color][tag] = (tags[color][tag] ?? 0) + 1;
    }
    moves.push({ ...base, tag });
    losses[color].push(loss);
    counts[color][cls]++;
  }

  return { moves, accuracy: { w: accuracyFromLosses(losses.w), b: accuracyFromLosses(losses.b) }, counts, tags };
}

export const CLASS_LABEL: Record<MoveClass, string> = {
  best: 'Melhor', good: 'Bom', inaccuracy: 'Imprecisão', mistake: 'Erro', blunder: 'Erro grave',
};
