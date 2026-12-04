import type { Lesson } from './types';

export const ESTRATEGIA: Lesson[] = [
  {
    id: 'centro',
    title: 'Centro e espaço',
    summary: 'Por que d4, e4, d5 e e5 importam tanto — e como lutar por eles.',
    minutes: 6,
    steps: [
      {
        text: 'As quatro casas do CENTRO (d4, e4, d5, e5) são as mais importantes do tabuleiro. Uma peça no centro vê mais casas e chega rápido a qualquer lado. Quem controla o centro tem mais ESPAÇO e mais opções. Controlar não é só ocupar: peões e peças podem "olhar" para o centro à distância.',
        fen: '4k3/8/8/8/8/8/8/4K3 w - - 0 1',
        highlight: ['d4', 'e4', 'd5', 'e5'],
      },
      {
        text: 'Compare o alcance de um cavalo no centro e na borda: no centro ele ataca 8 casas; na borda, só 4; no canto, apenas 2. Por isso se diz: "cavalo na borda é cavalo mal colocado".',
        fen: '4k3/8/8/8/3N3N/8/8/4K3 w - - 0 1',
        highlight: ['d4', 'h4'],
      },
      {
        text: 'Como lutar pelo centro: (1) ocupe com peões (e4, d4); (2) controle com peças (cavalos em f3 e c3, bispos mirando o centro); (3) se o adversário avança um peão, ataque-o. Quiz!',
        quiz: {
          question: 'Qual destes cavalos está mais bem colocado?',
          options: ['O cavalo em h4 (borda)', 'O cavalo em d4 (centro)', 'O cavalo em a1 (canto)', 'Todos valem o mesmo'],
          answer: 1,
          explain: 'No centro o cavalo alcança até 8 casas; na borda, 4; no canto, 2. Procure levar os cavalos ao centro.',
        },
      },
    ],
  },
  {
    id: 'estrutura-peoes',
    title: 'Estrutura de peões',
    summary: 'Peões dobrados, isolados e passados: como a estrutura define o plano.',
    minutes: 8,
    steps: [
      {
        text: 'Peões não andam para trás, então cada avanço é para sempre. A "ESTRUTURA" (como os peões estão arrumados) decide quais peças são boas e quais planos funcionam. Vamos aprender três formas básicas.',
      },
      {
        text: 'PEÕES DOBRADOS: dois peões da mesma cor na mesma coluna. Atrapalham um ao outro e perdem a capacidade de se proteger. PEÃO ISOLADO: sem peões amigos nas colunas vizinhas — ninguém o protege. Aqui os peões brancos em d4 e d5 são dobrados E isolados.',
        fen: '4k3/pp3p2/8/3P4/3P4/8/PP3PPP/4K3 w - - 0 1',
        highlight: ['d4', 'd5'],
      },
      {
        text: 'Quiz: os peões brancos em d4 e d5 (veja o tabuleiro) são...',
        fen: '4k3/pp3p2/8/3P4/3P4/8/PP3PPP/4K3 w - - 0 1',
        highlight: ['d4', 'd5'],
        quiz: {
          question: 'Os peões brancos em d4 e d5 são...',
          options: ['Peões passados', 'Dobrados e isolados', 'Uma estrutura perfeita', 'Peões protegidos'],
          answer: 1,
          explain: 'Estão na mesma coluna (dobrados) e não têm peões brancos nas colunas c nem e (isolados). É uma fraqueza.',
        },
      },
      {
        text: 'PEÃO PASSADO: não tem peões adversários à frente nem nas colunas vizinhas. Ele pode caminhar até a promoção sem ser parado por peões, por isso é uma grande vantagem, principalmente no final. O peão branco em e5 é passado: não há peões pretas nas colunas d, e, f.',
        fen: '4k3/p7/8/4P3/8/8/P7/4K3 w - - 0 1',
        highlight: ['e5'],
      },
      {
        text: 'Quiz: um peão passado vale mais...',
        quiz: {
          question: 'Em qual fase da partida o peão passado costuma valer mais?',
          options: ['Na abertura', 'No final, quando sobram poucas peças', 'Só no meio-jogo', 'Nunca'],
          answer: 1,
          explain: 'No final, com poucas peças para pará-lo, o peão passado corre até virar dama. "Peões passados devem ser empurrados" é um ditado famoso.',
        },
      },
    ],
  },
  {
    id: 'pecas-ativas',
    title: 'Peças ativas e colunas abertas',
    summary: 'Colocar cada peça onde ela faz mais: colunas abertas, diagonais longas e a sétima fileira.',
    minutes: 8,
    steps: [
      {
        text: 'Uma peça ATIVA ataca muitas casas e participa do jogo. Uma peça PASSIVA fica presa atrás dos próprios peões. Regra: melhore a sua pior peça. Ideias principais: cavalos no centro, bispos em diagonais abertas, torres em colunas abertas, dama sem exposição.',
      },
      {
        text: 'COLUNA ABERTA: uma coluna sem peões. É a autoestrada da torre. Aqui a coluna e está aberta (nenhum peão nela). Coloque a torre lá.',
        fen: '4k3/pp3ppp/8/8/8/8/PP3PPP/R5K1 w - - 0 1',
        highlight: ['e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7', 'e8'],
        task: { accept: ['a1e1'], success: 'Torre na coluna aberta! Ela agora pressiona o rei adversário.', hint: 'Mova a torre de a1 para e1, a coluna sem peões.' },
      },
      {
        text: 'Quiz: qual destas peças mais se beneficia de uma coluna aberta?',
        quiz: {
          question: 'Qual peça mais se beneficia de uma coluna aberta?',
          options: ['O cavalo', 'A torre', 'O peão', 'O rei'],
          answer: 1,
          explain: 'A torre anda em linha reta, então uma coluna sem peões lhe dá espaço total. Torres na SÉTIMA fileira também são muito fortes (atacam peões e o rei).',
        },
      },
      {
        text: 'BISPOS: o "bispo bom" tem os seus peões em casas da cor oposta (ele fica livre); o "bispo mau" é bloqueado pelos próprios peões. Evite colocar muitos peões na cor do seu bispo. E os dois bispos juntos (o "par de bispos") são fortes em posições abertas.',
      },
    ],
  },
  {
    id: 'seguranca-rei',
    title: 'Segurança do rei',
    summary: 'Roque, escudo de peões e quando não mexer neles.',
    minutes: 6,
    steps: [
      {
        text: 'Um rei no centro é um alvo. O ROQUE tira o rei do meio e o coloca atrás de um escudo de peões (f, g, h no roque curto). Depois do roque, evite mexer nesses peões sem necessidade: cada avanço abre uma porta para o adversário atacar. Mexa só o necessário (por exemplo, h3 para dar espaço ao rei).',
      },
      {
        text: 'Quiz: depois do roque curto, qual destes lances costuma enfraquecer mais o seu rei?',
        quiz: {
          question: 'Depois do roque curto, qual destes lances costuma enfraquecer mais o rei?',
          options: ['h3', 'g4 (avançar o peão g sem necessidade)', 'Cc3 (desenvolver um cavalo)', 'Te1 (mover a torre)'],
          answer: 1,
          explain: 'Avançar o peão g abre a diagonal e as casas em volta do rei. h3 é razoável (cria uma casa de fuga), e mover peças não enfraquece o escudo.',
        },
      },
      {
        text: 'Quando o adversário rocou, atacar o rei pode vencer rápido, mas só se você tiver peças suficientes. Regra: ataque ao rei exige, no mínimo, 3 peças participando (ex.: dama, bispo e cavalo). Com 1 ou 2, o ataque normalmente falha.',
      },
    ],
  },
  {
    id: 'plano',
    title: 'Como criar um plano',
    summary: 'Quando as táticas acabam: como decidir o que fazer no meio-jogo.',
    minutes: 7,
    steps: [
      {
        text: 'Muitos iniciantes sabem as regras e as táticas, mas "empacam" quando não há captura nem ameaça. Aí entra o PLANO. Um plano simples tem quatro perguntas: (1) Qual é a minha peça mais fraca? (2) Onde ela ficaria melhor? (3) Quais são as fraquezas do adversário? (4) Como posso atacá-las?',
      },
      {
        text: 'Quiz: no meio-jogo, sem ameaças, o que costuma ser um bom plano?',
        quiz: {
          question: 'No meio-jogo, sem ameaças imediatas, qual é um bom plano?',
          options: ['Mover a dama de um lado a outro', 'Melhorar a sua pior peça e atacar uma fraqueza do adversário', 'Avançar todos os peões', 'Trocar todas as peças sem pensar'],
          answer: 1,
          explain: 'Planos simples ganham partidas: leve a peça mal colocada para uma casa melhor e depois mire uma fraqueza (peão isolado, peça solta, rei exposto).',
        },
      },
      {
        text: 'Exemplos de planos: levar uma torre à coluna aberta; trocar peças quando você está na frente; criar um peão passado; atacar o rei adversário depois do roque; avançar peões do flanco onde você tem mais espaço. Escolha UM e siga por alguns lances: um plano mediano executado bate lances bons sem direção.',
      },
    ],
  },
];
