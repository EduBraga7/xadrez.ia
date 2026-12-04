import type { Lesson } from './types';

// Aberturas além dos princípios gerais (que ficam em lessons.ts). Todas as sequências são
// conferidas por lessons.test.ts (lances legais; mates conferidos; melhor lance do Stockfish quando marcado).

export const ABERTURAS_EXTRA: Lesson[] = [
  {
    id: 'italiana',
    title: 'Abertura Italiana',
    summary: 'A abertura mais natural para começar: bispo mirando f7, centro e roque.',
    minutes: 7,
    steps: [
      {
        text: 'A Abertura Italiana (ou Giuoco Piano, "jogo tranquilo") segue os três princípios de uma vez só: peão no centro, peças desenvolvidas e rei a caminho do roque. Veja a ideia completa, lance a lance.',
        demo: {
          moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f8c5', 'c2c3', 'g8f6', 'd2d3', 'd7d6', 'e1g1', 'e8g8'],
          notes: [
            '1. e4 — ocupa o centro e abre caminho para o bispo e a dama.',
            '1... e5 — as pretas respondem do mesmo jeito.',
            '2. Nf3 — desenvolve o cavalo e ataca o peão e5.',
            '2... Nc6 — as pretas defendem o peão e5 desenvolvendo uma peça.',
            '3. Bc4 — O LANCE DA ITALIANA: o bispo mira o ponto fraco f7 (protegido só pelo rei).',
            '3... Bc5 — as pretas fazem o mesmo.',
            '4. c3 — prepara d4 para tomar o centro.',
            '4... Nf6 — o cavalo preto desenvolve e ataca o peão e4.',
            '5. d3 — protege e4 de forma sólida e libera o bispo c1.',
            '5... d6 — as pretas fazem o mesmo.',
            '6. O-O — roque curto: rei seguro, torre pronta.',
            '6... O-O — as pretas também rocam. Posição equilibrada, com peças bem colocadas dos dois lados.',
          ],
        },
      },
      {
        text: 'Sua vez: depois de 1.e4 e5 2.Nf3 Nc6, faça o lance que dá nome à abertura: bispo para c4.',
        after: ['e2e4', 'e7e5', 'g1f3', 'b8c6'],
        arrows: [['f1', 'c4']],
        task: { accept: ['f1c4'], success: 'Bc4! O bispo mira f7, a casa mais fraca das pretas no começo.', hint: 'O bispo do lado do rei está em f1. A diagonal f1–c4 está livre.' },
      },
      {
        text: 'Agora prepare o avanço d4 (a "jogada de centro" da Italiana) com um peão de apoio. Jogue c3.',
        after: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f8c5'],
        task: { accept: ['c2c3'], success: 'Isso! Agora d4 vem com força, atacando o centro.', hint: 'O peão da coluna c anda uma casa: c2 → c3.' },
      },
      {
        text: 'Quiz: qual é o alvo do bispo em c4 nos primeiros lances?',
        quiz: {
          question: 'Qual é o alvo do bispo em c4 nos primeiros lances?',
          options: ['O peão h7', 'O peão f7, protegido só pelo rei', 'A dama preta', 'O cavalo em b8'],
          answer: 1,
          explain: 'O peão f7 é a casa mais frágil das pretas no começo: só o rei o protege. Isso gera ameaças como o "mate do pastor", que veremos nas armadilhas.',
        },
      },
    ],
  },
  {
    id: 'gambito-dama',
    title: 'Gambito da Dama',
    summary: 'A abertura clássica de peão da dama: d4, c4 e muita estratégia.',
    minutes: 6,
    steps: [
      {
        text: 'Quem abre com o peão da dama (1.d4) costuma seguir com c4: é o Gambito da Dama. "Gambito" é oferecer um peão para ganhar centro e desenvolvimento. Aqui o peão é só emprestado: se as pretas capturarem, as brancas recuperam. Veja a linha principal.',
        demo: {
          moves: ['d2d4', 'd7d5', 'c2c4', 'e7e6', 'b1c3', 'g8f6', 'c1g5', 'f8e7', 'e2e3', 'e8g8', 'g1f3'],
          notes: [
            '1. d4 — peão da dama ao centro (protegido pela dama).',
            '1... d5 — as pretas ocupam o centro também.',
            '2. c4 — o gambito: ataca o peão d5 para desfazer o centro das pretas.',
            '2... e6 — as pretas aceitam um centro sólido (Gambito da Dama Recusado).',
            '3. Nc3 — desenvolve e pressiona d5.',
            '3... Nf6 — as pretas desenvolvem e defendem d5.',
            '4. Bg5 — o bispo cria uma cravada sobre o cavalo f6.',
            '4... Be7 — as pretas se preparam para o roque.',
            '5. e3 — abre caminho para o bispo f1 e fortalece o centro.',
            '5... O-O — roque curto das pretas.',
            '6. Nf3 — a última peça do lado do rei sai. Agora é só rocar.',
          ],
        },
      },
      {
        text: 'Sua vez: depois de 1.d4 d5, faça o lance que dá nome ao gambito.',
        after: ['d2d4', 'd7d5'],
        task: { accept: ['c2c4'], success: 'c4! As brancas atacam o peão d5 e ganham espaço no flanco da dama.', hint: 'O peão da coluna c (ao lado do peão da dama) anda duas casas: c2 → c4.' },
      },
      {
        text: 'Quiz: se as pretas capturam o peão (…dxc4), o que as brancas costumam fazer?',
        quiz: {
          question: 'Se as pretas capturam o peão (2...dxc4), qual é o plano das brancas?',
          options: ['Desistir do peão para sempre', 'Recuperar o peão logo, com Nf3/e3 e Bxc4, ganhando o centro', 'Trocar as damas imediatamente', 'Dar xeque com a dama'],
          answer: 1,
          explain: 'As brancas desenvolvem rápido (e3, Nf3) e retomam o peão em c4. Por isso é um gambito "falso": o peão é só emprestado.',
        },
      },
    ],
  },
  {
    id: 'defesas-e4',
    title: 'Como responder a 1.e4 (com as pretas)',
    summary: 'Defesas Siciliana, Francesa e Caro-Kann: três jeitos de lutar pelo centro.',
    minutes: 8,
    steps: [
      {
        text: 'Jogando de pretas, 1...e5 é o lance mais natural. Mas existem outras respostas sólidas que evitam muita teoria. Cada uma tem uma "personalidade": a SICILIANA (…c5) é combativa e desequilibrada; a FRANCESA (…e6) é sólida e estratégica; a CARO-KANN (…c6) é segura e simples. Veja as três.',
      },
      {
        text: 'DEFESA SICILIANA (1...c5): as pretas não copiam o centro; atacam o peão d4 pelo flanco. O jogo fica aberto e agudo.',
        demo: {
          moves: ['e2e4', 'c7c5', 'g1f3', 'd7d6', 'd2d4', 'c5d4', 'f3d4', 'g8f6', 'b1c3', 'a7a6'],
          notes: ['1. e4', '1... c5 — a Siciliana! As pretas trocam o peão c por um peão central das brancas.', '2. Nf3', '2... d6 — prepara a troca em d4.', '3. d4', '3... cxd4 — as pretas trocam o peão do flanco por um peão central.', '4. Nxd4 — as brancas ficam com mais espaço; as pretas com colunas abertas para atacar.', '4... Nf6 — ataca e4.', '5. Nc3', '5... a6 — a famosa Najdorf: controla b5 e prepara um jogo de contra-ataque.'],
        },
      },
      {
        text: 'DEFESA FRANCESA (1...e6): as pretas constroem uma "muralha" e depois atacam o centro com …d5. Solidez primeiro; o bispo de casas claras (c8) é o ponto fraco, que precisa de um bom plano.',
        demo: {
          moves: ['e2e4', 'e7e6', 'd2d4', 'd7d5', 'b1c3', 'g8f6', 'c1g5', 'f8e7'],
          notes: ['1. e4', '1... e6 — prepara …d5 com apoio de peão.', '2. d4 — as brancas ocupam o centro.', '2... d5 — as pretas desafiam o centro imediatamente.', '3. Nc3', '3... Nf6 — pressão sobre e4.', '4. Bg5', '4... Be7 — desenvolve e quebra a cravada.'],
        },
      },
      {
        text: 'DEFESA CARO-KANN (1...c6): igual à Francesa, mas o bispo de casas claras fica livre. É muito confortável para iniciantes: estrutura segura e planos claros.',
        demo: {
          moves: ['e2e4', 'c7c6', 'd2d4', 'd7d5', 'b1c3', 'd5e4', 'c3e4', 'c8f5', 'e4g3', 'f5g6'],
          notes: ['1. e4', '1... c6 — prepara …d5 (e o bispo c8 ainda tem a diagonal livre).', '2. d4', '2... d5', '3. Nc3', '3... dxe4 — as pretas trocam o peão do centro.', '4. Nxe4', '4... Bf5 — o bispo sai ANTES de fechar o peão e6: a grande vantagem da Caro-Kann.', '5. Ng3', '5... Bg6 — o bispo fica seguro, e as pretas estão confortáveis.'],
        },
      },
      {
        text: 'Sua vez: as brancas jogaram 1.e4. Responda com uma destas defesas sólidas: e5, c5 (Siciliana), e6 (Francesa) ou c6 (Caro-Kann).',
        after: ['e2e4'],
        flip: true,
        task: { accept: ['e7e5', 'c7c5', 'e7e6', 'c7c6'], success: 'Boa escolha! Todas são respostas respeitadas, jogadas por campeões do mundo.', hint: 'Avance um destes peões: e (e5 ou e6) ou c (c5 ou c6).' },
      },
    ],
  },
  {
    id: 'armadilhas',
    title: 'Armadilhas clássicas de abertura',
    summary: 'Mate do pastor, mate do louco e o mate de Légal: como cair e como se defender.',
    minutes: 8,
    steps: [
      {
        text: 'Armadilhas funcionam porque o adversário distraído joga o lance "natural". Conhecer as mais famosas protege você e, às vezes, faz um ponto de graça. A primeira é o MATE DO PASTOR: em 4 lances as brancas mirando f7 dão mate. Veja o que acontece quando as pretas dormem.',
        demo: {
          moves: ['e2e4', 'e7e5', 'f1c4', 'b8c6', 'd1h5', 'g8f6', 'h5f7'],
          endsInMate: true,
          notes: ['1. e4', '1... e5', '2. Bc4 — o bispo mira f7.', '2... Nc6', '3. Qh5 — a dama também mira f7: dois atacantes, um defensor (o rei).', '3... Nf6?? — o cavalo ataca a dama, mas esquece de defender f7.', '4. Qxf7# — xeque-mate! O bispo protege a dama.'],
        },
      },
      {
        text: 'Como se defender do mate do pastor: depois de 3.Qh5, não jogue Nf6! Você precisa defender f7 ou expulsar a dama. Escolha um bom lance (dica: g6 ataca a dama; Qe7 e Nh6 defendem f7).',
        after: ['e2e4', 'e7e5', 'f1c4', 'b8c6', 'd1h5'],
        flip: true,
        task: { accept: ['g7g6', 'g8h6', 'd8e7', 'd8f6'], success: 'Defendido! Agora é você quem pode ganhar tempo atacando a dama.', hint: 'Ameaça: Qxf7#. Ataque a dama com g6, ou defenda f7 com Qe7, Qf6 ou Nh6.', avoidMate: true },
      },
      {
        text: 'MATE DO LOUCO: a derrota mais rápida possível — em apenas 2 lances das brancas! Acontece quando o rei fica exposto na diagonal e a dama preta entra com xeque. Nunca mexa os peões f e g das brancas logo no início.',
        demo: {
          moves: ['f2f3', 'e7e5', 'g2g4', 'd8h4'],
          endsInMate: true,
          notes: ['1. f3?', '1... e5', '2. g4??', '2... Qh4# — xeque-mate! A dama chega à diagonal h4–e1 e o rei não tem como escapar.'],
        },
      },
      {
        text: 'ARMADILHA DE LÉGAL: um sacrifício de dama que termina em mate. As brancas cravam e deixam as pretas "pegarem" a dama. Veja:',
        demo: {
          moves: ['e2e4', 'e7e5', 'g1f3', 'd7d6', 'f1c4', 'c8g4', 'b1c3', 'g7g6', 'f3e5', 'g4d1', 'c4f7', 'e8e7', 'c3d5'],
          endsInMate: true,
          notes: ['1. e4', '1... e5', '2. Nf3', '2... d6', '3. Bc4', '3... Bg4 — crava o cavalo f3 contra a dama.', '4. Nc3', '4... g6?', '5. Nxe5! — o cavalo captura, "ignorando" a cravada.', '5... Bxd1? — as pretas pegam a dama! Mas...', '6. Bxf7+! — xeque.', '6... Ke7 — o rei é obrigado a ir para e7.', '7. Nd5# — mate com o cavalo e o bispo! O rei não tem fuga.'],
        },
      },
      {
        text: 'Quiz: qual hábito mais protege você da maioria das armadilhas de abertura?',
        quiz: {
          question: 'Qual hábito mais protege você das armadilhas de abertura?',
          options: ['Mover a dama cedo para atacar', 'Antes de cada lance, perguntar "o que o adversário ameaça?"', 'Jogar só com peões', 'Evitar o roque'],
          answer: 1,
          explain: 'Quase toda armadilha depende de você ignorar a ameaça do adversário. Perguntar "o que ele quer fazer?" antes de jogar evita 90% delas.',
        },
      },
    ],
  },
];
