import type { IconName } from '../iconNames';

export type LessonStep = {
  text: string;
  /** Posição mostrada. Se omitida, usa `after` (ou a posição inicial). */
  fen?: string;
  /** Alternativa a `fen`: lances (UCI) jogados a partir da posição inicial. Sempre dá uma posição válida. */
  after?: string[];
  /** Mostra o tabuleiro do ponto de vista das pretas. */
  flip?: boolean;
  /** Casas destacadas para chamar atenção. */
  highlight?: string[];
  /** Setas fixas na posição (casa de origem, casa de destino). */
  arrows?: [string, string][];
  /**
   * Demonstração animada ("apresentação"): os lances (UCI) tocam um a um a partir de `fen`.
   * `notes[i]` é a legenda mostrada depois do lance i.
   */
  demo?: { moves: string[]; notes?: string[]; /** O teste confere que a última posição é xeque-mate. */ endsInMate?: boolean };
  /** Pergunta de múltipla escolha. */
  quiz?: { question: string; options: string[]; answer: number; explain: string };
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
    /** Se verdadeiro, o teste confere que nenhum lance aceito permite mate em 1 e que há lance que permite. */
    avoidMate?: boolean;
  };
};

export type Lesson = {
  id: string;
  title: string;
  summary: string;
  /** Duração estimada, em minutos. */
  minutes?: number;
  steps: LessonStep[];
};

export type Module = {
  id: string;
  title: string;
  icon: IconName;
  summary: string;
  lessons: Lesson[];
};
