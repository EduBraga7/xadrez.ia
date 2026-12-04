// Cópia de apps/mobile/src/coach/core/validate.ts (a função da Vercel precisa de imports com .js). Mantenha as duas iguais.
import { Chess } from 'chess.js';
import type { Facts } from './prompt.js';

const SAN = /^[A-Za-z0-9+#=\-xO]{1,12}$/;
const CLS = ['best', 'good', 'inaccuracy', 'mistake', 'blunder'];

const isSan = (v: unknown): v is string => typeof v === 'string' && SAN.test(v);
const optSan = (v: unknown) => v === undefined || isSan(v);
const num = (v: unknown, lo: number, hi: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;
const color = (v: unknown): v is 'w' | 'b' => v === 'w' || v === 'b';

/** Valida o corpo da requisição; retorna os fatos ou uma mensagem de erro. */
export function parseFacts(body: unknown): { ok: true; facts: Facts } | { ok: false; error: string } {
  const b = body as Record<string, any> | null;
  if (!b || typeof b !== 'object') return { ok: false, error: 'Corpo inválido.' };
  if (typeof b.fen !== 'string' || b.fen.length > 100) return { ok: false, error: 'FEN inválido.' };
  try { new Chess(b.fen); } catch { return { ok: false, error: 'FEN inválido.' }; }

  if (b.task === 'move_review') {
    const ok =
      isSan(b.playedSan) && color(b.playedBy) && CLS.includes(b.cls) && num(b.lossPct, 0, 100) &&
      optSan(b.bestSan) && optSan(b.replySan) && num(b.evalBefore, -100, 100) && num(b.evalAfter, -100, 100) &&
      (b.tag === undefined || (typeof b.tag === 'string' && b.tag.length <= 40));
    if (!ok) return { ok: false, error: 'Dados do lance inválidos.' };
    return {
      ok: true,
      facts: {
        task: 'move_review', fen: b.fen, playedSan: b.playedSan, playedBy: b.playedBy, cls: b.cls, lossPct: b.lossPct,
        bestSan: b.bestSan, replySan: b.replySan, evalBefore: b.evalBefore, evalAfter: b.evalAfter, tag: b.tag,
      },
    };
  }
  if (b.task === 'position') {
    const line = b.lineSan;
    const lineOk = line === undefined || (Array.isArray(line) && line.length <= 8 && line.every(isSan));
    const ok = color(b.asking) && (b.question === 'best' || b.question === 'threat') && optSan(b.bestSan) && lineOk && num(b.evalPawns, -100, 100);
    if (!ok) return { ok: false, error: 'Dados da posição inválidos.' };
    return { ok: true, facts: { task: 'position', fen: b.fen, asking: b.asking, question: b.question, bestSan: b.bestSan, lineSan: line, evalPawns: b.evalPawns } };
  }
  if (b.task === 'game_summary') {
    const c = b.counts;
    const countsOk = c && typeof c === 'object' && num(c.inaccuracy, 0, 300) && num(c.mistake, 0, 300) && num(c.blunder, 0, 300);
    const ms = b.moments;
    const momentsOk = Array.isArray(ms) && ms.length <= 3 && ms.every((m: any) =>
      m && num(m.moveNo, 1, 500) && Number.isInteger(m.moveNo) && isSan(m.san) && CLS.includes(m.cls) && optSan(m.bestSan) &&
      (m.tag === undefined || (typeof m.tag === 'string' && m.tag.length <= 40)));
    const ok = color(b.player) && ['win', 'loss', 'draw'].includes(b.result) && num(b.accuracy, 0, 100) && countsOk && momentsOk;
    if (!ok) return { ok: false, error: 'Dados da partida inválidos.' };
    return {
      ok: true,
      facts: {
        task: 'game_summary', fen: b.fen, player: b.player, result: b.result, accuracy: b.accuracy,
        counts: { inaccuracy: c.inaccuracy, mistake: c.mistake, blunder: c.blunder },
        moments: ms.map((m: any) => ({ moveNo: m.moveNo, san: m.san, cls: m.cls, bestSan: m.bestSan, tag: m.tag })),
      },
    };
  }
  return { ok: false, error: 'Tarefa desconhecida.' };
}
