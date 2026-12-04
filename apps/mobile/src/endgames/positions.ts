export type EndgameLevel = 'basico' | 'peoes' | 'torres';

export type Endgame = {
  id: string;
  title: string;
  group: EndgameLevel;
  /** Posição inicial; sempre é a vez de quem o usuário joga e esse lado está ganhando. */
  fen: string;
  playerColor: 'w' | 'b';
  /** Nível do computador (veja engine/levels.ts) defendendo. */
  levelId: number;
  goal: string;
  tip: string;
};

export const GROUP_LABEL: Record<EndgameLevel, string> = {
  basico: 'Mates básicos', peoes: 'Rei e peão', torres: 'Finais de torre',
};

// Todas as posições são conferidas em endgames.test.ts: FEN válida, vez do jogador e vantagem decisiva segundo o Stockfish.
export const ENDGAMES: Endgame[] = [
  {
    id: 'dama', title: 'Dama e rei contra rei', group: 'basico', levelId: 3, playerColor: 'w',
    fen: '8/8/8/4k3/8/8/3K4/6Q1 w - - 0 1',
    goal: 'Dê o mate. Cuidado para não afogar o rei adversário!',
    tip: 'Use a dama para empurrar o rei para a borda (um "cavalo de distância"), traga o seu rei e só então dê o mate.',
  },
  {
    id: 'torre', title: 'Torre e rei contra rei', group: 'basico', levelId: 4, playerColor: 'w',
    fen: '8/8/4k3/8/8/8/8/R3K3 w - - 0 1',
    goal: 'Dê o mate. Leva mais lances que com a dama.',
    tip: 'Corte o rei adversário com a torre, avance o seu rei até a oposição e use a torre para dar o xeque na borda.',
  },
  {
    id: 'duas-torres', title: 'Mate da escada (duas torres)', group: 'basico', levelId: 3, playerColor: 'w',
    fen: '8/3k4/8/8/8/8/R7/1R2K3 w - - 0 1',
    goal: 'Dê o mate com as duas torres.',
    tip: 'Uma torre corta uma fileira; a outra dá xeque na seguinte. Repita até a borda.',
  },
  {
    id: 'pretas-dama', title: 'Dama e rei (você de pretas)', group: 'basico', levelId: 3, playerColor: 'b',
    fen: '8/8/8/8/7q/8/5k2/K7 b - - 0 1',
    goal: 'Você joga com as pretas. Dê o mate.',
    tip: 'O rei branco está no canto. Corte as casas de fuga com a dama e use o seu rei para ajudar.',
  },
  {
    id: 'rei-peao', title: 'Rei e peão: ir à frente do peão', group: 'peoes', levelId: 5, playerColor: 'w',
    fen: '4k3/8/8/8/8/4K3/4P3/8 w - - 0 1',
    goal: 'Promova o peão e dê o mate.',
    tip: 'O rei vai à frente do peão e o peão o segue. Conquistar a oposição no momento certo é o que ganha.',
  },
  {
    id: 'casas-chave', title: 'Rei e peão: casas-chave', group: 'peoes', levelId: 5, playerColor: 'w',
    fen: '3k4/8/3K4/3P4/8/8/8/8 w - - 0 1',
    goal: 'Promova o peão e dê o mate.',
    tip: 'Com o rei na 6ª fileira à frente do peão, o peão passa. Cuidado com o afogamento!',
  },
  {
    id: 'lucena', title: 'Posição de Lucena', group: 'torres', levelId: 5, playerColor: 'w',
    fen: '3K1k2/3P4/8/8/8/8/r7/6R1 w - - 0 1',
    goal: 'Promova o peão com a ponte (torre na 4ª fileira) para proteger o rei dos xeques.',
    tip: 'Leve a torre à 4ª fileira e traga o rei para fora de d8; a torre serve de ponte contra os xeques.',
  },
];
