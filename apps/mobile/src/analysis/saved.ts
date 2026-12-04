import { GameInfo, parseGame } from './pgn';

export type Outcome = 'win' | 'loss' | 'draw' | 'open' | 'unknown';

export const newGameId = () => `p${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;

/** Monta o registro de uma partida jogada no app. Retorna null se ainda não houve lances. */
export function playedGameInfo(pgn: string, id: string, mine: 'w' | 'b' | null, now = Date.now()): GameInfo | null {
  const info = parseGame(pgn);
  if (!info) return null;
  return { ...info, id, source: 'played', mine, savedAt: now };
}

/** Resultado do ponto de vista do usuário (quando se sabe quem ele é). */
export function outcome(g: GameInfo): Outcome {
  if (g.result === '*') return 'open';
  if (g.result === '1/2-1/2') return 'draw';
  if (!g.mine) return 'unknown';
  const whiteWon = g.result === '1-0';
  return (g.mine === 'w') === whiteWon ? 'win' : 'loss';
}

export const OUTCOME_LABEL: Record<Outcome, string> = {
  win: 'Vitória', loss: 'Derrota', draw: 'Empate', open: 'Não terminada', unknown: '',
};

/** Substitui (mesmo id) ou insere no topo; limita o total. Devolve a lista nova. */
export function upsert(list: GameInfo[], g: GameInfo, max: number): GameInfo[] {
  const rest = list.filter((x) => x.id !== g.id);
  return [g, ...rest].slice(0, max);
}
