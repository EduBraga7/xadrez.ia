export type LessonStep = {
  text: string;
  /** Posição mostrada. Se omitida, usa a posição inicial. */
  fen?: string;
  /** Casas destacadas para chamar atenção. */
  highlight?: string[];
  /** Exercício: o aluno precisa fazer um destes lances (UCI, ex.: "e2e4"). */
  task?: {
    accept: string[];
    /** Mensagem ao acertar. */
    success: string;
    /** Dica mostrada ao errar. */
    hint: string;
    /** Se verdadeiro, o lance só vale se terminar em xeque-mate (checagem extra nos testes). */
    expectMate?: boolean;
    /** Se verdadeiro, o teste confere que o melhor lance do Stockfish está em `accept`. */
    engineBest?: boolean;
  };
};

export type Lesson = {
  id: string;
  title: string;
  summary: string;
  steps: LessonStep[];
};
