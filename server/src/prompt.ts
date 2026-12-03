import { Chess } from 'chess.js';

export type Cls = 'best' | 'good' | 'inaccuracy' | 'mistake' | 'blunder';

export type Facts =
  | {
      task: 'move_review';
      /** Posição ANTES do lance jogado. */
      fen: string;
      playedSan: string;
      playedBy: 'w' | 'b';
      cls: Cls;
      /** Chance de vitória perdida, em pontos percentuais. */
      lossPct: number;
      /** Melhor lance do motor na posição (SAN). */
      bestSan?: string;
      /** Melhor resposta do adversário depois do lance jogado (SAN). */
      replySan?: string;
      /** Avaliação em peões, perspectiva das brancas, antes e depois. */
      evalBefore: number;
      evalAfter: number;
      tag?: string;
    }
  | {
      task: 'position';
      fen: string;
      /** Quem pergunta joga com essa cor. */
      asking: 'w' | 'b';
      question: 'best' | 'threat';
      /** Melhor lance do motor (SAN) e sua linha principal (SAN). */
      bestSan?: string;
      lineSan?: string[];
      evalPawns: number;
    };

const CLS_PT: Record<Cls, string> = {
  best: 'o melhor lance', good: 'um bom lance', inaccuracy: 'uma imprecisão', mistake: 'um erro', blunder: 'um erro grave',
};

export const SYSTEM_PROMPT = `Você é um treinador de xadrez paciente e claro, falando com um iniciante (cerca de 600 de rating) em português do Brasil.

Regras:
- Responda em 2 a 4 frases curtas, sem jargão. Se usar um termo (garfo, cravada, peça solta), explique em poucas palavras.
- Use SOMENTE os fatos fornecidos (posição, lances e avaliações do motor Stockfish). Nunca invente variantes, ameaças ou lances que não estejam nos dados. Se os dados não bastam para explicar o motivo, diga isso com honestidade.
- Avaliações estão em peões, da perspectiva das brancas (positivo = brancas melhor).
- Cite lances em notação algébrica (ex.: Cf3) e, quando útil, diga em qual casa está cada peça mencionada.
- Seja encorajador, sem condescendência. Termine com uma dica prática que o aluno possa aplicar na próxima partida.
- Não use markdown nem listas; apenas texto corrido.`;

const side = (c: 'w' | 'b') => (c === 'w' ? 'brancas' : 'pretas');
const pawns = (n: number) => `${n > 0 ? '+' : ''}${n.toFixed(1)}`;

/** Lista as peças por cor, para o modelo não precisar "ler" o FEN. */
export function describePosition(fen: string): string {
  const c = new Chess(fen);
  const names: Record<string, string> = { k: 'Rei', q: 'Dama', r: 'Torre', b: 'Bispo', n: 'Cavalo', p: 'Peão' };
  const by: Record<'w' | 'b', string[]> = { w: [], b: [] };
  for (const row of c.board()) for (const p of row) if (p) by[p.color].push(`${names[p.type]} ${p.square}`);
  return `Brancas: ${by.w.join(', ')}\nPretas: ${by.b.join(', ')}\nVez de: ${side(c.turn())}\n\n${c.ascii()}`;
}

export function buildUserPrompt(f: Facts): string {
  const board = describePosition(f.fen);
  if (f.task === 'move_review') {
    const lines = [
      `Posição ANTES do lance:\n${board}`,
      '',
      `As ${side(f.playedBy)} jogaram ${f.playedSan}. O motor classifica como ${CLS_PT[f.cls]}${f.lossPct >= 2 ? ` (perdeu cerca de ${Math.round(f.lossPct)}% de chance de vitória)` : ''}.`,
      `Avaliação antes: ${pawns(f.evalBefore)}; depois: ${pawns(f.evalAfter)}.`,
    ];
    if (f.bestSan && f.cls !== 'best') lines.push(`O melhor lance do motor era ${f.bestSan}.`);
    if (f.replySan) lines.push(`Depois do lance jogado, a melhor resposta do adversário é ${f.replySan}.`);
    if (f.tag) lines.push(`Padrão detectado: ${f.tag}.`);
    lines.push('', 'Explique ao aluno, de forma simples, por que esse lance foi assim e o que ele deveria ter pensado.');
    return lines.join('\n');
  }
  const lines = [`Posição atual:\n${board}`, '', `O aluno joga de ${side(f.asking)}. Avaliação do motor: ${pawns(f.evalPawns)}.`];
  const line = f.lineSan?.length ? ` (linha: ${f.lineSan.join(' ')})` : '';
  if (f.bestSan) {
    lines.push(
      f.question === 'best'
        ? `Melhor lance do motor: ${f.bestSan}${line}.`
        : `Se o aluno passasse a vez, o melhor lance do adversário seria ${f.bestSan}${line} — essa é a ameaça. (Avaliação acima já considera esse cenário.)`,
    );
  }
  lines.push(
    '',
    f.question === 'best'
      ? 'Explique por que esse é o melhor lance e qual é a ideia por trás dele.'
      : 'Explique o que o adversário está ameaçando agora e como o aluno pode se defender.',
  );
  return lines.join('\n');
}
