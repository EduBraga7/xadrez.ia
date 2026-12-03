import raw from './puzzles.json';
import type { Puzzle } from './types';

export const PUZZLES = raw as Puzzle[];

export const PUZZLE_GROUPS: { id: string; label: string; filter: (p: Puzzle) => boolean }[] = [
  { id: 'all', label: 'Todos', filter: () => true },
  { id: 'mate', label: 'Mates', filter: (p) => p.theme.startsWith('Mate') },
  { id: 'material', label: 'Ganhar material', filter: (p) => !p.theme.startsWith('Mate') },
];
