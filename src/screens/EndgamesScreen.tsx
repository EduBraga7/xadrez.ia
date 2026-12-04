import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ENDGAMES, Endgame, GROUP_LABEL } from '../endgames/positions';
import { LEVELS } from '../engine/levels';
import { useEngine } from '../engine/EngineProvider';
import { Card } from '../ui';
import { C, R } from '../theme';

const GROUPS = ['basico', 'peoes', 'torres'] as const;

/** Treino de finais: você começa numa posição ganha e precisa converter contra o computador. */
export function EndgamesScreen({ onBack, onStart }: { onBack: () => void; onStart: (e: Endgame) => void }) {
  const insets = useSafeAreaInsets();
  const engine = useEngine();
  const ready = engine.status === 'ready';
  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={[styles.c, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 24 }]}>
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.back} hitSlop={8}><Text style={styles.backText}>‹</Text></Pressable>
        <Text style={styles.title}>Treino de finais</Text>
      </View>
      <Text style={styles.muted}>Você começa numa posição ganha. O desafio é converter contra o computador, sem afogar e sem deixar a vitória escapar.</Text>
      {!ready && <Text style={styles.muted}>Carregando o motor…</Text>}
      {GROUPS.map((g) => (
        <View key={g} style={{ gap: 8 }}>
          <Text style={styles.sec}>{GROUP_LABEL[g]}</Text>
          {ENDGAMES.filter((e) => e.group === g).map((e) => (
            <Pressable key={e.id} disabled={!ready} onPress={() => onStart(e)} style={({ pressed }) => [!ready && { opacity: 0.5 }, pressed && { opacity: 0.8 }]}>
              <Card>
                <View style={styles.row}>
                  <Text style={styles.h}>{e.title}</Text>
                  <Text style={styles.meta}>{e.playerColor === 'w' ? '⚪' : '⚫'} · {LEVELS.find((l) => l.id === e.levelId)!.name}</Text>
                </View>
                <Text style={styles.text}>{e.goal}</Text>
                <Text style={styles.tip}>💡 {e.tip}</Text>
              </Card>
            </Pressable>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  c: { padding: 16, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  back: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  backText: { color: C.text, fontSize: 30, marginTop: -4 },
  title: { color: C.text, fontSize: 22, fontWeight: '800' },
  sec: { color: C.text, fontSize: 17, fontWeight: '800' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  h: { color: C.text, fontSize: 16, fontWeight: '800', flex: 1 },
  meta: { color: C.muted, fontSize: 12, borderRadius: R.sm },
  muted: { color: C.muted, lineHeight: 20 },
  text: { color: C.text, lineHeight: 21 },
  tip: { color: C.amber, lineHeight: 20 },
});
