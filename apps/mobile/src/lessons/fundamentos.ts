import type { Lesson } from './types';

export const FUNDAMENTOS_EXTRA: Lesson[] = [
  {
    id: 'notacao',
    title: 'Lendo e escrevendo lances (notação)',
    summary: 'Como ler "Nf3", "exd5" e "O-O" — a língua de livros, vídeos e do histórico do app.',
    minutes: 6,
    steps: [
      {
        text: 'Todo lance de xadrez pode ser escrito em poucas letras. A peça vem primeiro: R = torre, N = cavalo (o K já é do rei), B = bispo, Q = dama, K = rei. Peão não tem letra. Depois vem a casa de destino. Exemplo: "Nf3" = cavalo vai para f3; "e4" = peão vai para e4.',
        demo: {
          moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6'],
          notes: ['1. e4 — peão do rei para e4 (brancas).', '1... e5 — peão do rei preto para e5. Os lances das pretas levam "..." na frente.', '2. Nf3 — o cavalo (N) vai para f3.', '2... Nc6 — cavalo preto para c6.'],
        },
      },
      {
        text: 'Símbolos extras: "x" = captura (exd5: o peão da coluna e captura em d5; Bxf7: o bispo captura em f7); "+" = xeque; "#" = xeque-mate; "O-O" = roque curto; "O-O-O" = roque longo; "=Q" = promoção a dama (e8=Q). Quando duas peças iguais podem ir à mesma casa, aparece a coluna ou a fileira: "Nbd2" é o cavalo que estava na coluna b.',
      },
      {
        text: 'Quiz: o que significa "Qxd5+"?',
        quiz: {
          question: 'O que significa "Qxd5+"?',
          options: ['A dama vai para d5, sem capturar', 'A dama captura em d5 e dá xeque', 'O peão da coluna d captura e dá mate', 'Roque com xeque'],
          answer: 1,
          explain: 'Q = dama, x = captura, d5 = casa, + = xeque.',
        },
      },
      {
        text: 'Agora você: faça o lance "Bc4" (bispo para c4).',
        after: ['e2e4', 'e7e5', 'g1f3', 'b8c6'],
        task: { accept: ['f1c4'], success: 'Bc4! O bispo do rei sai e mira o ponto fraco f7.', hint: 'B = bispo. O bispo de casas claras do rei está em f1; leve-o até c4.' },
      },
      {
        text: 'Dica: no histórico das suas partidas (em "Minhas partidas") e nas revisões o app usa exatamente essa notação. Quanto antes você se acostumar, mais fácil fica estudar com qualquer livro ou vídeo.',
      },
    ],
  },
  {
    id: 'empates',
    title: 'Todas as formas de empate',
    summary: 'Afogamento, repetição, 50 lances, material insuficiente e acordo.',
    minutes: 5,
    steps: [
      {
        text: 'Uma partida pode terminar empatada de cinco jeitos: (1) AFOGAMENTO: quem joga não tem lance legal e não está em xeque; (2) REPETIÇÃO: a mesma posição aparece 3 vezes; (3) REGRA DOS 50 LANCES: 50 lances de cada lado sem captura nem movimento de peão; (4) MATERIAL INSUFICIENTE: ninguém consegue mais dar mate (ex.: rei contra rei, ou rei e bispo contra rei); (5) ACORDO entre os jogadores.',
      },
      {
        text: 'Quiz: quantas vezes a mesma posição precisa aparecer para o empate por repetição?',
        quiz: {
          question: 'Quantas vezes a mesma posição precisa aparecer para haver empate por repetição?',
          options: ['2 vezes', '3 vezes', '5 vezes', '10 vezes'],
          answer: 1,
          explain: 'Três vezes (não precisam ser seguidas). Quem está pior pode usar isso para salvar a partida: o xeque perpétuo é o exemplo clássico.',
        },
      },
      {
        text: 'Quiz: em qual destes finais ninguém consegue mais dar mate (empate automático)?',
        quiz: {
          question: 'Qual destes finais é empate automático por material insuficiente?',
          options: ['Rei e torre contra rei', 'Rei e bispo contra rei', 'Rei e dois peões contra rei', 'Rei e dama contra rei'],
          answer: 1,
          explain: 'Rei e bispo (ou rei e cavalo) contra rei nunca dão mate. Já com um peão, ele pode virar dama — então o jogo continua.',
        },
      },
      {
        text: 'Usando o empate a seu favor: se você está perdendo, procure o xeque perpétuo (xeques em sequência, sem o rei adversário conseguir se esconder). E se você está ganhando, cuidado: antes de cada lance, confira se o adversário ainda tem algum lance legal — senão é afogamento e a vitória vira empate.',
      },
    ],
  },
];
