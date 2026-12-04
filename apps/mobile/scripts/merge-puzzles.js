// Junta as saídas de gen-puzzles.js, remove duplicatas, equilibra por tema e grava src/puzzles/puzzles.json.
// Uso: node scripts/merge-puzzles.js saida1.json saida2.json ...
const fs = require('fs');
const files = process.argv.slice(2);
const all = files.flatMap((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
const seen = new Set();
const uniq = all.filter((p) => { const k = p.fen.split(' ').slice(0, 2).join(' '); if (seen.has(k)) return false; seen.add(k); return true; });

const CAP = { 'Mate em 1': 40, 'Mate em 2': 30, 'Mate em 3': 15, 'Garfo': 30, 'Peça solta': 40, 'Ganho de material': 40 };
const byTheme = {};
for (const p of uniq) (byTheme[p.theme] ||= []).push(p);
let out = [];
for (const [theme, list] of Object.entries(byTheme)) {
  // equilibra dificuldades: ordena por dificuldade e intercala
  const groups = [1, 2, 3].map((d) => list.filter((p) => p.difficulty === d));
  const picked = [];
  while (picked.length < (CAP[theme] ?? 30) && groups.some((g) => g.length)) for (const g of groups) if (g.length && picked.length < (CAP[theme] ?? 30)) picked.push(g.shift());
  out.push(...picked);
}
for (const p of out) if (p.theme === 'Mate em 1') p.difficulty = 1; // vários mates possíveis: sempre fácil
out.sort((a, b) => a.difficulty - b.difficulty || a.theme.localeCompare(b.theme));
out = out.map((p, i) => ({ ...p, id: `p${String(i + 1).padStart(3, '0')}` }));
fs.writeFileSync('src/puzzles/puzzles.json', JSON.stringify(out));
const count = {};
for (const p of out) count[`${p.theme} d${p.difficulty}`] = (count[`${p.theme} d${p.difficulty}`] || 0) + 1;
console.log(out.length, 'puzzles', count);
