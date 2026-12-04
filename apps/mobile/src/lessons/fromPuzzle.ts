import { PUZZLES } from '../puzzles';
import type { LessonStep } from './types';

/**
 * Cria um exercício de lição a partir de um puzzle já verificado pelo Stockfish.
 * Só o primeiro lance é pedido; em "Mate em 1", todos os mates valem.
 */
export function puzzleStep(id: string, text: string, success: string, hint: string): LessonStep {
  const p = PUZZLES.find((x) => x.id === id);
  if (!p) throw new Error(`Puzzle ${id} não existe`);
  const mate = p.theme === 'Mate em 1';
  return {
    text,
    fen: p.fen,
    flip: p.turn === 'b',
    task: { accept: p.accept ?? [p.solution[0]], success, hint, expectMate: mate },
  };
}
