/**
 * Página HTML que roda o Stockfish num Web Worker e conversa com o React Native
 * via ReactNativeWebView.postMessage. O worker e o .wasm são criados a partir de Blobs,
 * então nenhum arquivo externo é necessário (funciona offline e no Expo Go).
 */
export function buildEngineHtml(js: string, wasmB64: string): string {
  // Evita fechar o <script> por acidente.
  const safe = (s: string) => JSON.stringify(s).replace(/</g, '\\u003c');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body><script>
(function () {
  var post = function (m) { window.ReactNativeWebView.postMessage(m); };
  try {
    var b64 = ${safe(wasmB64)};
    var raw = atob(b64);
    var bytes = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    var wasmUrl = URL.createObjectURL(new Blob([bytes], { type: 'application/wasm' }));
    var jsUrl = URL.createObjectURL(new Blob([${safe(js)}], { type: 'text/javascript' }));
    var worker = new Worker(jsUrl + '#' + encodeURIComponent(wasmUrl));
    worker.onmessage = function (e) { if (typeof e.data === 'string') post('L:' + e.data); };
    worker.onerror = function (e) { post('E:' + (e && e.message ? e.message : 'erro no worker')); };
    window.sfSend = function (cmd) { worker.postMessage(cmd); };
    post('R:');
  } catch (err) {
    post('E:' + err);
  }
})();
</script></body></html>`;
}
