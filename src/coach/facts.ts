import { Chess } from 'chess.js';
import type { GameReview, MoveReview } from '../analysis/analyze';
import type { Score } from '../engine/uci';

/** Fatos enviados ao servidor do coach (espelha server/src/prompt.ts). */
export type MoveFacts = {
  task: 'move_review';
  fen: string;
  playedSan: string;
  playedBy: 'w' | 'b';
  cls: MoveReview['cls'];
  lossPct: number;
  bestSan?: string;
  replySan?: string;
  evalBefore: number;
  evalAfter: number;
  tag?: string;
};

export type PositionFacts = {
  task: 'position';
  fen: string;
  asking: 'w' | 'b';
  question: 'best' | 'threat';
  bestSan?: string;
  lineSan?: string[];
  evalPawns: number;
};

export type GameSummaryFacts = {
  task: 'game_summary';
  fen: string;
  player: 'w' | 'b';
  result: 'win' | 'loss' | 'draw';
  accuracy: number;
  counts: { inaccuracy: number; mistake: number; blunder: number };
  moments: { moveNo: number; san: string; cls: MoveReview['cls']; bestSan?: string; tag?: string }[];
};

/** Resume a partida analisada: os 3 lances do aluno que mais custaram, na ordem em que aconteceram. */
export function gameSummaryFacts(review: GameReview, player: 'w' | 'b', result: GameSummaryFacts['result'], finalFen: string): GameSummaryFacts {
  const bad = review.moves
    .filter((m) => m.color === player && (m.cls === 'inaccuracy' || m.cls === 'mistake' || m.cls === 'blunder'))
    .sort((a, b) => b.loss - a.loss)
    .slice(0, 3)
    .sort((a, b) => a.ply - b.ply);
  const c = review.counts[player];
  return {
    task: 'game_summary',
    fen: finalFen,
    player,
    result,
    accuracy: Math.round(review.accuracy[player] * 10) / 10,
    counts: { inaccuracy: c.inaccuracy, mistake: c.mistake, blunder: c.blunder },
    moments: bad.map((m) => ({
      moveNo: Math.ceil(m.ply / 2),
      san: m.san,
      cls: m.cls,
      bestSan: m.bestUci && m.cls !== 'best' ? uciToSan(m.fenBefore, [m.bestUci])[0] : undefined,
      tag: m.tag,
    })),
  };
}

/** Converte uma sequência de lances UCI em SAN, parando no primeiro lance ilegal. */
export function uciToSan(fen: string, ucis: string[], max = 6): string[] {
  const c = new Chess(fen);
  const out: string[] = [];
  for (const u of ucis.slice(0, max)) {
    try {
      const m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
      out.push(m.san);
    } catch { break; }
  }
  return out;
}

/** Pontuação em peões (perspectiva das brancas); mate vira ±20. */
export function pawns(score: Score | null): number {
  if (!score) return 0;
  if ('mate' in score) return score.mate > 0 ? 20 : -20;
  return Math.max(-20, Math.min(20, score.cp / 100));
}

const round1 = (n: number) => Math.round(n * 10) / 10;

export function moveFacts(m: MoveReview): MoveFacts {
  const bestSan = m.bestUci ? uciToSan(m.fenBefore, [m.bestUci])[0] : undefined;
  const replySan = m.replyUci ? uciToSan(m.fenAfter, [m.replyUci])[0] : undefined;
  return {
    task: 'move_review',
    fen: m.fenBefore,
    playedSan: m.san,
    playedBy: m.color,
    cls: m.cls,
    lossPct: Math.round(m.loss * 10) / 10,
    bestSan,
    replySan,
    evalBefore: round1(Math.max(-20, Math.min(20, m.cpBefore / 100))),
    evalAfter: round1(Math.max(-20, Math.min(20, m.cpAfter / 100))),
    tag: m.tag,
  };
}

/**
 * Posição "se quem joga passasse a vez": mostra o que o adversário ameaça.
 * Retorna null se quem joga está em xeque (a ameaça é o próprio xeque).
 */
export function nullMoveFen(fen: string): string | null {
  const c = new Chess(fen);
  if (c.inCheck()) return null;
  const parts = fen.split(' ');
  parts[1] = parts[1] === 'w' ? 'b' : 'w';
  parts[3] = '-'; // sem en passant
  const flipped = parts.join(' ');
  try {
    const t = new Chess(flipped);
    return t.isGameOver() ? null : flipped;
  } catch { return null; }
}

/** `lineFen` é a posição de onde `pv` parte (a original, ou a de nullMoveFen nas ameaças). */
export function positionFacts(fen: string, asking: 'w' | 'b', question: 'best' | 'threat', pv: string[], score: Score | null, lineFen: string = fen): PositionFacts {
  const line = uciToSan(lineFen, pv);
  return { task: 'position', fen, asking, question, bestSan: line[0], lineSan: line.length ? line : undefined, evalPawns: round1(pawns(score)) };
}
