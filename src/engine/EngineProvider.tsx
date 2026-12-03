import React, { createContext, useContext, useEffect, useState } from 'react';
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

/** Ponte entre o UciEngine e o WebView: guarda comandos até a página ficar pronta. */
class WebViewBridge implements Transport {
  ready = false;
  private pending: string[] = [];
  private lineCb: (l: string) => void = () => {};
  private inject: (js: string) => void = () => {};

  attach(w: { injectJavaScript(js: string): void } | null) {
    this.inject = w ? (js) => w.injectJavaScript(js) : () => {};
  }

  send(cmd: string) {
    if (this.ready) this.inject(`window.sfSend(${JSON.stringify(cmd)});true;`);
    else this.pending.push(cmd);
  }
  onLine(cb: (l: string) => void) { this.lineCb = cb; }
  emit(line: string) { this.lineCb(line); }
  markReady() {
    this.ready = true;
    this.pending.splice(0).forEach((c) => this.send(c));
  }
}

/** Carrega o Stockfish numa WebView invisível e expõe um UciEngine pronto para uso. */
export function EngineProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<EngineState>({ status: 'loading', engine: null });
  const [html] = useState(() => buildEngineHtml(STOCKFISH_JS, STOCKFISH_WASM_B64));
  const [bridge] = useState(() => new WebViewBridge());
  const [engine] = useState(() => new UciEngine(bridge));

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
      bridge.markReady();
      engine.init().then(() => setState({ status: 'ready', engine }));
    } else if (tag === 'L:') {
      bridge.emit(body);
    } else if (tag === 'E:') {
      setState({ status: 'error', engine: null, message: body });
    }
  }

  return (
    <EngineContext.Provider value={state}>
      {children}
      <View style={styles.hidden} pointerEvents="none">
        <WebView<unknown>
          ref={(w) => bridge.attach(w)}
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
