import type { GameReview, MoveReview, Tag } from './analyze';
import type { GameInfo } from './pgn';
import type { Puzzle } from '../puzzles/types';

export type MistakeItem = {
  /** `err:<partida>:<lance>` — também serve de id de puzzle para a repetição espaçada. */
  id: string;
  gameId: string;
  ply: number;
  fen: string;
  turn: 'w' | 'b';
  bestUci: string;
  /** O que você jogou (SAN). */
  playedSan: string;
  tag?: Tag;
  /** Chance de vitória perdida (pontos percentuais). */
  loss: number;
};

/** Cor do usuário: a registrada na partida ou, em partidas importadas, a do nome informado. */
export function userColor(g: GameInfo, user?: string | null): 'w' | 'b' | null {
  if (g.mine) return g.mine;
  const u = user?.trim().toLowerCase();
  if (!u) return null;
  if (g.white.toLowerCase() === u) return 'w';
  if (g.black.toLowerCase() === u) return 'b';
  return null;
}

/** Erros e erros graves do usuário (com o melhor lance conhecido), do mais grave ao menos grave. */
export function collectMistakes(
  games: GameInfo[],
  reviews: Record<string, GameReview | null | undefined>,
  user?: string | null,
): MistakeItem[] {
  const out: MistakeItem[] = [];
  for (const g of games) {
    const color = userColor(g, user);
    const r = reviews[g.id];
    if (!color || !r) continue;
    for (const m of r.moves as MoveReview[]) {
      if (m.color !== color || (m.cls !== 'mistake' && m.cls !== 'blunder') || !m.bestUci || m.bestUci === m.uci) continue;
      out.push({ id: `err:${g.id}:${m.ply}`, gameId: g.id, ply: m.ply, fen: m.fenBefore, turn: m.color, bestUci: m.bestUci, playedSan: m.san, tag: m.tag, loss: m.loss });
    }
  }
  return out.sort((a, b) => b.loss - a.loss);
}

export const TAG_ADVICE: Record<Tag | 'Outros', { why: string; fix: string; lesson?: string }> = {
  'Peça solta': {
    why: 'Você deixou peças sem proteção, e o adversário as capturou de graça.',
    fix: 'Antes de cada lance, olhe para onde a sua peça vai e para o que fica sem defesa.',
    lesson: 'pecas-soltas',
  },
  Garfo: {
    why: 'Seu lance permitiu um garfo: uma peça do adversário atacou duas ao mesmo tempo.',
    fix: 'Procure casas onde um cavalo ou uma dama adversária ataque duas peças suas.',
    lesson: 'garfos',
  },
  'Mate sofrido': {
    why: 'Seu lance deixou o rei exposto a um mate.',
    fix: 'Confira os xeques do adversário antes de mover peças que protegem o seu rei.',
    lesson: 'seguranca-rei',
  },
  'Oportunidade perdida': {
    why: 'Havia um lance forte (como uma captura ou um mate) e você não o viu.',
    fix: 'Em cada lance procure, nesta ordem, xeques, capturas e ameaças.',
    lesson: 'checklist',
  },
  'Perdeu vantagem': {
    why: 'Você estava melhor e, com um lance, devolveu a vantagem.',
    fix: 'Quando estiver ganhando, troque peças e evite riscos desnecessários.',
    lesson: 'converter',
  },
  Outros: {
    why: 'Erros sem um padrão claro, normalmente por pressa ou por esquecer uma ameaça.',
    fix: 'Use o checklist: o que o adversário ameaça? Meu lance deixa algo solto? Existe algo melhor?',
    lesson: 'checklist',
  },
};

export type MistakeGroup = { tag: Tag | 'Outros'; count: number; lossAvg: number };

/** Agrupa por tipo de erro (maior grupo primeiro). */
export function summarize(items: MistakeItem[]): MistakeGroup[] {
  const by = new Map<Tag | 'Outros', MistakeItem[]>();
  for (const it of items) {
    const k = it.tag ?? 'Outros';
    by.set(k, [...(by.get(k) ?? []), it]);
  }
  return [...by.entries()]
    .map(([tag, list]) => ({ tag, count: list.length, lossAvg: list.reduce((s, x) => s + x.loss, 0) / list.length }))
    .sort((a, b) => b.count - a.count || b.lossAvg - a.lossAvg);
}

/** Transforma um erro seu num exercício: "qual era o melhor lance?". */
export function toPuzzle(it: MistakeItem): Puzzle {
  return {
    id: it.id,
    fen: it.fen,
    turn: it.turn,
    theme: `Seu erro: ${it.tag ?? 'lance fraco'}`,
    difficulty: 2,
    solution: [it.bestUci],
    note: `Você jogou ${it.playedSan} aqui. Qual era o melhor lance?`,
  };
}
