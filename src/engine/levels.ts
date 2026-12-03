/** Níveis de dificuldade. Os Elo são apenas aproximados, para dar uma ideia ao jogador. */
export type Level = {
  id: number;
  name: string;
  approxElo: number;
  /** Opção UCI "Skill Level" (0–20). */
  skill: number;
  /** Profundidade máxima de busca. */
  depth: number;
  /** Tempo máximo por lance em ms. */
  movetime: number;
};

export const LEVELS: Level[] = [
  { id: 1, name: 'Aprendiz', approxElo: 400, skill: 0, depth: 1, movetime: 100 },
  { id: 2, name: 'Iniciante', approxElo: 600, skill: 1, depth: 2, movetime: 150 },
  { id: 3, name: 'Casual', approxElo: 800, skill: 3, depth: 3, movetime: 200 },
  { id: 4, name: 'Clube', approxElo: 1000, skill: 5, depth: 4, movetime: 300 },
  { id: 5, name: 'Intermediário', approxElo: 1300, skill: 8, depth: 6, movetime: 400 },
  { id: 6, name: 'Avançado', approxElo: 1600, skill: 12, depth: 8, movetime: 600 },
  { id: 7, name: 'Expert', approxElo: 2000, skill: 16, depth: 12, movetime: 900 },
  { id: 8, name: 'Mestre', approxElo: 2600, skill: 20, depth: 18, movetime: 1500 },
];

export function levelSearch(level: Level) {
  return {
    go: `depth ${level.depth} movetime ${level.movetime}`,
    opts: { 'Skill Level': level.skill } as Record<string, number>,
  };
}
