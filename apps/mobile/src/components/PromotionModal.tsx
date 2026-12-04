import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Color, PromotionPiece } from '../chess/game';
import { Piece, PIECE_NAME } from './Piece';
import { C, R } from '../theme';

const PIECES: PromotionPiece[] = ['q', 'r', 'b', 'n'];

/** Escolha da peça de promoção: quatro peças desenhadas, toque na que quiser. */
export function PromotionModal({ visible, onChoose, color = 'w' }: { visible: boolean; onChoose: (p: PromotionPiece) => void; color?: Color }) {
  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.bg}>
        <View style={styles.box}>
          <Text style={styles.title}>Promover peão para:</Text>
          <View style={styles.row}>
            {PIECES.map((p) => (
              <Pressable key={p} onPress={() => onChoose(p)} style={({ pressed }) => [styles.opt, pressed && { opacity: 0.7 }]} accessibilityRole="button" accessibilityLabel={PIECE_NAME[p]}>
                <Piece color={color} type={p} size={56} />
                <Text style={styles.name}>{PIECE_NAME[p]}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center' },
  box: { backgroundColor: C.card, padding: 20, borderRadius: R.lg, gap: 12, borderWidth: 1, borderColor: C.line },
  title: { color: C.text, fontSize: 17, fontWeight: '800' },
  row: { flexDirection: 'row', gap: 8 },
  opt: { alignItems: 'center', backgroundColor: '#C9CBB0', borderRadius: R.md, padding: 6, gap: 2 },
  name: { color: '#1c1b19', fontSize: 11, fontWeight: '700' },
});
