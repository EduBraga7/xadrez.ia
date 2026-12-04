import { Chess } from 'chess.js';
import type { LessonStep } from './types';

/** Joga lances UCI a partir de `fen` (padrão: posição inicial) e devolve a FEN final. Lance ilegal lança erro. */
export function playUci(moves: string[], fen?: string): string {
  const c = fen ? new Chess(fen) : new Chess();
  for (const u of moves) c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
  return c.fen();
}

/** Posição inicial de um passo da lição. */
export function stepFen(step: Pick<LessonStep, 'fen' | 'after'>): string {
  return step.fen ?? playUci(step.after ?? []);
}
