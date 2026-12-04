import React, { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useAppWidth } from '../useAppWidth';
import { AdaptiveState, loadAdaptive } from '../engine/adaptive';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Btn, Card, ColorDot, Icon, LogoTile } from '../ui';
import type { IconName } from '../iconNames';
import { C, R, T } from '../theme';
import { LEVELS } from '../engine/levels';
import { useEngine } from '../engine/EngineProvider';
import type { Color } from '../chess/game';
import { PUZZLES, PUZZLE_GROUPS } from '../puzzles';
import { useProgress } from '../progress/ProgressProvider';
import { currentStreak, dailyGoalStatus, dayKey, dueCount, stats } from '../progress/progress';
import { LESSONS } from '../lessons/lessons';
import { TIME_CONTROLS } from '../chess/clock';

export type GameConfig =
  | { mode: 'local' }
  /** `startFen`/`title`: partida de treino (ex.: finais) a partir de uma posição. */
  | { mode: 'computer'; levelId: number; playerColor: Color; startFen?: string; title?: string; /** Controle de tempo (ids em chess/clock.ts). */ timeId?: string; /** Bot adaptativo: o nível segue o seu desempenho. */ adaptive?: boolean };

export type Route = { lesson: string } | 'lessons' | 'analysis' | 'settings' | 'mistakes' | 'prefs' | 'endgames' | 'openings' | { puzzles: string };

function Stat({ icon, value, label }: { icon: IconName; value: string | number; label: string }) {
  return (
    <View style={styles.stat}>
      <View style={styles.statRow}><Icon name={icon} size={18} color={C.green} /><Text style={styles.statValue}>{value}</Text></View>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Tile({ icon, title, sub, onPress }: { icon: IconName; title: string; sub?: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.tile, pressed && { opacity: 0.8 }]}>
      <View style={styles.tileIcon}><Icon name={icon} size={22} color={C.green} /></View>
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
  const goal = dailyGoalStatus(progress, today);
  const nextLesson = LESSONS.find((l) => !progress.lessonsDone.includes(l.id));
  const [levelId, setLevelId] = useState(2);
  const [color, setColor] = useState<Color>('w');
  const [timeId, setTimeId] = useState('none');
  const engine = useEngine();
  const { wide } = useAppWidth();
  const [adaptive, setAdaptive] = useState<AdaptiveState | null>(null);
  useFocusEffect(useCallback(() => { loadAdaptive().then(setAdaptive); }, []));

  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={[styles.container, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}>
      <View style={styles.brand}>
        <LogoTile size={60} />
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Xadrez IA</Text>
          <Text style={styles.tagline}>Aprenda xadrez jogando</Text>
        </View>
      </View>

      <View style={styles.stats}>
        <Stat icon="flame" value={currentStreak(progress, today)} label="dias seguidos" />
        <Stat icon="book" value={`${progress.lessonsDone.length}/${LESSONS.length}`} label="lições" />
        <Stat icon="bolt" value={st.solved} label="puzzles" />
      </View>

      <View style={wide ? styles.cols : styles.col}>
        <View style={wide ? styles.colMain : styles.col}>
      {nextLesson && (
        <Card>
          <Text style={styles.nextLabel}>{progress.lessonsDone.length === 0 ? 'COMECE POR AQUI' : 'CONTINUE DE ONDE PAROU'}</Text>
          <Text style={styles.cardTitle}>{nextLesson.title}</Text>
          <Text style={styles.cardSub}>{nextLesson.summary}</Text>
          <Btn label={progress.lessonsDone.length === 0 ? 'Começar o curso' : 'Continuar lição'} onPress={() => onOpen({ lesson: nextLesson.id })} />
        </Card>
      )}

      <Card>
        <View style={styles.row}>
          <Text style={styles.cardTitle}>Meta de hoje</Text>
          <Text style={styles.goalCount}>{goal.doneCount}/{goal.total}</Text>
        </View>
        {goal.items.map((i) => (
          <View key={i.key} style={styles.goalRow}>
            <Icon name={i.done ? 'check' : 'circle'} size={20} color={i.done ? C.green : C.muted} />
            <Text style={[styles.goalText, i.done && { color: C.green }]}>
              {i.key === 'lessons' ? 'Fazer 1 lição' : i.key === 'puzzles' ? `Resolver ${i.need} puzzles` : 'Jogar 1 partida'}
            </Text>
            <Text style={styles.goalNum}>{Math.min(i.have, i.need)}/{i.need}</Text>
          </View>
        ))}
        {goal.doneCount === goal.total && <Text style={styles.goalDone}>Meta cumprida! Volte amanhã para manter a sequência 🔥</Text>}
      </Card>
          {!wide && (
            <>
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
          {([['w', 'Brancas'], ['b', 'Pretas']] as const).map(([c, label]) => (
            <Pressable key={c} onPress={() => setColor(c)} style={[styles.segItem, color === c && styles.segOn]}>
              <ColorDot color={c} /><Text style={[styles.segText, color === c && { color: C.text }]}>{label}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.cardSub}>Relógio</Text>
        <View style={styles.times}>
          {TIME_CONTROLS.map((t) => (
            <Pressable key={t.id} onPress={() => setTimeId(t.id)} style={[styles.time, t.id === timeId && styles.levelOn]}>
              <Text style={[styles.levelName, t.id !== timeId && { color: C.muted }]}>{t.label}</Text>
            </Pressable>
          ))}
        </View>
        <Btn
          label={engine.status === 'ready' ? 'Jogar' : engine.status === 'loading' ? 'Carregando motor…' : 'Motor indisponível'}
          disabled={engine.status !== 'ready'}
          onPress={() => onStart({ mode: 'computer', levelId, playerColor: color, timeId })}
        />
        {engine.status === 'error' && <Text style={styles.error}>{engine.message}</Text>}
      </Card>
      <Card>
        <View style={styles.row}>
          <Text style={styles.cardTitle}>Bot adaptativo</Text>
          <Text style={styles.goalCount}>{adaptive?.rating ?? '…'}</Text>
        </View>
        <Text style={styles.cardSub}>
          {adaptive && adaptive.games > 0
            ? `Fica mais forte quando você vence e mais fraco quando perde. ${adaptive.wins}V · ${adaptive.draws}E · ${adaptive.losses}D`
            : 'Fica mais forte quando você vence e mais fraco quando perde, até achar o seu nível.'}
        </Text>
        <Btn
          label={engine.status === 'ready' ? `Jogar de ${color === 'w' ? 'brancas' : 'pretas'}` : 'Carregando motor…'}
          disabled={engine.status !== 'ready'}
          onPress={() => onStart({ mode: 'computer', levelId: 0, playerColor: color, adaptive: true })}
        />
      </Card>
            </>
          )}
      <View style={styles.grid}>
        <Tile icon="book" title="Curso" sub="Do zero ao jogo consciente" onPress={() => onOpen('lessons')} />
        <Tile icon="door" title="Aberturas" sub="Treine seu repertório" onPress={() => onOpen('openings')} />
        <Tile icon="flag" title="Finais" sub="Converta posições ganhas" onPress={() => onOpen('endgames')} />
        <Tile icon="target" title="Meus erros" sub="Padrões e treino" onPress={() => onOpen('mistakes')} />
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
        <Tile icon="folder" title="Minhas partidas" sub="Salvas e análise" onPress={() => onOpen('analysis')} />
        <Tile icon="sliders" title="Ajustes" sub="Tabuleiro, backup, coach" onPress={() => onOpen('prefs')} />
        <Tile icon="users" title="Dois jogadores" sub="Mesmo aparelho" onPress={() => onStart({ mode: 'local' })} />
      </View>
        </View>
        {wide && (
          <View style={styles.colSide}>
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
          {([['w', 'Brancas'], ['b', 'Pretas']] as const).map(([c, label]) => (
            <Pressable key={c} onPress={() => setColor(c)} style={[styles.segItem, color === c && styles.segOn]}>
              <ColorDot color={c} /><Text style={[styles.segText, color === c && { color: C.text }]}>{label}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.cardSub}>Relógio</Text>
        <View style={styles.times}>
          {TIME_CONTROLS.map((t) => (
            <Pressable key={t.id} onPress={() => setTimeId(t.id)} style={[styles.time, t.id === timeId && styles.levelOn]}>
              <Text style={[styles.levelName, t.id !== timeId && { color: C.muted }]}>{t.label}</Text>
            </Pressable>
          ))}
        </View>
        <Btn
          label={engine.status === 'ready' ? 'Jogar' : engine.status === 'loading' ? 'Carregando motor…' : 'Motor indisponível'}
          disabled={engine.status !== 'ready'}
          onPress={() => onStart({ mode: 'computer', levelId, playerColor: color, timeId })}
        />
        {engine.status === 'error' && <Text style={styles.error}>{engine.message}</Text>}
      </Card>
      <Card>
        <View style={styles.row}>
          <Text style={styles.cardTitle}>Bot adaptativo</Text>
          <Text style={styles.goalCount}>{adaptive?.rating ?? '…'}</Text>
        </View>
        <Text style={styles.cardSub}>
          {adaptive && adaptive.games > 0
            ? `Fica mais forte quando você vence e mais fraco quando perde. ${adaptive.wins}V · ${adaptive.draws}E · ${adaptive.losses}D`
            : 'Fica mais forte quando você vence e mais fraco quando perde, até achar o seu nível.'}
        </Text>
        <Btn
          label={engine.status === 'ready' ? `Jogar de ${color === 'w' ? 'brancas' : 'pretas'}` : 'Carregando motor…'}
          disabled={engine.status !== 'ready'}
          onPress={() => onStart({ mode: 'computer', levelId: 0, playerColor: color, adaptive: true })}
        />
      </Card>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 14, alignItems: 'stretch' },
  col: { gap: 14 },
  cols: { flexDirection: 'row', gap: 16, alignItems: 'flex-start' },
  colMain: { flex: 1, gap: 14 },
  colSide: { width: 400, gap: 14 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 4 },
  title: { ...T.display, color: C.text },
  tagline: { color: C.muted, fontSize: 14, marginTop: 2 },
  nextLabel: { color: C.green, fontSize: 12, fontWeight: '800', letterSpacing: 0.8 },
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
  times: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  time: { backgroundColor: C.card2, paddingVertical: 7, paddingHorizontal: 12, borderRadius: R.sm },
  seg: { flexDirection: 'row', backgroundColor: C.card2, borderRadius: R.md, padding: 3 },
  segItem: { flex: 1, paddingVertical: 9, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, borderRadius: R.sm },
  segOn: { backgroundColor: C.bg },
  segText: { color: C.muted, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { flexBasis: '47%', flexGrow: 1, backgroundColor: C.card, borderRadius: R.lg, padding: 14, gap: 2 },
  tileIcon: { width: 40, height: 40, borderRadius: R.sm, backgroundColor: C.card2, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  statRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tileTitle: { color: C.text, fontWeight: '700', fontSize: 15 },
  tileSub: { color: C.muted, fontSize: 12 },
  row: { flexDirection: 'row', gap: 8, justifyContent: 'space-between', alignItems: 'center' },
  goalCount: { color: C.green, fontWeight: '800', fontSize: 16 },
  goalRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  goalIcon: { fontSize: 16 },
  goalText: { color: C.text, flex: 1, fontSize: 15 },
  goalNum: { color: C.muted, fontWeight: '700' },
  goalDone: { color: C.green, fontWeight: '700' },
  error: { color: '#ff8080' },
});
