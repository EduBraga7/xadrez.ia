/** Tabuleiro estático (posição FEN) com casas destacadas, nas cores do app. */
const FILES = 'abcdefgh';

function parseFen(fen: string): (string | null)[][] {
  return fen.split(' ')[0].split('/').map((row) => {
    const out: (string | null)[] = [];
    for (const ch of row) {
      if (/\d/.test(ch)) out.push(...Array(Number(ch)).fill(null));
      else out.push((ch === ch.toUpperCase() ? 'w' : 'b') + ch.toLowerCase());
    }
    return out;
  });
}

const NAMES: Record<string, string> = { k: 'rei', q: 'dama', r: 'torre', b: 'bispo', n: 'cavalo', p: 'peão' };

export function Board({ fen, highlight = [], label }: { fen: string; highlight?: string[]; label: string }) {
  const rows = parseFen(fen);
  return (
    <div className="board" role="img" aria-label={label}>
      {rows.map((row, r) =>
        row.map((piece, f) => {
          const sq = `${FILES[f]}${8 - r}`;
          const dark = (r + f) % 2 === 1;
          return (
            <div key={sq} className={`sq ${dark ? 'dark' : 'light'} ${highlight.includes(sq) ? 'hl' : ''}`}>
              {piece && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/pieces/${piece}.png`} alt="" aria-hidden title={`${NAMES[piece[1]]} ${piece[0] === 'w' ? 'branco' : 'preto'}`} width={64} height={64} />
              )}
              {f === 0 && <span className="coord rank">{8 - r}</span>}
              {r === 7 && <span className="coord file">{FILES[f]}</span>}
            </div>
          );
        }),
      )}
    </div>
  );
}
