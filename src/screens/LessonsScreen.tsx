import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LESSONS, MODULES } from '../lessons/lessons';
import { useProgress } from '../progress/ProgressProvider';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Btn, Card, Icon, ScreenHeader } from '../ui';
import { C, R } from '../theme';

export function LessonsScreen({ onOpen, onBack }: { onOpen: (id: string) => void; onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const { progress } = useProgress();
  const doneSet = new Set(progress.lessonsDone);
  const done = LESSONS.filter((l) => doneSet.has(l.id)).length;
  const next = LESSONS.find((l) => !doneSet.has(l.id));
  const totalMin = LESSONS.reduce((n, l) => n + (l.minutes ?? 0), 0);
  const finished = done === LESSONS.length;

  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={[styles.c, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 24 }]}>
      <ScreenHeader title="Curso de xadrez" onBack={onBack} />

      <Card>
        <Text style={styles.big}>{done} de {LESSONS.length} lições</Text>
        <View style={styles.bar}><View style={[styles.fill, { width: `${(done / LESSONS.length) * 100}%` }]} /></View>
        <Text style={styles.muted}>
          {finished ? '🎓 Curso completo! Revise quando quiser e continue treinando.' : `Do zero ao jogo consciente · cerca de ${Math.round(totalMin / 10) * 10} min no total`}
        </Text>
        {next && <Btn label={done === 0 ? 'Começar o curso' : `Continuar: ${next.title}`} onPress={() => onOpen(next.id)} />}
      </Card>

      {MODULES.map((m) => {
        const md = m.lessons.filter((l) => doneSet.has(l.id)).length;
        return (
          <View key={m.id} style={{ gap: 8 }}>
            <View style={styles.modHead}>
              <View style={styles.modName}><Icon name={m.icon} size={20} color={C.green} /><Text style={styles.modTitle}>{m.title}</Text></View>
              <Text style={styles.muted}>{md}/{m.lessons.length}</Text>
            </View>
            <Text style={styles.muted}>{m.summary}</Text>
            {m.lessons.map((l) => {
              const ok = doneSet.has(l.id);
              return (
                <Pressable key={l.id} style={[styles.card, ok && styles.cardDone]} onPress={() => onOpen(l.id)}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>{l.title}</Text>
                    <Text style={styles.cardSub}>{l.summary}</Text>
                  </View>
                  {ok ? <Icon name="check" size={22} color={C.green} /> : <Text style={styles.meta}>{l.minutes ? `${l.minutes} min` : ''}</Text>}
                </Pressable>
              );
            })}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  c: { padding: 16, gap: 16 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { color: C.text, fontSize: 22, fontWeight: '800' },
  big: { color: C.text, fontSize: 20, fontWeight: '800' },
  bar: { height: 8, backgroundColor: C.card2, borderRadius: 4 },
  fill: { height: 8, backgroundColor: C.green, borderRadius: 4 },
  muted: { color: C.muted },
  modHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modName: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  modTitle: { color: C.text, fontSize: 18, fontWeight: '800' },
  card: { backgroundColor: C.card, padding: 14, borderRadius: R.md, flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: C.line },
  cardDone: { borderColor: C.greenDark },
  cardTitle: { color: C.text, fontSize: 16, fontWeight: '700' },
  cardSub: { color: C.muted, marginTop: 2 },
  meta: { color: C.muted, fontSize: 13 },
});
