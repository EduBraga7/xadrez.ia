import type { LessonStep } from './types';

type Quiz = NonNullable<LessonStep['quiz']>;

/** Embaralha as opções de forma determinística (mesma ordem para o mesmo texto), mantendo o gabarito correto. */
export function shuffleQuiz(q: Quiz, seed: string): { options: string[]; answer: number } {
  let h = 2166136261;
  for (const ch of seed + q.question) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const rnd = () => { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; return h / 4294967296; };
  const idx = q.options.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return { options: idx.map((i) => q.options[i]), answer: idx.indexOf(q.answer) };
}
