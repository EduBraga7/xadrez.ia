import type { Lesson } from './types';

export const FINAIS: Lesson[] = [
  {
    id: 'rei-ativo',
    title: 'O rei no final de jogo',
    summary: 'No final, o rei vira peça de ataque: leve-o à frente dos peões.',
    minutes: 6,
    steps: [
      {
        text: 'No começo o rei se esconde; no FINAL, quando sobram poucas peças, ele passa a ser uma das peças mais fortes. Ele ajuda a escoltar o peão até a promoção e impede o rei adversário de se aproximar. Regra de ouro: no final, aproxime o seu rei do centro e dos peões.',
      },
      {
        text: 'Final de rei e peão contra rei: o rei da frente "guia" o peão. Aqui as brancas ganham se o rei passar para a frente do peão. Escolha um lance de rei que o leve à frente.',
        fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1',
        task: { accept: ['e6f6', 'e6d6'], success: 'Isso! O rei está na frente do peão, na sexta fileira: vitória garantida.', hint: 'Mova o rei para o lado, na mesma fileira (d6 ou f6), sem recuar.', engineBest: true },
      },
      {
        text: 'Veja a técnica completa: o rei vai à frente, o peão avança protegido, e a nova dama aparece.',
        fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1',
        demo: {
          moves: ['e6f6', 'e8f8', 'e5e6', 'f8e8', 'e6e7', 'e8d7', 'f6f7', 'd7c7', 'e7e8q'],
          notes: ['1. Kf6 — o rei vai para a frente do peão.', '1... Kf8 — o rei preto fica na frente.', '2. e6 — o peão avança com o rei ao lado.', '2... Ke8', '3. e7 — o peão está a uma casa da promoção.', '3... Kd7 — o rei preto ataca o peão.', '4. Kf7 — o rei branco protege o peão e.', '4... Kc7', '5. e8=Q — nasce uma dama. Vitória!'],
        },
      },
      {
        text: 'Quiz: no final de jogo, o que você deve fazer com o seu rei?',
        quiz: {
          question: 'No final de jogo (poucas peças), o que fazer com o rei?',
          options: ['Escondê-lo no canto', 'Levá-lo ao centro e perto dos peões', 'Evitar movê-lo', 'Trocá-lo por uma peça'],
          answer: 1,
          explain: 'Sem damas e torres ameaçando mates, o rei fica seguro e forte. Use-o!',
        },
      },
    ],
  },
  {
    id: 'oposicao',
    title: 'Oposição e casas-chave',
    summary: 'O conceito mais importante dos finais de peão: quem tem a oposição, vence.',
    minutes: 8,
    steps: [
      {
        text: 'OPOSIÇÃO: os dois reis ficam frente a frente na mesma coluna ou fileira, com UMA casa entre eles. Quem ficaria obrigado a se mover perde a oposição e tem que ceder o terreno. Quem tem a oposição "empurra" o rei adversário para trás. Nos finais de peão contra peão, quase tudo depende disso.',
      },
      {
        text: 'CASAS-CHAVE: para um peão ganhar, o seu rei precisa chegar a certas casas à frente do peão (as casas-chave). Se o rei chega na SEXTA fileira à frente do peão, o peão sempre promove. Aqui as brancas jogam: leve o rei à sexta fileira.',
        fen: '3k4/8/8/3K4/3P4/8/8/8 w - - 0 1',
        task: { accept: ['d5d6', 'd5c6', 'd5e6'], success: 'Sexta fileira! Agora o peão avança e promove — o rei preto não consegue impedir.', hint: 'Avance o rei para a 6ª fileira (d6, c6 ou e6).', engineBest: true },
      },
      {
        text: 'Quiz: dois reis frente a frente, com uma casa vazia entre eles, e é a sua vez de jogar sem lances de peão. O que isso significa?',
        quiz: {
          question: 'Os dois reis estão frente a frente, com uma casa entre eles, e é a SUA vez (sem lances de peão). O que isso significa?',
          options: ['Você tem a oposição', 'Seu adversário tem a oposição', 'A partida está empatada', 'Você já ganhou'],
          answer: 1,
          explain: 'Quem precisa mover perde a oposição: é o adversário quem a tem. Por isso, nos finais, "guardar o lance" certo vale mais que um peão.',
        },
      },
      {
        text: 'Resumo: (1) leve o rei à frente do peão; (2) na sexta fileira o peão promove; (3) com o rei atrás do peão, a vitória depende da oposição. Treine com o botão "Dois jogadores" para ver na prática.',
      },
    ],
  },
  {
    id: 'finais-torre',
    title: 'Finais de torre',
    summary: 'Torre atrás do peão passado, corte do rei e o princípio de atividade.',
    minutes: 8,
    steps: [
      {
        text: 'Finais de torre são os mais comuns de todos. Três regras valem ouro: (1) a torre fica ATRÁS do peão passado, seu ou do adversário; (2) torres ativas valem mais que peões a mais; (3) "corte" o rei adversário: com a torre numa coluna ou fileira, ele não consegue atravessar.',
        arrows: [['a1', 'a5']],
        fen: '4k3/8/8/P7/8/8/8/R3K3 w - - 0 1',
      },
      {
        text: 'Aqui a torre branca está atrás do peão passado a5, empurrando-o. Compare: se ela ficasse na frente, ele iria bloqueá-la. Quiz: onde a torre fica mais ativa?',
        quiz: {
          question: 'Onde a torre fica mais ativa em relação a um peão passado?',
          options: ['Na frente do peão', 'Ao lado do peão', 'Atrás do peão', 'Longe do peão'],
          answer: 2,
          explain: 'Atrás do peão, a torre protege o avanço e, quanto mais ele anda, mais casas ela controla. Isso vale para o seu peão e para o do adversário.',
        },
      },
      {
        text: 'Quiz: você está perdendo um peão num final de torres, mas pode colocar sua torre na sétima fileira, atacando peões. O que fazer?',
        quiz: {
          question: 'Num final de torres, você pode perder um peão para colocar sua torre ativa na 7ª fileira, atacando peões. O que fazer?',
          options: ['Nunca sacrificar peão', 'Quase sempre vale a pena: torre ativa vale mais', 'Só se tiver dama', 'Recusar sempre'],
          answer: 1,
          explain: 'Torre passiva perde final. Torre na sétima fileira ataca peões e dá xeques perpétuos. Atividade vale mais que um peão.',
        },
      },
    ],
  },
  {
    id: 'converter',
    title: 'Convertendo uma vantagem',
    summary: 'Está ganhando? Como transformar vantagem em vitória sem estragar tudo.',
    minutes: 7,
    steps: [
      {
        text: 'Ter vantagem não é o mesmo que ganhar: é preciso CONVERTER. Receita simples: (1) simplifique — quando está na frente em material, troque peças (não peões); (2) mantenha o rei seguro; (3) crie um peão passado; (4) não deixe o adversário criar contrajogo; (5) confira se não está afogando.',
      },
      {
        text: 'Quiz: você está com uma peça a mais. Qual troca ajuda mais?',
        quiz: {
          question: 'Você está com uma peça a mais. Que tipo de troca ajuda mais a vencer?',
          options: ['Trocar peões, mantendo as peças', 'Trocar peças, mantendo os peões', 'Não trocar nada', 'Trocar só damas'],
          answer: 1,
          explain: 'Cada troca de peças reduz o risco e deixa a sua vantagem pesar mais. Os peões ficam para criar o peão passado.',
        },
      },
      {
        text: 'Quiz: antes do lance final de um final ganho (ex.: rei e dama contra rei), o que você precisa conferir?',
        quiz: {
          question: 'Antes de um lance "decisivo" num final ganho (ex.: dama contra rei), o que conferir?',
          options: ['Se dá para jogar mais rápido', 'Se o adversário ainda terá algum lance legal (senão é afogamento)', 'Se vale um peão', 'Nada'],
          answer: 1,
          explain: 'Afogamento é o erro mais caro de quem está ganhando: a vitória vira empate. Sempre confira os lances legais do adversário.',
        },
      },
      {
        text: 'Pratique: jogue contra o computador no nível mais fácil e tente vencer simplificando. Depois abra a partida em "Minhas partidas" e veja onde o coach acha que você poderia ter convertido mais rápido.',
      },
    ],
  },
];
