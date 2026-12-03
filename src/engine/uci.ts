/** Cliente mínimo do protocolo UCI, independente de como o motor é executado. */

export interface Transport {
  send(cmd: string): void;
  /** Registra o receptor das linhas de saída do motor. */
  onLine(cb: (line: string) => void): void;
}

/** Pontuação em centipeões OU mate em N lances, sempre da perspectiva das brancas. */
export type Score = { cp: number } | { mate: number };

export type SearchResult = {
  /** Ex.: "e2e4" ou "e7e8q"; null se não há lance (mate/afogamento). */
  bestMove: string | null;
  score: Score | null;
  pv: string[];
  depth: number;
};

export function parseUciMove(uci: string) {
  return {
    from: uci.slice(0, 2),
    to: uci.slice(2, 4),
    promotion: uci.length > 4 ? (uci[4] as 'q' | 'r' | 'b' | 'n') : undefined,
  };
}

export class UciEngine {
  private options: Record<string, string | number> = {};
  private lineHandler: ((l: string) => void) | null = null;
  private queue: Promise<unknown> = Promise.resolve();
  private searching = false;

  constructor(private t: Transport) {
    t.onLine((l) => this.lineHandler?.(l));
  }

  /** Espera uma linha que satisfaça o predicado. */
  private waitFor(pred: (l: string) => boolean): Promise<string> {
    return new Promise((resolve) => {
      this.lineHandler = (l) => {
        if (pred(l)) {
          this.lineHandler = null;
          resolve(l);
        }
      };
    });
  }

  private enqueue<T>(fn: () => Promise<T>): Promise<T> {
    const run = this.queue.then(fn, fn);
    this.queue = run.catch(() => undefined);
    return run;
  }

  init(): Promise<void> {
    return this.enqueue(async () => {
      const ok = this.waitFor((l) => l === 'uciok');
      this.t.send('uci');
      await ok;
      await this.sync();
    });
  }

  private async sync() {
    const ready = this.waitFor((l) => l === 'readyok');
    this.t.send('isready');
    await ready;
  }

  /** Envia apenas as opções que mudaram. */
  private applyOptions(opts: Record<string, string | number>) {
    for (const [k, v] of Object.entries(opts)) {
      if (this.options[k] !== v) {
        this.t.send(`setoption name ${k} value ${v}`);
        this.options[k] = v;
      }
    }
  }

  newGame(): Promise<void> {
    return this.enqueue(async () => {
      this.t.send('ucinewgame');
      await this.sync();
    });
  }

  /**
   * Busca na posição `fen`. `go` é o trecho após "go", ex.: "depth 8" ou "movetime 500".
   */
  search(fen: string, go: string, opts: Record<string, string | number> = {}): Promise<SearchResult> {
    return this.enqueue(async () => {
      this.applyOptions(opts);
      const whiteToMove = fen.split(' ')[1] !== 'b';
      const result: SearchResult = { bestMove: null, score: null, pv: [], depth: 0 };

      const done = new Promise<void>((resolve) => {
        this.lineHandler = (l) => {
          if (l.startsWith('info') && /\bscore\b/.test(l) && !/\bupperbound\b|\blowerbound\b/.test(l)) {
            const d = l.match(/\bdepth (\d+)/);
            const cp = l.match(/\bscore cp (-?\d+)/);
            const mate = l.match(/\bscore mate (-?\d+)/);
            const pv = l.match(/\bpv (.+)$/);
            if (d) result.depth = Number(d[1]);
            const sign = whiteToMove ? 1 : -1;
            if (cp) result.score = { cp: sign * Number(cp[1]) };
            else if (mate) result.score = { mate: sign * Number(mate[1]) };
            if (pv) result.pv = pv[1].trim().split(/\s+/);
          } else if (l.startsWith('bestmove')) {
            const m = l.split(/\s+/)[1];
            result.bestMove = m && m !== '(none)' && m !== '0000' ? m : null;
            this.lineHandler = null;
            resolve();
          }
        };
      });

      this.searching = true;
      this.t.send(`position fen ${fen}`);
      this.t.send(`go ${go}`);
      await done;
      this.searching = false;
      return result;
    });
  }

  /** Interrompe a busca em andamento (o search() resolve com o melhor até aqui). */
  stop() {
    if (this.searching) this.t.send('stop');
  }

  quit() {
    this.t.send('quit');
  }
}
