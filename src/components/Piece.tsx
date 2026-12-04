import React from 'react';
import { Image } from 'react-native';
import type { Color, PieceSymbol } from '../chess/game';

/** Peças desenhadas (assets/pieces), iguais em qualquer aparelho — ao contrário dos símbolos de texto Unicode. */
const IMG: Record<`${Color}${PieceSymbol}`, number> = {
  wk: require('../../assets/pieces/wk.png'), wq: require('../../assets/pieces/wq.png'), wr: require('../../assets/pieces/wr.png'),
  wb: require('../../assets/pieces/wb.png'), wn: require('../../assets/pieces/wn.png'), wp: require('../../assets/pieces/wp.png'),
  bk: require('../../assets/pieces/bk.png'), bq: require('../../assets/pieces/bq.png'), br: require('../../assets/pieces/br.png'),
  bb: require('../../assets/pieces/bb.png'), bn: require('../../assets/pieces/bn.png'), bp: require('../../assets/pieces/bp.png'),
};

export const PIECE_NAME: Record<PieceSymbol, string> = { k: 'rei', q: 'dama', r: 'torre', b: 'bispo', n: 'cavalo', p: 'peão' };

export function Piece({ color, type, size, style }: { color: Color; type: PieceSymbol; size: number; style?: object }) {
  return <Image source={IMG[`${color}${type}`]} style={[{ width: size, height: size }, style]} resizeMode="contain" accessibilityLabel={`${PIECE_NAME[type]} ${color === 'w' ? 'branca' : 'preta'}`} />;
}
