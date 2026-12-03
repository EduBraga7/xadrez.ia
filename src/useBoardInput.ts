import { useReducer, useState } from 'react';
import { Game, PromotionPiece, Square } from './chess/game';

export type PendingPromotion = { from: Square; to: Square } | null;

/**
 * Lógica de toque no tabuleiro compartilhada entre lições e puzzles.
 * `onMove` recebe o lance em UCI (já com a promoção) DEPOIS de ele ser jogado em `game`
 * e deve retornar `false` se o lance precisa ser desfeito.
 */
export function useBoardInput(game: Game, enabled: boolean, onMove: (uci: string) => boolean | void) {
  const [, rerender] = useReducer((n: number) => n + 1, 0);
  const [selected, setSelected] = useState<Square | null>(null);
  const [pending, setPending] = useState<PendingPromotion>(null);

  const targets = selected && enabled ? game.legalTargets(selected) : [];

  function play(from: Square, to: Square, promo?: PromotionPiece) {
    const m = game.move(from, to, promo ?? 'q');
    setSelected(null);
    if (!m) return;
    const keep = onMove(m.lan);
    if (keep === false) game.undo();
    rerender();
  }

  function onPressSquare(sq: Square) {
    if (!enabled) return;
    if (selected && targets.includes(sq)) {
      if (game.isPromotion(selected, sq)) setPending({ from: selected, to: sq });
      else play(selected, sq);
      return;
    }
    const piece = game.board.flat().find((p) => p && p.square === sq);
    setSelected(piece && piece.color === game.turn ? sq : null);
  }

  function choosePromotion(p: PromotionPiece) {
    if (pending) play(pending.from, pending.to, p);
    setPending(null);
  }

  return { selected, targets, pending, onPressSquare, choosePromotion, rerender, clearSelection: () => setSelected(null) };
}
