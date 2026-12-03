// Gera puzzles de tática a partir de partidas "descuidadas" jogadas pelo Stockfish.
// Uso: node scripts/gen-puzzles.js <seed> <saida.json> [minutos]
// Cada puzzle é verificado pelo motor: o lance é único (mate ou ganho claro de material).
const fs = require('fs');
const { Chess } = require('chess.js');

const seed = Number(process.argv[2] || 1);
const outFile = process.argv[3] || `puzzles-${seed}.json`;
const minutes = Number(process.argv[4] || 10);
const deadline = Date.now() + minutes * 60 * 1000;

function rng(a) { // mulberry32
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const rand = rng(seed * 7919);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];

let cb = () => {};
const sf = require('stockfish')('lite-single', (l) => cb(l));
const send = (c) => sf.processCommand(c);
const waitLine = (pred) => new Promise((res) => { cb = (l) => { if (pred(l)) { cb = () => {}; res(l); } }; });

async function init() {
  let p = waitLine((l) => l === 'uciok'); send('uci'); await p;
  p = waitLine((l) => l === 'readyok'); send('isready'); await p;
}

/** Retorna as linhas (multipv) do último depth, com score da perspectiva de quem joga. */
async function analyse(fen, depth, multipv = 1) {
  send(`setoption name MultiPV value ${multipv}`);
  send(`setoption name Skill Level value 20`);
  const lines = {};
  const done = new Promise((res) => {
    cb = (l) => {
      if (l.startsWith('info') && / pv /.test(l) && /score (cp|mate)/.test(l) && !/bound/.test(l)) {
        const i = Number((l.match(/multipv (\d+)/) || [0, 1])[1]);
        const cp = l.match(/score cp (-?\d+)/), mate = l.match(/score mate (-?\d+)/);
        lines[i] = { score: cp ? { cp: +cp[1] } : { mate: +mate[1] }, pv: l.split(' pv ')[1].trim().split(/\s+/) };
      } else if (l.startsWith('bestmove')) { cb = () => {}; res(); }
    };
  });
  send(`position fen ${fen}`); send(`go depth ${depth}`);
  await done;
  return Object.keys(lines).sort((a, b) => a - b).map((k) => lines[k]);
}

const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };

function themeOf(fen, uci) {
  const c = new Chess(fen);
  const mv = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  const mover = mv.color, opp = mover === 'w' ? 'b' : 'w';
  // Garfo: a peça movida passa a atacar 2+ peças inimigas valiosas/soltas.
  const sqs = [];
  for (const row of c.board()) for (const p of row) if (p && p.color === opp && p.type !== 'k') sqs.push(p);
  const attacked = sqs.filter((p) => c.attackers(p.square, mover).includes(mv.to) &&
    (VALUE[p.type] > VALUE[mv.piece] || c.attackers(p.square, opp).length === 0));
  const kingAttacked = c.inCheck() && c.attackers(c.board().flat().find((p) => p && p.type === 'k' && p.color === opp).square, mover).includes(mv.to);
  if (mv.piece !== 'k' && !mv.captured && (attacked.length + (kingAttacked ? 1 : 0)) >= 2) return 'Garfo';
  if (mv.captured) {
    const before = new Chess(fen);
    if (before.attackers(mv.to, opp).length === 0) return 'Peça solta';
    return 'Ganho de material';
  }
  return 'Ganho de material';
}

async function difficulty(fen, best) {
  for (const d of [1, 2, 3, 4, 6]) {
    const l = await analyse(fen, d, 1);
    if (l[0] && l[0].pv[0] === best) return d <= 2 ? 1 : d <= 4 ? 2 : 3;
  }
  return 3;
}

const puzzles = [];
const seen = new Set();
const save = () => fs.writeFileSync(outFile, JSON.stringify(puzzles, null, 1));

async function considerPosition(fen) {
  const key = fen.split(' ').slice(0, 2).join(' ');
  if (seen.has(key)) return;
  seen.add(key);
  const c = new Chess(fen);
  if (c.isGameOver()) return;
  const moves = c.moves({ verbose: true });
  if (moves.length < 2) return;

  // Mate em 1: todos os lances que dão mate, sem usar o motor.
  const mates1 = moves.filter((m) => { const t = new Chess(fen); t.move(m); return t.isCheckmate(); });
  const turn = c.turn();
  if (mates1.length > 0) {
    // não aceita posições com muita sobra (ex.: 10 mates)
    if (mates1.length <= 3 && puzzles.filter((p) => p.theme === 'Mate em 1').length < 45) {
      puzzles.push({ id: '', fen, turn, theme: 'Mate em 1', difficulty: await difficulty(fen, mates1[0].lan), solution: [mates1[0].lan], accept: mates1.map((m) => m.lan) });
      save();
    }
    return;
  }
  const lines = await analyse(fen, 12, 2);
  if (lines.length < 2) return;
  const [a, b] = lines;
  const best = a.pv[0];
  // Mate forçado único em 2 ou 3.
  if ('mate' in a.score && a.score.mate >= 2 && a.score.mate <= 3 && !('mate' in b.score && b.score.mate > 0)) {
    const theme = `Mate em ${a.score.mate}`;
    if (puzzles.filter((p) => p.theme === theme).length >= 25) return;
    const need = a.score.mate * 2 - 1;
    if (a.pv.length < need) return;
    puzzles.push({ id: '', fen, turn, theme, difficulty: await difficulty(fen, best), solution: a.pv.slice(0, need) });
    save();
    return;
  }
  // Ganho claro de material: melhor lance muito acima dos demais.
  if ('cp' in a.score && !('mate' in b.score) && a.score.cp >= 250 && b.score.cp <= 80 && a.score.cp - b.score.cp >= 200) {
    if (puzzles.filter((p) => p.theme !== 'Mate em 2' && p.theme !== 'Mate em 3' && p.theme !== 'Mate em 1').length >= 70) return;
    // Evita "recaptura óbvia": exige que o lance não seja só retomar peça recém-perdida? (aceito: nível fácil)
    puzzles.push({ id: '', fen, turn, theme: themeOf(fen, best), difficulty: await difficulty(fen, best), solution: [best] });
    save();
  }
}

async function main() {
  await init();
  let games = 0;
  while (Date.now() < deadline) {
    const g = new Chess();
    games++;
    for (let ply = 0; ply < 90 && !g.isGameOver() && Date.now() < deadline; ply++) {
      const legal = g.moves({ verbose: true });
      let mv;
      if (ply < 4) mv = pick(legal); // abertura aleatória
      else {
        const r = rand();
        if (r < 0.12) mv = pick(legal); // erro
        else {
          const lines = await analyse(g.fen(), 3, 3);
          const cand = lines.map((l) => l.pv[0]);
          const u = pick(cand);
          mv = legal.find((m) => m.lan === u) || pick(legal);
        }
      }
      g.move(mv);
      if (ply >= 8 && ply % 2 === 1) await considerPosition(g.fen());
    }
    process.stderr.write(`seed ${seed}: jogo ${games}, ${puzzles.length} puzzles\n`);
  }
  save();
  sf.terminate();
  console.log(`seed ${seed}: ${puzzles.length} puzzles`);
}
main();
