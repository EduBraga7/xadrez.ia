import { puzzleStep } from './fromPuzzle';
import type { Lesson } from './types';

export const TATICAS_EXTRA: Lesson[] = [
  {
    id: 'garfos',
    title: 'Garfos na prática',
    summary: 'Como enxergar um garfo antes do adversário: treine o olhar com posições reais.',
    minutes: 8,
    steps: [
      {
        text: 'Um garfo funciona quando uma peça ataca duas coisas valiosas ao mesmo tempo: o adversário só consegue salvar uma. O cavalo é o campeão dos garfos (pula as peças e ataca em "L"), mas dama, bispo, torre e até peão também fazem garfo. Veja um garfo de cavalo do começo ao fim.',
        fen: 'q3k3/8/8/3N4/8/8/8/4K3 w - - 0 1',
        demo: {
          moves: ['d5c7', 'e8d7', 'c7a8'],
          notes: [
            '1. Nc7+ — o cavalo dá xeque no rei e, ao mesmo tempo, ataca a dama em a8: um garfo!',
            '1... Kd7 — o rei é obrigado a sair do xeque; não dá para salvar a dama também.',
            '2. Nxa8 — o cavalo captura a dama. Dois alvos, um só lance.',
          ],
        },
      },
      puzzleStep('p042', 'Sua vez! Existe um garfo disponível para as brancas: ache o lance que ataca duas peças ao mesmo tempo.', 'Garfo! O adversário só consegue salvar uma das peças.', 'Procure um lance que dê xeque (ou ataque o rei) e, ao mesmo tempo, ataque outra peça valiosa.'),
      puzzleStep('p045', 'Mais um. Ache o garfo de cavalo.', 'Garfo de cavalo!', 'O cavalo salta em "L". Procure uma casa de onde ele ataque o rei e outra peça ao mesmo tempo.'),
      puzzleStep('p046', 'Último desta lição: ache o garfo.', 'Isso! Dois alvos, um só lance.', 'Procure uma casa de onde o cavalo ataque duas peças valiosas.'),
      {
        text: 'Hábito para os garfos: antes de cada lance, olhe onde as peças do adversário estão "alinhadas" em casas que um cavalo (ou uma dama) alcança. E, para se defender, faça a mesma pergunta ao contrário: "alguma peça dele pode me garfar no próximo lance?"',
      },
    ],
  },
  {
    id: 'xeque-duplo',
    title: 'Xeque duplo',
    summary: 'Dois xeques ao mesmo tempo: o rei é obrigado a se mexer, e não há como bloquear ou capturar.',
    minutes: 5,
    steps: [
      {
        text: 'XEQUE DUPLO: duas peças dão xeque no mesmo lance. Como é impossível bloquear ou capturar as duas ao mesmo tempo, o rei é OBRIGADO a se mover. Se não houver casa livre, é mate — mesmo que a peça que dá xeque possa ser capturada! Normalmente ele aparece quando uma peça se move e "descobre" o ataque de outra (ataque descoberto).',
      },
      {
        text: 'Aqui o cavalo em e4 bloqueia a torre da coluna e. Quando ele se move para dar xeque, a torre também ataca o rei: xeque duplo! O rei preto está cercado pelas próprias peças. Dê o mate.',
        fen: '3qkb2/3p1pp1/8/8/4N3/8/PPP2PPP/4R1K1 w - - 0 1',
        arrows: [['e1', 'e8']],
        task: { accept: ['e4d6', 'e4f6'], success: 'Xeque duplo e mate! A dama preta não pode capturar o cavalo: só o rei podia se mover.', hint: 'Mova o cavalo para uma casa de onde ele ataque o rei em e8: d6 ou f6.', expectMate: true, engineBest: true },
      },
      {
        text: 'Quiz: por que o xeque duplo é tão forte?',
        quiz: {
          question: 'Por que o xeque duplo é tão forte?',
          options: ['Porque vale dois pontos', 'Porque só o rei pode responder: não dá para bloquear nem capturar as duas peças', 'Porque a dama adversária fica cravada', 'Porque encerra a partida sempre'],
          answer: 1,
          explain: 'Com dois xeques ao mesmo tempo, a única resposta legal é mover o rei. Não adianta capturar nem bloquear um dos atacantes.',
        },
      },
    ],
  },
  {
    id: 'mates-classicos',
    title: 'Mates clássicos',
    summary: 'Mate do corredor, mate de sufocação e o mate com bispo e dama na diagonal.',
    minutes: 9,
    steps: [
      {
        text: 'Conhecer os padrões de mate acelera muito o seu jogo: você passa a enxergá-los de longe. O primeiro é o MATE DO CORREDOR: o rei preso atrás dos próprios peões leva mate por uma torre ou dama na última fileira.',
        fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1',
        arrows: [['a1', 'a8']],
        task: { accept: ['a1a8'], success: 'Mate do corredor! Por isso é bom abrir uma "janela" (h3, g3) para o rei.', hint: 'Leve a torre até a última fileira (a8).', expectMate: true, engineBest: true },
      },
      {
        text: 'MATE DE SUFOCAÇÃO: o rei está cercado pelas próprias peças e um cavalo dá o xeque. O cavalo é a única peça que ninguém pode bloquear. Dê o mate.',
        fen: '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1',
        task: { accept: ['g5f7'], success: 'Sufocação! O rei preto não tem para onde ir.', hint: 'O cavalo em g5 pode ir para f7, de onde ataca h8.', expectMate: true, engineBest: true },
      },
      {
        text: 'MATE COM DAMA E BISPO NA DIAGONAL: o bispo em b1 protege a dama que captura em h7. Quando o rei roca e o peão h7 só está protegido pelo rei, esse padrão aparece muito. Dê o mate.',
        fen: '5rk1/5ppp/8/8/8/3Q4/5PPP/1B4K1 w - - 0 1',
        arrows: [['b1', 'h7']],
        task: { accept: ['d3h7'], success: 'Dama e bispo em bateria: mate!', hint: 'A dama e o bispo estão na mesma diagonal, b1–h7. Capture o peão h7.', expectMate: true, engineBest: true },
      },
      puzzleStep('p048', 'Mate em 1: ache o lance que termina a partida.', 'Xeque-mate!', 'Procure um xeque em que o rei não tenha como fugir, bloquear ou capturar.'),
      puzzleStep('p052', 'Outro mate em 1.', 'Xeque-mate!', 'O rei está preso. Qual xeque fecha todas as saídas?'),
      {
        text: 'Dica final: ao treinar mates, para cada posição pergunte "quais casas o rei pode usar?" e "quem protege a peça que dá xeque?". No menu, o treino de táticas tem uma categoria só de mates.',
      },
    ],
  },
  {
    id: 'defender',
    title: 'Como se defender de ameaças',
    summary: 'As cinco respostas a um ataque e como evitar o mate do corredor.',
    minutes: 7,
    steps: [
      {
        text: 'Quando o adversário ameaça algo, você tem cinco respostas: (1) MOVER a peça ameaçada, (2) PROTEGÊ-LA, (3) CAPTURAR a peça que ameaça, (4) BLOQUEAR o caminho, (5) CONTRA-ATACAR com algo maior. Antes de escolher, descubra de verdade qual é a ameaça: muita gente defende o que não estava em perigo.',
      },
      {
        text: 'Quiz: um cavalo seu está atacado por um peão adversário. Qual é a melhor resposta?',
        quiz: {
          question: 'Um cavalo seu está atacado por um peão adversário. Qual é a melhor resposta?',
          options: ['Proteger o cavalo com outra peça', 'Mover o cavalo (ou capturar o peão, se for seguro)', 'Ignorar: o cavalo é protegido', 'Trocar a dama'],
          answer: 1,
          explain: 'Um peão vale 1 ponto e o cavalo 3. Mesmo protegido, você perderia material trocando o cavalo pelo peão. Saia dali, ou capture o peão se der.',
        },
      },
      {
        text: 'CUIDADO COM O CORREDOR: as pretas ameaçam Td1#, porque seu rei está preso atrás dos próprios peões. Abra uma janela (um lance de peão) ou dê espaço ao rei para evitar o mate. Escolha uma defesa.',
        fen: '3r2k1/R4ppp/8/8/8/8/5PPP/6K1 w - - 0 1',
        task: { accept: ['h2h3', 'g1f1', 'g2g4', 'h2h4'], success: 'Defendido! Agora o rei tem uma casa de fuga.', hint: 'Dê uma casa de fuga ao rei: um lance de peão (h3) ou o rei para f1.', avoidMate: true },
      },
      {
        text: 'Resumo: antes de cada lance, olhe o que o adversário ameaça. Uma defesa ativa (que também ataca) é sempre melhor que uma passiva.',
      },
    ],
  },
  {
    id: 'pecas-soltas',
    title: 'Caçando peças soltas',
    summary: 'Uma peça sem proteção é um presente. Aprenda a achar as dele e a proteger as suas.',
    minutes: 7,
    steps: [
      {
        text: 'PEÇA SOLTA é uma peça que ninguém protege. Em quase todo erro de iniciante há uma peça solta. Seu trabalho tem duas partes: (1) achar as peças soltas do adversário e atacá-las; (2) não deixar as suas soltas. Os dois valem tanto quanto uma boa abertura.',
      },
      puzzleStep('p112', 'Ache uma peça solta do adversário e capture-a.', 'Peça solta! Estava de graça.', 'Procure uma peça preta que nenhuma outra peça protege.'),
      puzzleStep('p114', 'Ache a peça solta e capture-a.', 'Boa! Capturar peças soltas é o jeito mais seguro de ganhar material.', 'Ataque ou capture a peça que não tem proteção.'),
      puzzleStep('p108', 'Mais uma: ache o lance que ataca uma peça solta.', 'Isso! Agora ela precisa fugir ou ser protegida.', 'Existe uma peça preta sem proteção. Qual lance ataca (ou captura) ela?'),
      {
        text: 'Hábito: depois de cada lance seu e antes de apertar o botão, olhe de novo todas as suas peças e pergunte "alguma está solta?". Isso é o que mais separa quem joga bem de quem perde peças.',
      },
    ],
  },
];
