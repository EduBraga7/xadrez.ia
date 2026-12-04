import type { Lesson } from './types';

export const PRATICA: Lesson[] = [
  {
    id: 'checklist',
    title: 'O checklist de cada lance',
    summary: 'Três perguntas antes de mover qualquer peça: o hábito que mais evita erros.',
    minutes: 5,
    steps: [
      {
        text: 'Quase toda partida de iniciante é decidida por um erro de uma jogada só ("blunder"). O melhor remédio é um hábito antes de cada lance. Faça estas três perguntas, nesta ordem: (1) O QUE O ADVERSÁRIO FEZ / AMEAÇA? — o lance dele atacou algo? (2) O MEU LANCE DEIXA ALGO SOLTO OU EM PERIGO? — olhe de novo as casas para onde você vai e as peças que ficam para trás. (3) EXISTE ALGO MELHOR? — xeque, captura ou ameaça, nessa ordem.',
      },
      {
        text: 'Quiz: o adversário acabou de mover um bispo para uma casa que aponta para a sua dama. Qual é a primeira coisa a fazer?',
        quiz: {
          question: 'O adversário moveu um bispo e agora ele aponta para a sua dama. Qual a primeira coisa a fazer?',
          options: ['Atacar a torre dele', 'Ver o que o lance dele ameaça e reagir a isso', 'Fazer o roque', 'Ignorar: ele não capturou nada'],
          answer: 1,
          explain: 'A pergunta 1 do checklist: o que o adversário ameaça? Um ataque à dama pede resposta imediata.',
        },
      },
      {
        text: 'Quiz: você tem uma captura boa à vista. Antes de jogar, o que fazer?',
        quiz: {
          question: 'Você viu uma captura boa. Antes de jogá-la, o que fazer?',
          options: ['Jogar logo: capturar é sempre bom', 'Conferir se a peça capturada era protegida e o que o adversário faz depois', 'Esperar mais um lance', 'Trocar a dama'],
          answer: 1,
          explain: 'Capturar uma peça protegida pode custar uma peça sua. Sempre confira o que o adversário pode fazer em resposta.',
        },
      },
      {
        text: 'No app, esse checklist vira a dupla "Dica" e "Ameaças?": use "Ameaças?" na sua vez para ver o que o adversário quer fazer. Com o tempo, a pergunta vira automática.',
      },
    ],
  },
  {
    id: 'erros-comuns',
    title: 'Os 7 erros mais comuns de iniciantes',
    summary: 'Reconheça os erros que mais custam pontos e como evitá-los.',
    minutes: 7,
    steps: [
      {
        text: 'Os erros mais comuns, em ordem aproximada de custo: (1) deixar peças soltas; (2) ignorar a ameaça do adversário; (3) sair com a dama cedo demais; (4) mexer a mesma peça várias vezes na abertura; (5) esquecer o roque; (6) trocar peças boas por peças ruins por impulso; (7) apressar lances sem checar o óbvio.',
      },
      {
        text: 'Quiz: qual erro está presente quando "você sai com a dama no segundo lance, e o adversário a expulsa com peças em desenvolvimento"?',
        quiz: {
          question: 'Você sai com a dama no segundo lance e o adversário a expulsa desenvolvendo peças. Qual erro é esse?',
          options: ['Sair cedo demais com a dama', 'Deixar peça solta', 'Esquecer o roque', 'Trocar peças ruins'],
          answer: 0,
          explain: 'A dama é valiosa e fácil de atacar. Expulsá-la faz o adversário ganhar tempo (desenvolvimento) de graça.',
        },
      },
      {
        text: 'Quiz: o que fazer quando percebe, depois do lance, que cometeu um erro?',
        quiz: {
          question: 'Você percebeu que cometeu um erro. O que fazer?',
          options: ['Desistir', 'Continuar jogando bem; muitas partidas viram', 'Aceitar empate sempre', 'Parar de olhar o tabuleiro'],
          answer: 1,
          explain: 'Partidas de iniciante são decididas por erros dos dois lados. Continue jogando com atenção: o adversário também erra.',
        },
      },
      {
        text: 'Use o app: depois de cada partida, abra "Minhas partidas" e veja a revisão. Os lances marcados como "erro grave" mostram qual desses sete erros você mais comete.',
      },
    ],
  },
  {
    id: 'estudar',
    title: 'Como estudar com este app',
    summary: 'Uma rotina simples de 20 minutos por dia que realmente funciona.',
    minutes: 4,
    steps: [
      {
        text: 'Uma rotina simples para evoluir (cerca de 20 minutos por dia): (1) 5 minutos de TÁTICAS no menu — a repetição espaçada traz de volta os que você errou; (2) 10 minutos jogando uma partida contra o computador, aumentando o nível quando vencer com folga; (3) 5 minutos revisando em "Minhas partidas": veja os erros graves e peça ao COACH para explicar o motivo.',
      },
      {
        text: 'Quiz: qual atividade mais acelera o aprendizado no xadrez de um iniciante?',
        quiz: {
          question: 'Qual atividade mais acelera o aprendizado?',
          options: ['Só jogar partidas rápidas sem revisar', 'Jogar, revisar os erros e treinar táticas todos os dias', 'Decorar aberturas longas', 'Assistir sem praticar'],
          answer: 1,
          explain: 'Jogar sem revisar repete os mesmos erros. Revisar + táticas diárias é a combinação mais eficiente.',
        },
      },
      {
        text: 'Dica: o coach explica por que um lance foi ruim e o que o mecanismo recomendaria. Use-o quando não entender uma avaliação: entender o motivo vale mais do que memorizar o lance.',
      },
    ],
  },
  {
    id: 'prova-final',
    title: 'Prova final do curso',
    summary: 'Dez perguntas para fechar o curso. Acertou todas? Você está pronto para jogar de verdade.',
    minutes: 8,
    steps: [
      {
        text: 'Prova final! São dez perguntas sobre tudo o que você aprendeu. Leia com calma: você pode tentar de novo se errar. Quando terminar, o curso está completo.',
      },
      { text: 'Pergunta 1 de 10', quiz: { question: 'Qual é o valor aproximado da dama, em pontos?', options: ['5', '9', '3', '12'], answer: 1, explain: 'Dama = 9; torre = 5; bispo e cavalo = 3; peão = 1.' } },
      { text: 'Pergunta 2 de 10', quiz: { question: 'O que é afogamento?', options: ['Um mate rápido', 'O jogador da vez não está em xeque e não tem lance legal: empate', 'Perder a dama', 'Um tipo de roque'], answer: 1, explain: 'Afogamento é empate. É o erro mais caro de quem está ganhando.' } },
      { text: 'Pergunta 3 de 10', quiz: { question: 'Qual dos três princípios de abertura NÃO é verdadeiro?', options: ['Controlar o centro', 'Desenvolver as peças', 'Sair com a dama cedo para atacar', 'Fazer o roque cedo'], answer: 2, explain: 'Sair com a dama cedo costuma perder tempo: ela vira alvo de ataques.' } },
      { text: 'Pergunta 4 de 10', quiz: { question: 'O que significa "Nf3+"?', options: ['Cavalo vai para f3 e dá xeque', 'Peão captura em f3', 'Bispo vai para f3', 'Roque curto'], answer: 0, explain: 'N = cavalo, f3 = casa, + = xeque.' } },
      { text: 'Pergunta 5 de 10', quiz: { question: 'O que é um garfo?', options: ['Uma peça ataca duas ao mesmo tempo', 'Um tipo de abertura', 'Um mate', 'Uma troca de damas'], answer: 0, explain: 'No garfo o adversário só consegue salvar uma das peças atacadas.' } },
      { text: 'Pergunta 6 de 10', quiz: { question: 'No xeque duplo, qual é a única resposta legal?', options: ['Capturar uma das peças', 'Bloquear', 'Mover o rei', 'Fazer o roque'], answer: 2, explain: 'Duas peças dão xeque ao mesmo tempo: só o rei pode se mover.' } },
      { text: 'Pergunta 7 de 10', quiz: { question: 'No final de jogo, o rei deve...', options: ['Ficar escondido', 'Ir ao centro e participar', 'Evitar os peões', 'Ser trocado'], answer: 1, explain: 'Sem damas e torres ameaçando mates, o rei fica seguro e forte.' } },
      { text: 'Pergunta 8 de 10', quiz: { question: 'Onde a torre fica mais ativa em relação a um peão passado?', options: ['Na frente', 'Ao lado', 'Atrás', 'Longe'], answer: 2, explain: 'Atrás do peão, ela o empurra e controla cada vez mais casas.' } },
      { text: 'Pergunta 9 de 10', quiz: { question: 'Qual é o primeiro passo do checklist antes de cada lance?', options: ['Procurar xeques', 'Ver o que o adversário ameaça', 'Fazer o roque', 'Mover a dama'], answer: 1, explain: 'Entender a ameaça do adversário evita a maioria dos erros de uma jogada só.' } },
      { text: 'Pergunta 10 de 10', quiz: { question: 'Você está com uma peça a mais. Que troca ajuda a vencer?', options: ['Trocar peões', 'Trocar peças', 'Não trocar nada', 'Trocar a dama por um peão'], answer: 1, explain: 'Trocar peças simplifica e faz a sua vantagem pesar mais.' } },
      {
        text: 'Parabéns! 🎓 Você concluiu o curso. O que vem agora? Jogue contra o computador, suba de nível, treine táticas todos os dias e revise as suas partidas com o coach. A prática é o que transforma conhecimento em rating.',
      },
    ],
  },
];
