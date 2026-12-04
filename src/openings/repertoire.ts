export type OpeningLine = { name: string; san: string[] };

export type Opening = {
  id: string;
  title: string;
  /** Lado que o usuário joga. */
  side: 'w' | 'b';
  summary: string;
  /** Ideias principais para lembrar depois que a linha termina. */
  ideas: string[];
  lines: OpeningLine[];
};

const mv = (s: string) => s.split(/\s+/).filter(Boolean);

// As linhas são lances principais bem conhecidos. repertoire.test.ts confere a legalidade de cada lance
// e que nenhuma linha termina numa posição perdida (Stockfish).
export const OPENINGS: Opening[] = [
  {
    id: 'italiana', title: 'Partida Italiana', side: 'w',
    summary: 'Desenvolvimento rápido, bispo mirando f7 e jogo claro no centro. Ótima para começar.',
    ideas: ['O bispo em c4 mira f7, o ponto fraco das pretas.', 'c3 e d4 preparam o centro; d3 é a versão calma (Pianissimo).', 'Faça o roque cedo e traga as torres ao centro.'],
    lines: [
      { name: 'Italiana com c3 e d4', san: mv('e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5 exd5 Nxd5') },
      { name: 'Giuoco Pianissimo (calma)', san: mv('e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O') },
    ],
  },
  {
    id: 'espanhola', title: 'Espanhola (Ruy López)', side: 'w',
    summary: 'A abertura clássica: pressiona o cavalo que defende e5 e dá um jogo rico por décadas.',
    ideas: ['Bb5 ataca o cavalo que defende o peão e5.', 'Depois do roque e de Te1, c3 e d4 ocupam o centro.', 'Retire o bispo para b3 e mantenha a pressão.'],
    lines: [{ name: 'Espanhola fechada', san: mv('e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3') }],
  },
  {
    id: 'gambito-dama', title: 'Gambito da Dama', side: 'w',
    summary: 'Ataca o centro das pretas com um peão. Posições sólidas e fáceis de entender.',
    ideas: ['c4 ataca o peão d5 e tenta abrir o centro.', 'Cravar o cavalo f6 com Bg5 aumenta a pressão em d5.', 'Desenvolva os cavalos antes de decidir o peão f.'],
    lines: [
      { name: 'Gambito da Dama recusado', san: mv('d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4') },
      { name: 'Gambito da Dama aceito', san: mv('d4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6') },
    ],
  },
  {
    id: 'londres', title: 'Sistema Londres', side: 'w',
    summary: 'Um esquema fácil: os mesmos lances contra quase tudo. Bom para quem está começando.',
    ideas: ['O bispo sai para f4 ANTES de e3.', 'Monte o triângulo d4, e3, c3 e jogue Nbd2 e Bd3.', 'Procure o avanço e4 quando as peças estiverem prontas.'],
    lines: [{ name: 'Londres contra Gambito/Índia', san: mv('d4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O Nbd2 c5 c3 Nc6 Bd3') }],
  },
  {
    id: 'siciliana', title: 'Siciliana (Najdorf)', side: 'b',
    summary: 'A resposta mais ambiciosa a e4: as pretas jogam para ganhar, com desequilíbrio.',
    ideas: ['c5 ataca d4 sem espelhar as brancas.', 'a6 vigia b5 e prepara b5 ou e5.', 'Posições afiadas: conheça bem o centro antes de atacar.'],
    lines: [{ name: 'Najdorf, 6.Be3 e5', san: mv('e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6') }],
  },
  {
    id: 'francesa', title: 'Defesa Francesa', side: 'b',
    summary: 'Sólida: cadeia de peões e6-d5 e contra-ataque no centro com c5.',
    ideas: ['e6 e d5 formam uma estrutura firme.', 'O bispo de c8 é o ponto fraco: procure ativá-lo.', 'Ataque a base da cadeia de peões brancos com c5.'],
    lines: [{ name: 'Francesa clássica', san: mv('e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7 Bxe7 Qxe7 f4 O-O Nf3 c5') }],
  },
  {
    id: 'caro-kann', title: 'Caro-Kann', side: 'b',
    summary: 'Sólida e simples: peão em c6, d5 e bispo para fora antes de e6. Poucos riscos.',
    ideas: ['c6 prepara d5 sem trancar o bispo de c8.', 'Traga o bispo para f5 ou g4 ANTES de jogar e6.', 'Estrutura sólida: poucas fraquezas.'],
    lines: [{ name: 'Caro-Kann clássica', san: mv('e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7 h5 Bh7 Bd3 Bxd3 Qxd3 e6') }],
  },
  {
    id: 'escandinava', title: 'Defesa Escandinava', side: 'b',
    summary: 'Ataque direto ao centro desde o primeiro lance. Poucas variantes para decorar.',
    ideas: ['d5 desafia o peão e4 logo de cara.', 'A dama sai cedo, mas se retira para a5 ganhando tempo.', 'Depois, desenvolva rápido e faça o roque.'],
    lines: [{ name: 'Escandinava com Qa5', san: mv('e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6') }],
  },
  {
    id: 'indias-rei', title: 'Índia do Rei', side: 'b',
    summary: 'As pretas deixam o centro para as brancas e depois o atacam: bispo fianqueado e contra-ataque.',
    ideas: ['O bispo em g7 vigia a longa diagonal.', 'Roque curto e depois e5 ou c5 para atacar o centro.', 'O plano típico é atacar o rei branco com peões do flanco do rei.'],
    lines: [{ name: 'Índia do Rei clássica', san: mv('d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7') }],
  },
  {
    id: 'dois-cavalos', title: 'Defesa dos Dois Cavalos', side: 'b',
    summary: 'Resposta ativa à Italiana: as pretas contra-atacam em vez de só defender.',
    ideas: ['Nf6 ataca e4 no lance 3.', 'Depois de Ng5, d5! é o lance chave para abrir o centro.', 'As pretas pagam um peão por atividade: exige cuidado.'],
    lines: [{ name: 'Dois Cavalos, linha principal', san: mv('e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6 Be2 h6 Nf3 e4') }],
  },
];
