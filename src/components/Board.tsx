import React from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import type { Color, PieceSymbol, Square } from '../chess/game';
import { BOARD_THEMES } from '../settings/settings';
import { useSettings } from '../settings/SettingsProvider';

type Cell = { square: Square; type: PieceSymbol; color: Color } | null;

export const PIECE_GLYPH: Record<PieceSymbol, string> = {
  k: '♚︎', q: '♛︎', r: '♜︎',
  b: '♝︎', n: '♞︎', p: '♟︎',
};

const ARROW = '#E8743B';

type Props = {
  board: Cell[][];
  selected: Square | null;
  targets: Square[];
  lastMove?: { from: Square; to: Square };
  /** 'opponent' = lance do adversário: destaque âmbar e seta. */
  lastMoveBy?: 'me' | 'opponent';
  checkSquare: Square | null;
  /** Setas extras (ex.: demonstrações de lições). */
  arrows?: { from: Square; to: Square; color?: string }[];
  /** Lance sugerido (dica). */
  hint?: { from: Square; to: Square } | null;
  /** Casas de peças ameaçadas. */
  threats?: Square[];
  flipped?: boolean;
  onPressSquare: (sq: Square) => void;
};

export function Board({ board, selected, targets, lastMove, lastMoveBy, checkSquare, arrows, hint, threats, flipped, onPressSquare }: Props) {
  const { width } = useWindowDimensions();
  const { settings } = useSettings();
  const { light: LIGHT, dark: DARK } = BOARD_THEMES[settings.theme];
  const size = Math.min(width, 520);
  const cell = size / 8;
  const center = (sq: Square) => {
    const f = 'abcdefgh'.indexOf(sq[0]);
    const rk = Number(sq[1]) - 1;
    return { x: ((flipped ? 7 - f : f) + 0.5) * cell, y: ((flipped ? rk : 7 - rk) + 0.5) * cell };
  };
  const rows = flipped ? [...board].reverse().map((r) => [...r].reverse()) : board;

  return (
    <View style={{ width: size, height: size }}>
      {rows.map((row, r) => (
        <View key={r} style={styles.row}>
          {row.map((piece, c) => {
            const file = flipped ? 7 - c : c;
            const rank = flipped ? r : 7 - r; // 0 = fileira 1
            const sq = ('abcdefgh'[file] + (rank + 1)) as Square;
            const dark = (file + rank) % 2 === 0;
            const isTarget = targets.includes(sq);
            let bg = dark ? DARK : LIGHT;
            if (lastMove && (sq === lastMove.from || sq === lastMove.to)) {
              bg = lastMoveBy === 'opponent' ? (dark ? '#D9962B' : '#F4C45A') : dark ? '#B9CA43' : '#F5F682';
            }
            if (hint && (sq === hint.from || sq === hint.to)) bg = '#6FA8DC';
            if (threats?.includes(sq)) bg = '#F0A04B';
            if (sq === selected) bg = '#F6F669';
            if (sq === checkSquare) bg = '#E8574F';
            return (
              <Pressable
                key={sq}
                onPress={() => onPressSquare(sq)}
                accessibilityLabel={`${sq}${piece ? ' ' + piece.color + piece.type : ''}`}
                style={{ width: cell, height: cell, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}
              >
                {piece && (
                  <Text
                    style={[
                      { fontSize: cell * 0.8, lineHeight: cell },
                      piece.color === 'w' ? styles.white : styles.black,
                    ]}
                  >
                    {PIECE_GLYPH[piece.type]}
                  </Text>
                )}
                {isTarget && (
                  <View
                    pointerEvents="none"
                    style={piece ? [styles.ring, { width: cell * 0.92, height: cell * 0.92, borderRadius: cell }] : [styles.dot, { width: cell * 0.3, height: cell * 0.3, borderRadius: cell }]}
                  />
                )}
                {settings.coordinates && c === 0 && <Text style={[styles.coord, { top: 1, left: 2, color: dark ? LIGHT : DARK }]}>{rank + 1}</Text>}
                {settings.coordinates && r === 7 && <Text style={[styles.coord, { bottom: 1, right: 2, color: dark ? LIGHT : DARK }]}>{'abcdefgh'[file]}</Text>}
              </Pressable>
            );
          })}
        </View>
      ))}
      {lastMove && lastMoveBy === 'opponent' && <Arrow from={center(lastMove.from)} to={center(lastMove.to)} cell={cell} />}
      {arrows?.map((a, i) => <Arrow key={`${a.from}${a.to}${i}`} from={center(a.from)} to={center(a.to)} cell={cell} color={a.color} />)}
    </View>
  );
}

/** Seta feita só com Views (sem biblioteca de SVG): uma barra girada + bolinha no destino. */
function Arrow({ from, to, cell, color = ARROW }: { from: { x: number; y: number }; to: { x: number; y: number }; cell: number; color?: string }) {
  const dx = to.x - from.x, dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  if (len < 1) return null;
  const h = cell * 0.2, dot = cell * 0.42;
  return (
    <View pointerEvents="none" style={styles.arrowLayer}>
      <View
        style={{
          position: 'absolute', left: from.x, top: from.y - h / 2, width: len - dot * 0.3, height: h,
          borderRadius: h, backgroundColor: color, transformOrigin: 'left center', transform: [{ rotate: `${Math.atan2(dy, dx)}rad` }],
        }}
      />
      <View style={{ position: 'absolute', left: to.x - dot / 2, top: to.y - dot / 2, width: dot, height: dot, borderRadius: dot, backgroundColor: color }} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  arrowLayer: { ...StyleSheet.absoluteFill as object, opacity: 0.75 },
  white: { color: '#fff', textShadowColor: '#000', textShadowRadius: 2, textShadowOffset: { width: 0, height: 0 } },
  black: { color: '#1b1b1b' },
  dot: { position: 'absolute', backgroundColor: 'rgba(0,0,0,0.22)' },
  ring: { position: 'absolute', borderWidth: 4, borderColor: 'rgba(0,0,0,0.22)' },
  coord: { position: 'absolute', fontSize: 10, fontWeight: '700' },
});
