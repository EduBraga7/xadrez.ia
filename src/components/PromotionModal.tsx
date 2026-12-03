import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import type { PromotionPiece } from '../chess/game';
import { Btn } from '../ui';

const PROMO: { p: PromotionPiece; label: string }[] = [
  { p: 'q', label: '♛ Dama' }, { p: 'r', label: '♜ Torre' },
  { p: 'b', label: '♝ Bispo' }, { p: 'n', label: '♞ Cavalo' },
];

export function PromotionModal({ visible, onChoose }: { visible: boolean; onChoose: (p: PromotionPiece) => void }) {
  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.bg}>
        <View style={styles.box}>
          <Text style={styles.title}>Promover peão para:</Text>
          {PROMO.map(({ p, label }) => <Btn key={p} label={label} onPress={() => onChoose(p)} />)}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center' },
  box: { backgroundColor: '#3a3835', padding: 20, borderRadius: 12, gap: 10, minWidth: 220 },
  title: { color: '#fff', fontSize: 16, fontWeight: '700', marginBottom: 6 },
});
