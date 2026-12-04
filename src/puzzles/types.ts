export type Puzzle = {
  id: string;
  /** Posição inicial; quem joga é `turn`. */
  fen: string;
  turn: 'w' | 'b';
  theme: string;
  /** 1 = fácil, 2 = médio, 3 = difícil. */
  difficulty: 1 | 2 | 3;
  /** Linha de solução em UCI: lance do jogador, resposta do adversário, lance do jogador... */
  solution: string[];
  /** Mate em 1: todos os lances que dão mate valem. */
  accept?: string[];
  /** Texto no lugar de "X jogam e ganham" (ex.: exercícios gerados dos seus erros). */
  note?: string;
};
