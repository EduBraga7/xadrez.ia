import { Chess } from 'chess.js';
import type { Opening, OpeningLine } from './repertoire';

/** Converte uma linha em SAN para UCI. Lança erro se algum lance for ilegal. */
export function lineToUci(line: OpeningLine): string[] {
  const c = new Chess();
  return line.san.map((s) => {
    const m = c.move(s);
    return m.lan;
  });
}

/** Lances possíveis (UCI) depois de `played`, considerando todas as linhas que começam assim. */
export function nextMoves(lines: string[][], played: string[]): string[] {
  const out = new Set<string>();
  for (const l of lines) {
    if (l.length > played.length && played.every((u, i) => l[i] === u)) out.add(l[played.length]);
  }
  return [...out];
}

/** Escolhe um lance do adversário entre os possíveis (aleatório; `rnd` injetável para testes). */
export function pickReply(options: string[], rnd: () => number = Math.random): string | null {
  return options.length ? options[Math.floor(rnd() * options.length) % options.length] : null;
}

export type LineRecord = { runs: number; clean: number };
export type OpeningStats = Record<string, LineRecord>;

/** Dominada: duas execuções sem erro. */
export const MASTERED_RUNS = 2;

export function recordRun(stats: OpeningStats, openingId: string, clean: boolean): OpeningStats {
  const prev = stats[openingId] ?? { runs: 0, clean: 0 };
  return { ...stats, [openingId]: { runs: prev.runs + 1, clean: prev.clean + (clean ? 1 : 0) } };
}

export const isMastered = (stats: OpeningStats, o: Opening) => (stats[o.id]?.clean ?? 0) >= MASTERED_RUNS;
