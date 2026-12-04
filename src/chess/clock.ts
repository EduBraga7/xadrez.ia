export type TimeControl = { id: string; label: string; /** Tempo inicial em segundos. */ base: number; /** Acréscimo por lance, em segundos. */ inc: number };

export const TIME_CONTROLS: TimeControl[] = [
  { id: 'none', label: 'Sem relógio', base: 0, inc: 0 },
  { id: '3+0', label: '3 min', base: 180, inc: 0 },
  { id: '5+0', label: '5 min', base: 300, inc: 0 },
  { id: '10+0', label: '10 min', base: 600, inc: 0 },
  { id: '5+3', label: '5 | 3', base: 300, inc: 3 },
  { id: '15+10', label: '15 | 10', base: 900, inc: 10 },
];

export const findTimeControl = (id?: string | null): TimeControl | null => {
  const t = TIME_CONTROLS.find((x) => x.id === id);
  return t && t.base > 0 ? t : null;
};

export type Clocks = { w: number; b: number };

export const initialClocks = (tc: TimeControl): Clocks => ({ w: tc.base * 1000, b: tc.base * 1000 });

/** Desconta `elapsedMs` de quem está na vez. Nunca fica negativo. */
export function tick(c: Clocks, turn: 'w' | 'b', elapsedMs: number): Clocks {
  return { ...c, [turn]: Math.max(0, c[turn] - Math.max(0, elapsedMs)) };
}

/** Acrescenta o incremento a quem acabou de jogar. */
export function addIncrement(c: Clocks, mover: 'w' | 'b', tc: TimeControl): Clocks {
  return { ...c, [mover]: c[mover] + tc.inc * 1000 };
}

/** "3:05"; abaixo de 10 s mostra décimos ("0:07.4"). */
export function formatClock(ms: number): string {
  const total = Math.max(0, ms);
  if (total < 10000) {
    const s = Math.floor(total / 1000);
    return `0:0${s}.${Math.floor((total % 1000) / 100)}`;
  }
  const secs = Math.ceil(total / 1000);
  const m = Math.floor(secs / 60);
  return `${m}:${String(secs % 60).padStart(2, '0')}`;
}

/** Resultado PGN quando `loser` perde por tempo. */
export const timeoutResult = (loser: 'w' | 'b') => (loser === 'w' ? '0-1' : '1-0');
