import type { Score } from './uci';

/** Percentual da barra ocupado pelas brancas (0–100). */
export function whitePercent(score: Score | null): number {
  if (!score) return 50;
  if ('mate' in score) return score.mate > 0 ? 100 : 0;
  return 100 / (1 + Math.exp(-score.cp / 400));
}

/** Texto curto: "+1.3", "-0.4", "M3" (mate das brancas em 3) ou "-M2". */
export function formatScore(score: Score | null): string {
  if (!score) return '0.0';
  if ('mate' in score) return `${score.mate < 0 ? '-' : ''}M${Math.abs(score.mate)}`;
  const v = score.cp / 100;
  return `${v > 0 ? '+' : ''}${v.toFixed(1)}`;
}
