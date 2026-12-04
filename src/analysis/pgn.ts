import { Chess } from 'chess.js';

export type GameInfo = {
  id: string;
  white: string;
  black: string;
  /** "1-0", "0-1", "1/2-1/2" ou "*". */
  result: string;
  date: string;
  plies: number;
  pgn: string;
  /** Jogada aqui no app ('played') ou importada ('imported'). Ausente = importada. */
  source?: 'played' | 'imported';
  /** Cor do usuário numa partida jogada aqui contra o computador. */
  mine?: 'w' | 'b' | null;
  /** Quando foi salva/atualizada (ms). */
  savedAt?: number;
};

/** Hash simples e estável (djb2) para identificar a partida. */
export function hashId(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

/** Separa um texto com várias partidas PGN. */
export function splitPgns(text: string): string[] {
  const t = text.replace(/\r\n?/g, '\n').trim();
  if (!t) return [];
  return t.split(/\n\s*\n(?=\[Event )/).map((s) => s.trim()).filter(Boolean);
}

/** Lê uma partida; retorna null se o PGN for inválido ou vazio. */
export function parseGame(pgn: string): GameInfo | null {
  try {
    const c = new Chess();
    c.loadPgn(pgn);
    const plies = c.history().length;
    if (plies === 0) return null;
    const h = c.header();
    return {
      id: hashId(pgn),
      white: h.White ?? 'Brancas',
      black: h.Black ?? 'Pretas',
      result: h.Result ?? '*',
      date: (h.UTCDate ?? h.Date ?? '').replace(/\./g, '-'),
      plies,
      pgn,
    };
  } catch {
    return null;
  }
}

export function parseGames(text: string): GameInfo[] {
  return splitPgns(text).map(parseGame).filter((g): g is GameInfo => g !== null);
}

export type Replay = { fens: string[]; sans: string[]; ucis: string[] };

/** Posições (n+1), lances em SAN e UCI. Partidas que começam de FEN customizado são suportadas. */
export function replay(pgn: string): Replay {
  const c = new Chess();
  c.loadPgn(pgn);
  const moves = c.history({ verbose: true });
  const start = c.header().FEN;
  const g = start ? new Chess(start) : new Chess();
  const fens = [g.fen()];
  const sans: string[] = [];
  const ucis: string[] = [];
  for (const m of moves) {
    g.move(m.san);
    fens.push(g.fen());
    sans.push(m.san);
    ucis.push(m.lan);
  }
  return { fens, sans, ucis };
}
