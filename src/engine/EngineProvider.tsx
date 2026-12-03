import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { STOCKFISH_JS, STOCKFISH_WASM_B64 } from './engineAssets.generated';
import { buildEngineHtml } from './engineHtml';
import { Transport, UciEngine } from './uci';

type EngineState =
  | { status: 'loading'; engine: null }
  | { status: 'ready'; engine: UciEngine }
  | { status: 'error'; engine: null; message: string };

const EngineContext = createContext<EngineState>({ status: 'loading', engine: null });

export const useEngine = () => useContext(EngineContext);

/** Carrega o Stockfish numa WebView invisível e expõe um UciEngine pronto para uso. */
export function EngineProvider({ children }: { children: React.ReactNode }) {
  const webRef = useRef<WebView<unknown>>(null);
  const [state, setState] = useState<EngineState>({ status: 'loading', engine: null });
  const html = useMemo(() => buildEngineHtml(STOCKFISH_JS, STOCKFISH_WASM_B64), []);

  const lineCb = useRef<(l: string) => void>(() => {});
  const readyRef = useRef(false);
  const pending = useRef<string[]>([]);

  const transport = useMemo<Transport>(() => {
    const flush = (cmd: string) =>
      webRef.current?.injectJavaScript(`window.sfSend(${JSON.stringify(cmd)});true;`);
    return {
      send: (cmd) => (readyRef.current ? flush(cmd) : pending.current.push(cmd)),
      onLine: (cb) => { lineCb.current = cb; },
    };
  }, []);

  const engine = useMemo(() => new UciEngine(transport), [transport]);

  // Se o motor não ficar pronto em 30 s, mostra erro em vez de ficar carregando para sempre.
  useEffect(() => {
    const t = setTimeout(() => {
      setState((s) => (s.status === 'loading' ? { status: 'error', engine: null, message: 'O motor demorou demais para carregar.' } : s));
    }, 30000);
    return () => clearTimeout(t);
  }, []);

  function onMessage(e: WebViewMessageEvent) {
    const data = e.nativeEvent.data;
    const tag = data.slice(0, 2);
    const body = data.slice(2);
    if (tag === 'R:') {
      readyRef.current = true;
      pending.current.splice(0).forEach((c) => transport.send(c));
      engine.init().then(() => setState({ status: 'ready', engine }));
    } else if (tag === 'L:') {
      lineCb.current(body);
    } else if (tag === 'E:') {
      setState({ status: 'error', engine: null, message: body });
    }
  }

  return (
    <EngineContext.Provider value={state}>
      {children}
      <View style={styles.hidden} pointerEvents="none">
        <WebView<unknown>
          ref={webRef}
          originWhitelist={['*']}
          source={{ html, baseUrl: 'https://localhost/' }}
          javaScriptEnabled
          onMessage={onMessage}
          onError={(e) => setState({ status: 'error', engine: null, message: e.nativeEvent.description })}
        />
      </View>
    </EngineContext.Provider>
  );
}

const styles = StyleSheet.create({
  hidden: { position: 'absolute', width: 1, height: 1, opacity: 0 },
});
