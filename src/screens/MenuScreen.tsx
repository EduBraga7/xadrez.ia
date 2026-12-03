import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { Btn } from '../ui';
import { LEVELS } from '../engine/levels';
import { useEngine } from '../engine/EngineProvider';
import type { Color } from '../chess/game';

export type GameConfig =
  | { mode: 'local' }
  | { mode: 'computer'; levelId: number; playerColor: Color };

export function MenuScreen({ onStart }: { onStart: (c: GameConfig) => void }) {
  const [levelId, setLevelId] = useState(2);
  const [color, setColor] = useState<Color>('w');
  const engine = useEngine();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>♞ Xadrez IA</Text>

      <Text style={styles.section}>Jogar contra o computador</Text>
      <View style={styles.levels}>
        {LEVELS.map((l) => (
          <Pressable key={l.id} onPress={() => setLevelId(l.id)} style={[styles.level, l.id === levelId && styles.levelOn]}>
            <Text style={styles.levelName}>{l.id}. {l.name}</Text>
            <Text style={styles.levelElo}>~{l.approxElo}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.row}>
        {([['w', 'Brancas'], ['b', 'Pretas']] as const).map(([c, label]) => (
          <Pressable key={c} onPress={() => setColor(c)} style={[styles.chip, color === c && styles.chipOn]}>
            <Text style={styles.chipText}>{label}</Text>
          </Pressable>
        ))}
      </View>

      <Btn
        label={engine.status === 'ready' ? 'Jogar' : engine.status === 'loading' ? 'Carregando motor…' : 'Motor indisponível'}
        disabled={engine.status !== 'ready'}
        onPress={() => onStart({ mode: 'computer', levelId, playerColor: color })}
      />
      {engine.status === 'error' && <Text style={styles.error}>{engine.message}</Text>}

      <Text style={styles.section}>Dois jogadores</Text>
      <Btn label="Jogar no mesmo aparelho" tone="gray" onPress={() => onStart({ mode: 'local' })} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingTop: 60, gap: 14, alignItems: 'stretch' },
  title: { color: '#fff', fontSize: 28, fontWeight: '800', textAlign: 'center', marginBottom: 8 },
  section: { color: '#bababa', fontSize: 14, fontWeight: '700', marginTop: 12 },
  levels: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  level: { backgroundColor: '#3a3835', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, minWidth: '47%' },
  levelOn: { backgroundColor: '#5d9948' },
  levelName: { color: '#fff', fontWeight: '700' },
  levelElo: { color: '#d0d0d0', fontSize: 12 },
  row: { flexDirection: 'row', gap: 8 },
  chip: { flex: 1, backgroundColor: '#3a3835', padding: 10, borderRadius: 8, alignItems: 'center' },
  chipOn: { backgroundColor: '#5d9948' },
  chipText: { color: '#fff', fontWeight: '700' },
  error: { color: '#ff8080' },
});
