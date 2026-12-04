import React, { createContext, useContext, useEffect, useState } from 'react';
import { Transport, UciEngine } from './uci';

type EngineState =
  | { status: 'loading'; engine: null }
  | { status: 'ready'; engine: UciEngine }
  | { status: 'error'; engine: null; message: string };

const EngineContext = createContext<EngineState>({ status: 'loading', engine: null });

export const useEngine = () => useContext(EngineContext);

/** Caminho base do app web (ex.: "/jogar"), definido em app.json → experiments.baseUrl. */
const BASE = (process.env.EXPO_BASE_URL ?? '').replace(/\/$/, '');

/** Na web o Stockfish roda direto num Web Worker (arquivos em public/engine), sem WebView. */
class WorkerTransport implements Transport {
  private lineCb: (l: string) => void = () => {};
  constructor(private worker: Worker) {
    worker.onmessage = (e) => { if (typeof e.data === 'string') this.lineCb(e.data); };
  }
  send(cmd: string) { this.worker.postMessage(cmd); }
  onLine(cb: (l: string) => void) { this.lineCb = cb; }
}

export function EngineProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<EngineState>({ status: 'loading', engine: null });

  useEffect(() => {
    let worker: Worker;
    try {
      const wasm = `${location.origin}${BASE}/engine/stockfish.wasm`;
      worker = new Worker(`${BASE}/engine/stockfish.js#${encodeURIComponent(wasm)}`);
    } catch (e) {
      const message = String(e);
      queueMicrotask(() => setState({ status: 'error', engine: null, message }));
      return;
    }
    worker.onerror = (e) => setState({ status: 'error', engine: null, message: e.message || 'erro no motor' });
    const engine = new UciEngine(new WorkerTransport(worker));
    const t = setTimeout(() => {
      setState((s) => (s.status === 'loading' ? { status: 'error', engine: null, message: 'O motor demorou demais para carregar.' } : s));
    }, 30000);
    engine.init().then(() => setState({ status: 'ready', engine }));
    return () => { clearTimeout(t); worker.terminate(); };
  }, []);

  return <EngineContext.Provider value={state}>{children}</EngineContext.Provider>;
}
