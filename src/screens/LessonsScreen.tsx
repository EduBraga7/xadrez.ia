import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LESSONS } from '../lessons/lessons';
import { useProgress } from '../progress/ProgressProvider';
import { Btn } from '../ui';

export function LessonsScreen({ onOpen, onBack }: { onOpen: (id: string) => void; onBack: () => void }) {
  const { progress } = useProgress();
  const done = progress.lessonsDone.length;
  return (
    <ScrollView contentContainerStyle={styles.c}>
      <View style={styles.header}><Btn label="‹ Menu" tone="gray" onPress={onBack} /><Text style={styles.title}>Lições</Text></View>
      <Text style={styles.sub}>{done} de {LESSONS.length} concluídas</Text>
      {LESSONS.map((l) => {
        const ok = progress.lessonsDone.includes(l.id);
        return (
          <Pressable key={l.id} style={styles.card} onPress={() => onOpen(l.id)}>
            <Text style={styles.cardTitle}>{ok ? '✅ ' : ''}{l.title}</Text>
            <Text style={styles.cardSub}>{l.summary}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  c: { padding: 16, paddingTop: 44, gap: 10 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { color: '#fff', fontSize: 22, fontWeight: '800' },
  sub: { color: '#bababa', marginBottom: 4 },
  card: { backgroundColor: '#3a3835', padding: 14, borderRadius: 10 },
  cardTitle: { color: '#fff', fontSize: 16, fontWeight: '700' },
  cardSub: { color: '#bababa', marginTop: 2 },
});
