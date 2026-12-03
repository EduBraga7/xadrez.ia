import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

/** Mostra a resposta do coach (ou carregando/erro). Não renderiza nada se não há o que mostrar. */
export function CoachCard({ loading, text, error }: { loading: boolean; text: string | null; error: string | null }) {
  if (!loading && !text && !error) return null;
  return (
    <View style={styles.card}>
      <Text style={styles.title}>🎓 Coach</Text>
      {loading && <View style={styles.row}><ActivityIndicator color="#fff" /><Text style={styles.text}> Pensando…</Text></View>}
      {!!text && <Text style={styles.text}>{text}</Text>}
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#2f4a3a', padding: 12, borderRadius: 10, gap: 6, alignSelf: 'stretch', marginHorizontal: 16, marginTop: 8 },
  title: { color: '#9fe0a6', fontWeight: '800' },
  text: { color: '#fff', fontSize: 15, lineHeight: 22 },
  error: { color: '#ffb4a8' },
  row: { flexDirection: 'row', alignItems: 'center' },
});
