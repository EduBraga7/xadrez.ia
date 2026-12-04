import type { Lesson, Module } from './types';
import { FUNDAMENTOS_EXTRA } from './fundamentos';
import { ABERTURAS_EXTRA } from './aberturas';
import { TATICAS_EXTRA } from './taticas';
import { FINAIS } from './finais';
import { ESTRATEGIA } from './estrategia';
import { PRATICA } from './pratica';

// Todas as posições e respostas são verificadas por src/lessons/lessons.test.ts
// (lances legais, mates conferidos e, quando marcado, melhor lance do Stockfish).

export const BASE_LESSONS: Lesson[] = [
  {
    id: 'tabuleiro',
    title: 'O tabuleiro e as peças',
    summary: 'Casas, colunas, fileiras e como as peças começam.',
    steps: [
      {
        text: 'O tabuleiro tem 64 casas, 8 colunas (de a até h) e 8 fileiras (de 1 até 8). Cada casa tem um nome: a coluna e a fileira, como "e4" (destacada). Uma dica: a casa do canto inferior direito de cada jogador é sempre clara.',
        after: [],
        highlight: ['e4'],
      },
      {
        text: 'Cada jogador começa com 16 peças: 1 rei, 1 dama, 2 torres, 2 bispos, 2 cavalos e 8 peões. As brancas sempre jogam primeiro. A dama fica na sua própria cor: dama branca em casa clara (d1), dama preta em casa escura (d8).',
        after: [],
      },
      {
        text: 'Exercício: mova o peão do rei duas casas, de e2 para e4.',
        task: {
          accept: ['e2e4'],
          success: 'Isso! É um dos lances de abertura mais populares.',
          hint: 'Toque no peão da coluna "e" (em frente ao rei) e depois na casa e4.',
        },
      },
    ],
  },
  {
    id: 'movimentos',
    title: 'Como as peças se movem',
    summary: 'Torre, bispo, dama, cavalo, rei, peão e lances especiais.',
    steps: [
      {
        text: 'A TORRE anda em linha reta, na horizontal ou na vertical, quantas casas quiser, mas não pula peças. Para capturar, ela pousa na casa da peça adversária. Capture o peão em d7.',
        fen: '4k3/3p4/8/8/8/8/8/3RK3 w - - 0 1',
        task: { accept: ['d1d7'], success: 'Isso! A torre captura onde pousa.', hint: 'A torre está na coluna d. Suba até d7.' },
      },
      {
        text: 'O BISPO anda em diagonal, quantas casas quiser. Cada bispo vive sempre na mesma cor de casa. Capture o cavalo em g7.',
        fen: '4k3/6n1/8/8/8/2B5/8/4K3 w - - 0 1',
        task: { accept: ['c3g7'], success: 'Perfeito, diagonal livre!', hint: 'Siga a diagonal que sobe para a direita: d4, e5, f6, g7.' },
      },
      {
        text: 'A DAMA é a peça mais forte: anda como torre e como bispo juntos. Capture a torre em h5 — repare que ainda dá xeque no rei!',
        fen: '4k3/8/8/7r/8/8/8/3QK3 w - - 0 1',
        task: { accept: ['d1h5'], success: 'Captura com xeque! A dama é poderosa.', hint: 'Vá pela diagonal: e2, f3, g4, h5.' },
      },
      {
        text: 'O CAVALO anda em "L": duas casas numa direção e uma de lado. É a única peça que pula as outras. Capture o peão em f3.',
        fen: '4k3/8/8/8/8/5p2/8/4K1N1 w - - 0 1',
        task: { accept: ['g1f3'], success: 'Isso! O cavalo salta em L.', hint: 'De g1: uma casa para a esquerda e duas para cima.' },
      },
      {
        text: 'O REI anda uma casa em qualquer direção, mas nunca para uma casa atacada. Seu rei está em xeque pelo peão em d2. Capture o peão (ele não está protegido).',
        fen: '4k3/8/8/8/8/8/3p4/4K3 w - - 0 1',
        task: { accept: ['e1d2'], success: 'O rei também captura!', hint: 'Mova o rei uma casa para cima e para a esquerda.' },
      },
      {
        text: 'O PEÃO anda para a frente, uma casa (duas no primeiro lance), mas captura na DIAGONAL. Capture o peão preto em d5.',
        fen: '4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1',
        task: { accept: ['e4d5'], success: 'Peões capturam na diagonal.', hint: 'O peão em e4 captura uma casa na diagonal, para a frente.' },
      },
      {
        text: 'PROMOÇÃO: quando um peão chega à última fileira, vira outra peça (quase sempre uma dama). Promova o peão em a8.',
        fen: '8/P3k3/8/8/8/8/8/4K3 w - - 0 1',
        task: { accept: ['a7a8q'], success: 'Uma nova dama! Quase sempre é a melhor escolha.', hint: 'Avance o peão e escolha a dama.' },
      },
      {
        text: 'ROQUE: o rei anda duas casas em direção a uma torre e a torre pula para o outro lado dele. Só vale se nenhum dos dois se mexeu, se não há peças entre eles e o rei não passa por casas atacadas. Faça o roque curto (rei para g1).',
        fen: '4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1',
        task: { accept: ['e1g1'], success: 'Roque! Rei seguro e torre ativa.', hint: 'Mova o rei duas casas para a direita, até g1.' },
      },
      {
        text: 'EN PASSANT: se um peão adversário avança duas casas e para ao lado do seu peão, você pode capturá-lo "de passagem", como se ele tivesse andado só uma casa — mas só no lance seguinte. As pretas acabaram de jogar d7-d5. Capture en passant.',
        fen: '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1',
        task: { accept: ['e5d6'], success: 'Isso! A regra mais "estranha" do xadrez.', hint: 'Mova o peão e5 para d6, a casa por onde o peão preto passou.' },
      },
    ],
  },
  {
    id: 'valor',
    title: 'Valor das peças',
    summary: 'Quanto vale cada peça e como não perder material.',
    steps: [
      {
        text: 'Para decidir trocas, usamos pontos: peão = 1, cavalo = 3, bispo = 3, torre = 5, dama = 9. O rei não tem valor porque não pode ser capturado — o jogo acaba antes. Trocar uma torre (5) por um bispo (3) perde material.',
      },
      {
        text: 'Quando puder capturar, escolha a peça mais valiosa. Aqui sua torre pode pegar a dama ou o peão. Qual escolher?',
        fen: '3q2k1/8/8/8/p2R4/8/8/4K3 w - - 0 1',
        task: { accept: ['d4d8'], success: 'Dama com xeque! 9 pontos contra 1.', hint: 'A dama preta está na coluna d e ninguém a protege.', engineBest: true },
      },
      {
        text: 'Cuidado com peças PROTEGIDAS: capturar uma peça defendida geralmente custa a sua. O bispo em d5 é protegido pelo peão; o cavalo em b1 está solto. Qual captura vale a pena?',
        fen: '6k1/5pp1/4p3/3b4/8/8/7K/1n1R4 w - - 0 1',
        task: { accept: ['d1b1'], success: 'O cavalo estava de graça!', hint: 'Torre pega bispo protegido por peão perde material. Procure a peça sem defesa.', engineBest: true },
      },
      {
        text: 'Antes de cada lance, pergunte: "Alguma peça minha está solta? Alguma do adversário está?". Esse hábito evita a maioria dos erros de iniciante.',
      },
    ],
  },
  {
    id: 'xeque',
    title: 'Xeque, mate e afogamento',
    summary: 'Como sair de um xeque, dar mate e evitar o empate por afogamento.',
    steps: [
      {
        text: 'XEQUE: o rei está atacado. Você é obrigado a sair dele de um destes três jeitos: (1) mover o rei, (2) capturar a peça que ataca, (3) colocar uma peça no meio do caminho. Aqui a torre preta dá xeque. Bloqueie com sua torre.',
        fen: '4r1k1/8/8/8/R7/8/8/4K3 w - - 0 1',
        task: { accept: ['a4e4'], success: 'Bloqueio! A torre preta não consegue mais atacar o rei.', hint: 'Coloque sua torre na coluna e, entre a torre preta e o seu rei.' },
      },
      {
        text: 'XEQUE-MATE: o rei está em xeque e nenhum dos três jeitos funciona. Fim de jogo! O mais clássico é o mate do corredor: o rei preto está preso pelos próprios peões. Dê o mate.',
        fen: '6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1',
        task: { accept: ['a1a8'], success: 'Xeque-mate!', hint: 'Leve a torre até a última fileira (a8).', expectMate: true, engineBest: true },
      },
      {
        text: 'AFOGAMENTO: se o jogador da vez não está em xeque mas não tem nenhum lance legal, a partida é EMPATE. É o erro mais comum de quem está ganhando! Aqui as brancas têm dama e rei contra rei. Dê o mate (e não afogue).',
        fen: 'k7/8/1K6/8/8/8/7Q/8 w - - 0 1',
        task: { accept: ['h2h8'], success: 'Mate! O rei preto não tem para onde fugir.', hint: 'A dama dá xeque pela última fileira e o seu rei protege as casas de fuga.', expectMate: true, engineBest: true },
      },
    ],
  },
  {
    id: 'mates',
    title: 'Mates básicos',
    summary: 'Dama + rei e as duas torres: a técnica que você usará sempre.',
    steps: [
      {
        text: 'MATE COM DAMA E REI: a dama dá o xeque e o rei ajuda, protegendo a dama para o rei adversário não poder capturá-la. Dê o mate.',
        fen: '7k/8/5K2/8/8/8/8/6Q1 w - - 0 1',
        task: { accept: ['g1g7'], success: 'Mate! A dama está protegida pelo rei.', hint: 'Suba a dama pela coluna g até a casa ao lado do rei, protegida pelo seu rei.', expectMate: true, engineBest: true },
      },
      {
        text: 'MATE DA ESCADA (duas torres): as torres se alternam, empurrando o rei para a borda. Uma torre corta uma fileira e a outra dá o xeque na seguinte. Dê o mate.',
        fen: '7k/R7/8/8/8/8/8/1R2K3 w - - 0 1',
        task: { accept: ['b1b8'], success: 'Mate de escada!', hint: 'A torre em a7 já impede o rei de ir para a fileira 7. Dê o xeque na fileira 8.', expectMate: true, engineBest: true },
      },
      {
        text: 'Receita geral para mate com dama ou torre: (1) vá prendendo o rei do adversário na borda, (2) traga o seu rei para perto, (3) dê o mate — sempre conferindo, antes de cada lance, se não vai deixá-lo sem lances (afogamento).',
      },
    ],
  },
  {
    id: 'abertura',
    title: 'Princípios de abertura',
    summary: 'Centro, desenvolvimento e roque: o básico dos primeiros lances.',
    steps: [
      {
        text: 'Três regras de ouro da abertura: (1) controle o CENTRO (casas d4, e4, d5, e5), (2) DESENVOLVA as peças (tire cavalos e bispos de casa), (3) ROQUE cedo para proteger o rei. Comece ocupando o centro com um peão.',
        task: { accept: ['e2e4', 'd2d4'], success: 'Ótimo! Peão no centro libera bispo e dama.', hint: 'Avance o peão do rei (e4) ou da dama (d4) duas casas.' },
      },
      {
        text: 'Agora desenvolva uma peça: cavalos primeiro, antes dos bispos. Leve um cavalo para o centro.',
        fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
        task: { accept: ['g1f3', 'b1c3'], success: 'Cavalo em f3 ou c3: ataca o centro e prepara o roque.', hint: 'Cavalos ficam bem em f3 ou c3 ("cavalos para fora, bispos depois").' },
      },
      {
        text: 'Com bispo e cavalo desenvolvidos e o caminho livre, faça o roque curto para colocar o rei em segurança.',
        fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 0 5',
        task: { accept: ['e1g1'], success: 'Rei seguro e torre pronta para jogar.', hint: 'Mova o rei duas casas para a direita.' },
      },
      {
        text: 'Evite na abertura: mexer a mesma peça várias vezes, sair cedo com a dama e fazer muitos lances de peão. Cada lance deve ter um propósito.',
      },
    ],
  },
  {
    id: 'taticas',
    title: 'Táticas básicas',
    summary: 'Garfo, cravada, espeto e ataque descoberto.',
    steps: [
      {
        text: 'GARFO: uma peça ataca duas (ou mais) ao mesmo tempo, e o adversário só salva uma. O cavalo é o rei dos garfos. Ache o garfo no rei e na dama.',
        fen: 'q3k3/8/8/3N4/8/8/8/4K3 w - - 0 1',
        task: { accept: ['d5c7'], success: 'Garfo! O rei sai do xeque e você leva a dama.', hint: 'Procure uma casa de onde o cavalo ataque a casa do rei e a casa da dama ao mesmo tempo.', engineBest: true },
      },
      {
        text: 'CRAVADA: uma peça não pode se mover sem expor uma peça mais valiosa (ou o rei) atrás dela. Cravar o cavalo contra o rei o deixa paralisado. Crave o cavalo preto com o bispo.',
        fen: '4k3/8/2n5/8/8/8/4B3/4K3 w - - 0 1',
        task: { accept: ['e2b5'], success: 'Cravado! O cavalo em c6 não pode se mover.', hint: 'Coloque o bispo na mesma diagonal do rei preto, com o cavalo no meio (b5).' },
      },
      {
        text: 'ESPETO: o contrário da cravada. Você ataca uma peça valiosa e, quando ela sai do caminho, captura a que estava atrás. Dê o xeque que espeta a dama.',
        fen: 'q7/8/8/k7/8/8/7R/4K3 w - - 0 1',
        task: { accept: ['h2a2'], success: 'Espeto! O rei sai do xeque e a dama cai.', hint: 'Dê xeque na coluna a: o rei é obrigado a sair e a dama está logo atrás.', engineBest: true },
      },
      {
        text: 'ATAQUE DESCOBERTO: ao mover uma peça, você libera o ataque de outra que estava atrás. Se a peça que se move captura algo E libera um xeque, o adversário não tem como salvar. Capture a dama com o cavalo.',
        fen: '4k3/8/8/2q5/4N3/8/8/4RK2 w - - 0 1',
        task: { accept: ['e4c5'], success: 'Xeque descoberto + dama capturada!', hint: 'Capture a dama preta com o cavalo: a torre em e1 passa a dar xeque.', engineBest: true },
      },
      {
        text: 'Parabéns! Agora treine no módulo de Puzzles: quanto mais táticas você vê, mais rápido você as acha nas partidas.',
      },
    ],
  },
];

const base = (...ids: string[]): Lesson[] => ids.map((id) => BASE_LESSONS.find((l) => l.id === id)!);

export const MODULES: Module[] = [
  { id: 'fundamentos', title: 'Fundamentos', icon: 'book', summary: 'Tabuleiro, peças, valores, xeque, mate, notação e empates.',
    lessons: [...base('tabuleiro', 'movimentos', 'valor', 'xeque', 'mates'), ...FUNDAMENTOS_EXTRA] },
  { id: 'aberturas', title: 'Aberturas', icon: 'door', summary: 'Princípios, aberturas clássicas e armadilhas.',
    lessons: [...base('abertura'), ...ABERTURAS_EXTRA] },
  { id: 'taticas', title: 'Táticas', icon: 'bolt', summary: 'Garfos, cravadas, xeques duplos, mates clássicos.',
    lessons: [...base('taticas'), ...TATICAS_EXTRA] },
  { id: 'finais', title: 'Finais', icon: 'flag', summary: 'Rei ativo, oposição, finais de torre e como converter.', lessons: FINAIS },
  { id: 'estrategia', title: 'Estratégia', icon: 'compass', summary: 'Centro, estrutura de peões, peças ativas, segurança e planos.', lessons: ESTRATEGIA },
  { id: 'pratica', title: 'Na prática', icon: 'cap', summary: 'Checklist, erros comuns, rotina de estudo e prova final.', lessons: PRATICA },
];

export const LESSONS: Lesson[] = MODULES.flatMap((m) => m.lessons);
