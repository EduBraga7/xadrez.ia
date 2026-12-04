# Identidade visual do Xadrez IA

Conceito: um **cavalo** (a peça que "pensa fora da caixa") + **brilho de IA** (estrela de 4 pontas em verde),
sobre fundo carvão com brilho verde e uma faixa de tabuleiro. Paleta = `src/theme.ts` (#1c1b19, #81b64c, #f2f2f0).

- O contorno do cavalo vem do glifo ♞ da fonte DejaVu Sans (licença livre), convertido em caminho SVG (`knight_black.txt`).
- `gen.py` gera todos os PNGs (ícone, ícone adaptativo, monocromático, splash, logo) via `shot.js` (Playwright).
  Uso: `cd design/brand && python3 gen.py` e copie os PNGs para `assets/`.
- Texto sobre botão verde usa tinta escura (7,1:1); branco sobre verde só dava 2,4:1.
