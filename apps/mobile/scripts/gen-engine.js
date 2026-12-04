// Gera src/engine/engineAssets.generated.ts com o Stockfish (lite, single-thread) embutido,
// para o app carregar o motor dentro de uma WebView sem depender de arquivos externos.
const fs = require('fs');
const path = require('path');

// Resolve pelo Node: no monorepo o pacote pode estar no node_modules da raiz.
const bin = path.join(path.dirname(require.resolve('stockfish/package.json')), 'bin');
const js = fs.readFileSync(path.join(bin, 'stockfish-19-lite-single.js'), 'utf8');
const wasm = fs.readFileSync(path.join(bin, 'stockfish-19-lite-single.wasm')).toString('base64');

const out = `// ARQUIVO GERADO por scripts/gen-engine.js — não edite nem versione.
// Stockfish.js (GPL-3.0) — https://github.com/nmrugg/stockfish.js
export const STOCKFISH_JS: string = ${JSON.stringify(js)};
export const STOCKFISH_WASM_B64: string = ${JSON.stringify(wasm)};
`;
const dest = path.join(__dirname, '..', 'src', 'engine', 'engineAssets.generated.ts');
fs.writeFileSync(dest, out);
console.log('Motor gerado em', path.relative(process.cwd(), dest), `(${(out.length / 1e6).toFixed(1)} MB)`);
