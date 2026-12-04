import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { GameReview } from '../analysis/analyze';
import { MistakeItem, TAG_ADVICE, collectMistakes, summarize, toPuzzle, userColor } from '../analysis/mistakes';
import type { GameInfo } from '../analysis/pgn';
import { loadGames, loadReview, loadUser } from '../analysis/storage';
import { LESSONS } from '../lessons/lessons';
import { PuzzleScreen } from './PuzzleScreen';
import { Btn, Card } from '../ui';
import { C, R } from '../theme';

/** "Meus erros": junta os erros de todas as partidas analisadas, mostra os padrões e vira treino. */
export function MistakesScreen({ onBack, onOpenLesson, onOpenAnalysis }: { onBack: () => void; onOpenLesson: (id: string) => void; onOpenAnalysis: () => void }) {
  const insets = useSafeAreaInsets();
  const [state, setState] = useState<{ games: GameInfo[]; reviews: Record<string, GameReview | null>; user: string | null } | null>(null);
  const [training, setTraining] = useState(false);

  useEffect(() => {
    (async () => {
      const [games, user] = await Promise.all([loadGames(), loadUser()]);
      const entries = await Promise.all(games.map(async (g) => [g.id, await loadReview(g.id)] as const));
      setState({ games, reviews: Object.fromEntries(entries), user });
    })();
  }, []);

  const items: MistakeItem[] = useMemo(() => (state ? collectMistakes(state.games, state.reviews, state.user) : []), [state]);
  const groups = useMemo(() => summarize(items), [items]);
  const pool = useMemo(() => items.slice(0, 40).map(toPuzzle), [items]);

  if (training) return <PuzzleScreen groupId="all" pool={pool} onExit={() => setTraining(false)} />;

  const analysed = state ? state.games.filter((g) => state.reviews[g.id] && userColor(g, state.user)).length : 0;
  const max = groups[0]?.count ?? 1;

  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={[styles.c, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 24 }]}>
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.back} hitSlop={8}><Text style={styles.backText}>‹</Text></Pressable>
        <Text style={styles.title}>Meus erros</Text>
      </View>

      {!state && <Text style={styles.muted}>Carregando…</Text>}

      {state && analysed === 0 && (
        <Card>
          <Text style={styles.h}>Ainda não há partidas analisadas</Text>
          <Text style={styles.muted}>
            Jogue uma partida contra o computador, abra-a em “Minhas partidas” e toque em analisar. Depois volte aqui:
            o app vai achar os padrões dos seus erros e montar um treino só com eles.
          </Text>
          <Btn label="Ir para Minhas partidas" onPress={onOpenAnalysis} />
        </Card>
      )}

      {state && analysed > 0 && items.length === 0 && (
        <Card>
          <Text style={styles.h}>Nenhum erro grave encontrado 🎉</Text>
          <Text style={styles.muted}>Em {analysed} partida(s) analisada(s) você não cometeu erros nem erros graves. Continue assim!</Text>
        </Card>
      )}

      {items.length > 0 && (
        <>
          <Card>
            <Text style={styles.h}>{items.length} erros em {analysed} partida(s)</Text>
            <Text style={styles.muted}>Cada um virou um exercício: veja a posição e ache o lance melhor. Os que você erra voltam depois (repetição espaçada).</Text>
            <Btn label={`Treinar meus erros (${pool.length})`} onPress={() => setTraining(true)} />
          </Card>

          <Text style={styles.sec}>Seus padrões</Text>
          {groups.map((g) => {
            const adv = TAG_ADVICE[g.tag];
            const lesson = adv.lesson ? LESSONS.find((l) => l.id === adv.lesson) : undefined;
            return (
              <Card key={g.tag}>
                <View style={styles.row}>
                  <Text style={styles.h}>{g.tag}</Text>
                  <Text style={styles.count}>{g.count}×</Text>
                </View>
                <View style={styles.bar}><View style={[styles.fill, { width: `${(g.count / max) * 100}%` }]} /></View>
                <Text style={styles.text}>{adv.why}</Text>
                <Text style={styles.tip}>💡 {adv.fix}</Text>
                {lesson && <Btn label={`Estudar: ${lesson.title}`} tone="blue" onPress={() => onOpenLesson(lesson.id)} />}
              </Card>
            );
          })}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  c: { padding: 16, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  back: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  backText: { color: C.text, fontSize: 30, marginTop: -4 },
  title: { color: C.text, fontSize: 22, fontWeight: '800' },
  sec: { color: C.text, fontSize: 17, fontWeight: '800', marginTop: 4 },
  h: { color: C.text, fontSize: 17, fontWeight: '800' },
  muted: { color: C.muted, lineHeight: 20 },
  text: { color: C.text, lineHeight: 21 },
  tip: { color: C.amber, lineHeight: 21 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  count: { color: C.muted, fontWeight: '800' },
  bar: { height: 6, backgroundColor: C.card2, borderRadius: 3 },
  fill: { height: 6, backgroundColor: C.red, borderRadius: R.sm },
});
