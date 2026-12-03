import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { formatScore, whitePercent } from '../engine/eval';
import type { Score } from '../engine/uci';

/** Barra horizontal: parte clara = vantagem das brancas. */
export function EvalBar({ score, width }: { score: Score | null; width: number }) {
  const pct = whitePercent(score);
  return (
    <View style={[styles.bar, { width }]}>
      <View style={[styles.white, { width: `${pct}%` }]} />
      <Text style={styles.label}>{formatScore(score)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: 16, backgroundColor: '#403d39', borderRadius: 4, overflow: 'hidden', justifyContent: 'center' },
  white: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: '#f0f0f0' },
  label: { alignSelf: 'center', fontSize: 11, fontWeight: '700', color: '#777' },
});
