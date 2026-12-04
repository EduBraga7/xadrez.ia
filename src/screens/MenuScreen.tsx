import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Btn, Card } from '../ui';
import { C, R } from '../theme';
import { LEVELS } from '../engine/levels';
import { useEngine } from '../engine/EngineProvider';
import type { Color } from '../chess/game';
import { PUZZLES, PUZZLE_GROUPS } from '../puzzles';
import { useProgress } from '../progress/ProgressProvider';
import { currentStreak, dayKey, dueCount, stats } from '../progress/progress';
import { LESSONS } from '../lessons/lessons';

export type GameConfig =
  | { mode: 'local' }
  | { mode: 'computer'; levelId: number; playerColor: Color };

export type Route = 'lessons' | 'analysis' | 'settings' | { puzzles: string };

function Stat({ icon, value, label }: { icon: string; value: string | number; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{icon} {value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Tile({ icon, title, sub, onPress }: { icon: string; title: string; sub?: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.tile, pressed && { opacity: 0.8 }]}>
      <Text style={styles.tileIcon}>{icon}</Text>
      <Text style={styles.tileTitle}>{title}</Text>
      {!!sub && <Text style={styles.tileSub}>{sub}</Text>}
    </Pressable>
  );
}

export function MenuScreen({ onStart, onOpen }: { onStart: (c: GameConfig) => void; onOpen: (r: Route) => void }) {
  const insets = useSafeAreaInsets();
  const { progress } = useProgress();
  const today = dayKey();
  const st = stats(progress);
  const [levelId, setLevelId] = useState(2);
  const [color, setColor] = useState<Color>('w');
  const engine = useEngine();

  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={[styles.container, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}>
      <Text style={styles.title}>♞ Xadrez IA</Text>

      <View style={styles.stats}>
        <Stat icon="🔥" value={currentStreak(progress, today)} label="dias seguidos" />
        <Stat icon="📘" value={`${progress.lessonsDone.length}/${LESSONS.length}`} label="lições" />
        <Stat icon="🧩" value={st.solved} label="puzzles" />
      </View>

      <Card>
        <Text style={styles.cardTitle}>Jogar contra o computador</Text>
        <View style={styles.levels}>
          {LEVELS.map((l) => (
            <Pressable key={l.id} onPress={() => setLevelId(l.id)} style={[styles.level, l.id === levelId && styles.levelOn]}>
              <Text style={styles.levelName} numberOfLines={1}>{l.name}</Text>
              <Text style={styles.levelElo}>~{l.approxElo}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.seg}>
          {([['w', '⚪ Brancas'], ['b', '⚫ Pretas']] as const).map(([c, label]) => (
            <Pressable key={c} onPress={() => setColor(c)} style={[styles.segItem, color === c && styles.segOn]}>
              <Text style={[styles.segText, color === c && { color: C.text }]}>{label}</Text>
            </Pressable>
          ))}
        </View>
        <Btn
          label={engine.status === 'ready' ? 'Jogar' : engine.status === 'loading' ? 'Carregando motor…' : 'Motor indisponível'}
          disabled={engine.status !== 'ready'}
          onPress={() => onStart({ mode: 'computer', levelId, playerColor: color })}
        />
        {engine.status === 'error' && <Text style={styles.error}>{engine.message}</Text>}
      </Card>

      <View style={styles.grid}>
        <Tile icon="📘" title="Lições" sub="Do zero ao básico" onPress={() => onOpen('lessons')} />
        <Tile icon="📂" title="Minhas partidas" sub="Salvas e análise" onPress={() => onOpen('analysis')} />
      </View>

      <Card>
        <Text style={styles.cardTitle}>Treinar táticas</Text>
        <Text style={styles.cardSub}>{dueCount(progress, PUZZLES, today)} para revisar hoje</Text>
        <View style={styles.row}>
          {PUZZLE_GROUPS.map((g) => (
            <View key={g.id} style={{ flex: 1 }}><Btn label={g.label} tone="blue" onPress={() => onOpen({ puzzles: g.id })} /></View>
          ))}
        </View>
      </Card>

      <View style={styles.grid}>
        <Tile icon="⚙️" title="Coach de IA" sub="Configurar" onPress={() => onOpen('settings')} />
        <Tile icon="👥" title="Dois jogadores" sub="Mesmo aparelho" onPress={() => onStart({ mode: 'local' })} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 14, alignItems: 'stretch' },
  title: { color: C.text, fontSize: 28, fontWeight: '800', textAlign: 'center' },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, backgroundColor: C.card, borderRadius: R.md, paddingVertical: 10, alignItems: 'center' },
  statValue: { color: C.text, fontWeight: '800', fontSize: 16 },
  statLabel: { color: C.muted, fontSize: 11, marginTop: 2 },
  cardTitle: { color: C.text, fontSize: 16, fontWeight: '700' },
  cardSub: { color: C.muted, fontSize: 13, marginTop: -6 },
  levels: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  level: { backgroundColor: C.card2, paddingVertical: 8, paddingHorizontal: 10, borderRadius: R.sm, width: '23%', flexGrow: 1, alignItems: 'center' },
  levelOn: { backgroundColor: C.greenDark },
  levelName: { color: C.text, fontWeight: '700', fontSize: 12 },
  levelElo: { color: C.muted, fontSize: 11, marginTop: 1 },
  seg: { flexDirection: 'row', backgroundColor: C.card2, borderRadius: R.md, padding: 3 },
  segItem: { flex: 1, paddingVertical: 9, alignItems: 'center', borderRadius: R.sm },
  segOn: { backgroundColor: C.bg },
  segText: { color: C.muted, fontWeight: '700' },
  grid: { flexDirection: 'row', gap: 12 },
  tile: { flex: 1, backgroundColor: C.card, borderRadius: R.lg, padding: 14, gap: 2 },
  tileIcon: { fontSize: 24, marginBottom: 4 },
  tileTitle: { color: C.text, fontWeight: '700', fontSize: 15 },
  tileSub: { color: C.muted, fontSize: 12 },
  row: { flexDirection: 'row', gap: 8 },
  error: { color: '#ff8080' },
});
